import { cacheLife } from "next/cache";
import snapshot from "@/content/demo/feed-clips.json";

type FeedToken = {
  surface: string;
  reading?: string;
  start: number;
  end: number;
};

type FeedLine = {
  jp: string;
  en: string;
  start: number;
  end: number;
  tokens: FeedToken[];
};

export type FeedClip = {
  clipId: string;
  displayTitle?: string;
  level: string;
  media: {
    videoId: string;
    start: number;
    end: number;
    title: string;
    channel: string;
    thumbnail: string;
  };
  lines: FeedLine[];
};

type StudioClip = {
  clip_id: string;
  deprecated?: object;
  jlpt_level?: number;
  media: {
    video_id: string;
    start_sec: number;
    end_sec: number;
    title?: string;
    channel_name?: string;
    thumbnail_url?: string;
  };
  sentences: {
    index: number;
    start_sec: number;
    end_sec: number;
    text_jp: string;
    text_en?: string;
  }[];
  tokens: {
    position: number;
    sentence_index: number;
    surface: string;
    reading?: string;
    start_sec: number;
    end_sec: number;
  }[];
};

const studioClipsUrl = "https://shizen-studio.vercel.app/api/public/clips/";

function validTiming(start: number, end: number) {
  return Number.isFinite(start) && Number.isFinite(end) && start >= 0 && end >= start;
}

function adaptClip(clip: StudioClip, fallback: FeedClip): FeedClip {
  if (
    clip.clip_id !== fallback.clipId ||
    clip.deprecated ||
    clip.media?.video_id !== fallback.media.videoId ||
    !validTiming(clip.media.start_sec, clip.media.end_sec) ||
    clip.media.start_sec === clip.media.end_sec ||
    !Array.isArray(clip.sentences) ||
    !clip.sentences.length ||
    !Array.isArray(clip.tokens)
  ) {
    throw new Error("Unexpected Studio clip payload.");
  }

  const lines = clip.sentences.map((sentence, lineIndex) => {
    if (
      typeof sentence.text_jp !== "string" ||
      !sentence.text_jp ||
      !validTiming(sentence.start_sec, sentence.end_sec) ||
      sentence.index !== lineIndex
    ) {
      throw new Error("Unexpected Studio transcript line.");
    }

    let offset = 0;
    const tokens = clip.tokens
      .filter((token) => token.sentence_index === sentence.index)
      .sort((a, b) => a.position - b.position)
      .map((token) => {
        if (typeof token.surface !== "string" || !token.surface || !validTiming(token.start_sec, token.end_sec)) {
          throw new Error("Unexpected Studio token.");
        }

        const match = sentence.text_jp.indexOf(token.surface, offset);
        if (match < 0) throw new Error("Studio token does not match the transcript.");
        offset = match + token.surface.length;

        return {
          surface: token.surface,
          ...(typeof token.reading === "string" && token.reading ? { reading: token.reading } : {}),
          start: token.start_sec,
          end: token.end_sec,
        };
      });

    if (!tokens.length) throw new Error("Studio transcript line has no timed tokens.");

    const oldLine = fallback.lines[lineIndex];
    return {
      jp: sentence.text_jp,
      en: typeof sentence.text_en === "string" ? sentence.text_en : (oldLine?.jp === sentence.text_jp ? oldLine.en : ""),
      start: sentence.start_sec,
      end: sentence.end_sec,
      tokens,
    };
  });

  const { media, jlpt_level: level } = clip;
  return {
    ...fallback,
    level: typeof level === "number" && Number.isInteger(level) && level >= 1 && level <= 5 ? `N${level}` : fallback.level,
    media: {
      videoId: media.video_id,
      start: media.start_sec,
      end: media.end_sec,
      title: typeof media.title === "string" && media.title ? media.title : fallback.media.title,
      channel: typeof media.channel_name === "string" && media.channel_name ? media.channel_name : fallback.media.channel,
      thumbnail: typeof media.thumbnail_url === "string" && media.thumbnail_url.startsWith("https://")
        ? media.thumbnail_url
        : fallback.media.thumbnail,
    },
    lines,
  };
}

export async function getFeedClips(): Promise<FeedClip[]> {
  "use cache";
  // Hourly, but never expiring: the homepage takes its shortest limit, and an
  // expired page can't be served while the Studio is down.
  cacheLife({ stale: 300, revalidate: 3600 });

  // The snapshot pins the gallery order and provides a fallback for each clip.
  return Promise.all(snapshot.clips.map(async (fallback) => {
    try {
      const response = await fetch(studioClipsUrl + fallback.clipId, {
        signal: AbortSignal.timeout(4500),
      });

      if (!response.ok) throw new Error(`Studio returned HTTP ${response.status}.`);
      const clip: StudioClip = await response.json();
      return adaptClip(clip, fallback);
    } catch (error) {
      console.warn("[shizen-feed] Using snapshot for", fallback.clipId, error);
      return fallback;
    }
  }));
}
