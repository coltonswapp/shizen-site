/* eslint-disable @typescript-eslint/ban-ts-comment */
// Ported from the static homepage script plus app.js. Kept close to the original.
// @ts-nocheck

import demo from "@/content/demo/takoyaki-booth.json";
import { clipGlosses, dict as clipDict } from "@/content/demo/feed-dict";
import { initStage } from "@/components/init-stage";
import { dict, phrases } from "@/content/demo/takoyaki-glosses";

const MATTETE_HIGHLIGHT_START = 9.95;
const CLIP_END = demo.audio.clipEnd ?? 10.4;

function buildDemo() {
  const highlights = demo.highlights;
  const furigana = {};

  const scene = demo.lines.map((line) => {
    const words = line.tokens.map((token, tokenIndex) => {
      const highlight = highlights.find(
        (item) => item.line === line.index && item.tokenStart === tokenIndex,
      );
      const entry = dict[token.surface];
      const start =
        token.surface === "待ってて" ? MATTETE_HIGHLIGHT_START : token.start;
      return {
        surface: token.surface,
        gloss: highlight?.gloss || entry?.gloss || "",
        note: entry?.note || "",
        reading: token.reading || token.surface,
        start,
        end: token.end,
        charStart: token.charStart,
        charEnd: token.charEnd,
        highlight: Boolean(highlight),
        tip: highlight ? `${highlight.reading} — ${highlight.gloss}` : "",
      };
    });

    words.forEach((word) => {
      if (word.reading && word.reading !== word.surface && !furigana[word.surface]) {
        furigana[word.surface] = [[word.surface, word.reading]];
      }
    });

    return {
      speaker: line.speaker,
      side: line.speaker === "Mika" ? "trail" : "lead",
      japanese: line.japanese,
      english: line.english,
      start: line.start,
      end: line.end,
      words: words.map((word) => [word.surface, word.gloss, word.note]),
      tokens: words,
    };
  });

  return { scene, dict, furigana, phrases };
}

const clipPhrases = {
  どっちにする: {
    reading: "どっちにする",
    lemma: "どっちにする",
    romaji: "dotchi ni suru",
    gloss: "which should we pick?",
    note: "Casual どちらにする.",
  },
  ケンタッキーとマック: {
    reading: "ケンタッキーとマック",
    lemma: "ケンタッキーとマック",
    romaji: "kentakkī to makku",
    gloss: "KFC or McDonald's",
    note: "と joins the two options.",
  },
  早く決めて: {
    reading: "はやくきめて",
    lemma: "早く決めて",
    romaji: "hayaku kimete",
    gloss: "hurry up and decide",
    note: "て-form telling her to pick.",
  },
  じゃあケンタッキーで: {
    reading: "じゃあケンタッキーで",
    lemma: "じゃあケンタッキーで",
    romaji: "jā kentakkī de",
    gloss: "Kentucky it is, then",
    note: "じゃあ settles it. で: that's the one.",
  },
  私のケンタッキー: {
    reading: "わたしのケンタッキー",
    lemma: "私のケンタッキー",
    romaji: "watashi no kentakkī",
    gloss: "my Kentucky",
    note: "の marks whose it is.",
  },
  ケンタッキーじゃない: {
    reading: "ケンタッキーじゃない",
    lemma: "ケンタッキーじゃない",
    romaji: "kentakkī janai",
    gloss: "isn't that Kentucky?",
    note: "Rising じゃない: that's mine, right?",
  },
};

function buildClipDemo(clip) {
  const phrases = clip.clipId === "short-vws3dplpexo" ? clipPhrases : {};
  const demoDict = {};
  const localGlosses = clipGlosses[clip.clipId];
  Object.entries(clipDict).forEach(([surface, entry]) => {
    demoDict[surface] = {
      reading: entry.reading,
      lemma: entry.lemma,
      romaji: entry.romaji,
      gloss: localGlosses?.[surface]?.gloss ?? entry.gloss,
      note: localGlosses?.[surface]?.note ?? entry.note,
      kanji: [],
      definitions: entry.definitions,
    };
  });

  const furigana = {};
  const scene = clip.lines.map((line) => {
    let cursor = 0;
    const tokens = line.tokens.map((token) => {
      const at = line.jp.indexOf(token.surface, cursor);
      const charStart = at === -1 ? cursor : at;
      const charEnd = charStart + token.surface.length;
      cursor = charEnd;
      const entry = demoDict[token.surface];
      const reading = token.reading || entry?.reading || token.surface;
      if (reading && reading !== token.surface && !furigana[token.surface]) {
        furigana[token.surface] = [[token.surface, reading]];
      }
      return {
        surface: token.surface,
        gloss: entry?.gloss || "",
        note: entry?.note || "",
        reading,
        start: token.start,
        end: token.end,
        charStart,
        charEnd,
        highlight: Boolean(entry),
        tip: entry ? `${reading} — ${entry.gloss}` : "",
      };
    });
    return {
      side: "lead",
      japanese: line.jp,
      english: line.en,
      start: line.start,
      end: line.end,
      words: tokens.map((token) => [token.surface, token.gloss, token.note]),
      tokens,
    };
  });

  return { scene, dict: demoDict, furigana, phrases };
}

function stageUi(ids) {
  const get = (key) => document.getElementById(ids[key]);
  return {
    stage: get("stage"),
    chat: get("chat"),
    reading: get("reading"),
    sentenceEl: get("sentence"),
    sentenceEn: get("sentenceEn"),
    glossMeaning: get("glossMeaning"),
    glossNote: get("glossNote"),
    wordPanel: get("word"),
    tokenTip: get("tokenTip"),
    entryRead: get("entryRead"),
    entryLemma: get("entryLemma"),
    entryRoma: get("entryRoma"),
    kanjiBlock: get("kanjiBlock"),
    kanjiEl: get("kanji"),
    lexEl: get("lex"),
    lexRule: get("lexRule"),
    defsBlock: get("defsBlock"),
    defsEl: get("defs"),
    playButton: get("play"),
    back: get("back"),
  };
}

function audioMedia(audio, clipEnd) {
  return {
    clipEnd,
    play: () => audio.play(),
    pause: () => audio.pause(),
    getTime: () => audio.currentTime,
    setTime: (time) => {
      audio.currentTime = time;
    },
    isEnded: () => audio.ended,
    onEnded: (fn, options) => audio.addEventListener("ended", fn, options),
    destroy: () => {
      audio.pause();
      audio.src = "";
    },
  };
}

let youtubeApi;

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();
  youtubeApi ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const previous = window.onYouTubeIframeAPIReady;
    const timer = window.setTimeout(fail, 8000);
    function fail() {
      window.clearTimeout(timer);
      window.onYouTubeIframeAPIReady = previous;
      script.remove();
      reject(new Error("The YouTube player could not load."));
    }
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timer);
      window.onYouTubeIframeAPIReady = previous;
      resolve();
      previous?.();
    };
    script.src = "https://www.youtube.com/iframe_api";
    script.addEventListener("error", fail, { once: true });
    document.head.appendChild(script);
  }).catch((error) => {
    youtubeApi = undefined;
    throw error;
  });
  return youtubeApi;
}

function youtubeMedia({ videoId, start, end, mount, setStatus }) {
  let player;
  let isReady = false;
  let ended = false;
  let playback;
  let onEnded;

  function finish(error) {
    if (!playback) return;
    const { resolve, reject, timer } = playback;
    playback = null;
    window.clearTimeout(timer);
    if (error) reject(error);
    else resolve();
  }

  function fail(message) {
    const loading = Boolean(playback);
    finish(new Error(message));
    if (!loading) onEnded?.();
    delete mount.dataset.active;
    setStatus(message);
  }

  function startPlayback() {
    if (!playback || !isReady) return;
    player.playVideo();
  }

  function createPlayer() {
    const target = document.createElement("div");
    mount.appendChild(target);
    player = new window.YT.Player(target, {
      width: "200",
      height: "200",
      videoId,
      host: "https://www.youtube-nocookie.com",
      playerVars: {
        start: Math.floor(start),
        end: Math.ceil(end),
        playsinline: 1,
        controls: 0,
        rel: 0,
        origin: window.location.origin,
      },
      events: {
        onReady(event) {
          if (!player) return;
          isReady = true;
          event.target.getIframe().tabIndex = -1;
          startPlayback();
        },
        onStateChange(event) {
          if (!player) return;
          if (event.data === window.YT.PlayerState.PLAYING && playback) {
            ended = false;
            mount.dataset.active = "";
            setStatus("");
            finish();
          }
          if (event.data === window.YT.PlayerState.ENDED) {
            ended = true;
            onEnded?.();
          }
        },
        onError() {
          if (player) fail("This clip couldn’t play here. Try the YouTube link.");
        },
        onAutoplayBlocked() {
          if (playback) fail("Playback was blocked. Press play again or open the clip on YouTube.");
        },
      },
    });
  }

  return {
    clipStart: start,
    clipEnd: end,
    play() {
      setStatus("Loading clip…");
      return new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => {
          if (!isReady) {
            player?.destroy();
            player = undefined;
            mount.replaceChildren();
          }
          fail("The player didn’t respond. Try again or open the clip on YouTube.");
        }, 10000);
        const request = { resolve, reject, timer };
        playback = request;
        if (player) {
          startPlayback();
          return;
        }
        loadYouTubeApi().then(() => {
          if (playback === request) createPlayer();
        }).catch(() => {
          if (playback === request) fail("The player couldn’t load. Try the YouTube link.");
        });
      });
    },
    pause() {
      if (playback) setStatus("");
      finish(new Error("Playback cancelled."));
      if (isReady) player.pauseVideo();
    },
    getTime: () => (isReady ? player.getCurrentTime() ?? start : start),
    setTime: (time) => {
      if (isReady) player.seekTo(time, true);
      ended = false;
    },
    isEnded: () => ended,
    onEnded: (callback) => { onEnded = callback; },
    destroy() {
      player?.destroy();
      player = undefined;
      isReady = false;
      mount.replaceChildren();
      delete mount.dataset.active;
    },
  };
}

function initFeed({ clips, reduceMotion, onPlay, options }) {
  const feed = document.getElementById("feed");
  const layouts = [...feed.querySelectorAll("[data-feed-layout]")];
  const cards = [...feed.querySelectorAll("[data-feed-clip]")];
  const get = (name) => document.getElementById("feed-" + name);
  const mount = get("yt");
  const status = get("play-status");
  const preview = get("preview");
  const clipSurface = get("clip-surface");
  const narrowPreview = window.matchMedia("(max-width: 760px)");
  const wordTooltip = get("word-tooltip");
  const topBar = document.querySelector(".top");
  const title = get("clip-title");
  let galleryOpen = false;
  let index = -1;
  let media;
  let stage;

  function setStatus(message) {
    status.hidden = !message;
    status.textContent = message;
  }

  const ui = stageUi({
    stage: "feed-stage",
    chat: "feed-chat",
    reading: "feed-reading",
    sentence: "feed-sentence",
    sentenceEn: "feed-sentence-en",
    glossMeaning: "feed-gloss-meaning",
    glossNote: "feed-gloss-note",
    word: "feed-word",
    tokenTip: "feed-token-tip",
    entryRead: "feed-entry-read",
    entryLemma: "feed-entry-lemma",
    entryRoma: "feed-entry-roma",
    kanjiBlock: "feed-kanji-block",
    kanji: "feed-kanji",
    lex: "feed-lex",
    lexRule: "feed-lex-rule",
    defsBlock: "feed-defs-block",
    defs: "feed-defs",
    play: "play-feed",
    back: "feed-back",
  });

  let hoveredWord;

  function hideWordTooltip() {
    hoveredWord = null;
    wordTooltip.hidden = true;
  }

  ui.chat.addEventListener("pointermove", (event) => {
    const word = event.target.closest(".w[data-tip]");
    if (!word || event.pointerType === "touch") {
      hideWordTooltip();
      return;
    }
    if (hoveredWord === word) return;
    hoveredWord = word;
    wordTooltip.textContent = word.dataset.tip;
    wordTooltip.hidden = false;

    const gap = 8;
    const anchor = word.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = wordTooltip;
    const left = Math.max(gap, Math.min(anchor.left + (anchor.width - width) / 2,
      document.documentElement.clientWidth - width - gap));
    const above = anchor.top - height - gap;
    const top = above >= topBar.getBoundingClientRect().bottom + gap ? above : anchor.bottom + gap;
    wordTooltip.style.left = `${left}px`;
    wordTooltip.style.top = `${Math.min(top, window.innerHeight - height - gap)}px`;
  }, options);
  ui.chat.addEventListener("pointerleave", hideWordTooltip, options);
  window.addEventListener("scroll", hideWordTooltip, { ...options, passive: true, capture: true });
  window.addEventListener("resize", hideWordTooltip, options);

  preview.addEventListener("transitionend", (event) => {
    if (event.propertyName === "grid-template-columns") stage.revealSelectedLine();
  }, options);

  function syncClipSurface() {
    clipSurface.inert = narrowPreview.matches && preview.hasAttribute("data-reading");
  }

  narrowPreview.addEventListener("change", syncClipSurface, options);

  function showLineDetails(open) {
    hideWordTooltip();
    if (open) stage.stopPlayback();
    preview.toggleAttribute("data-reading", open);
    syncClipSurface();

    if (open && !narrowPreview.matches) stage.revealSelectedLine();
    if (open && preview.getBoundingClientRect().top < topBar.getBoundingClientRect().bottom) {
      preview.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function syncPreview() {
    const isGallery = feed.dataset.feedView === "gallery";
    preview.hidden = isGallery && !galleryOpen;
    cards.forEach((card, cardIndex) => {
      card.setAttribute("aria-expanded", String(isGallery && galleryOpen && cardIndex === index));
    });
  }

  function selectClip(next) {
    if (next === index) return;
    hideWordTooltip();
    stage?.destroy();
    media?.destroy();
    index = next;
    const clip = clips[index];
    get("credit").textContent = `${clip.level} · ${clip.media.channel}`;
    title.textContent = clip.displayTitle ?? clip.media.title;
    get("poster").src = clip.media.thumbnail;
    get("source").href = `https://www.youtube.com/shorts/${clip.media.videoId}`;
    setStatus("");
    syncPreview();
    media = youtubeMedia({ ...clip.media, mount, setStatus });
    stage = initStage({
      ui,
      ...buildClipDemo(clip),
      media,
      reduceMotion,
      playLabelOn: "Pause native clip",
      playLabelOff: "Play native clip",
      onPlay,
      followPlayback: () => !preview.hidden,
      onLineChange: showLineDetails,
      showTimestamps: true,
      contained: true,
    });
  }

  layouts.forEach((button) => button.addEventListener("click", () => {
    feed.dataset.feedView = button.dataset.feedLayout;
    layouts.forEach((layout) => layout.setAttribute("aria-pressed", String(layout === button)));
    syncPreview();
    hideWordTooltip();
    if (preview.hidden) {
      stage.closeLine();
      stage.stopPlayback();
    }
  }, options));
  function closePreview() {
    galleryOpen = false;
    hideWordTooltip();
    stage.closeLine();
    stage.stopPlayback();
    syncPreview();
    cards[index]?.focus();
  }

  cards.forEach((card, cardIndex) => card.addEventListener("click", () => {
    if (galleryOpen && cardIndex === index) {
      closePreview();
      return;
    }
    galleryOpen = true;
    selectClip(cardIndex);
    syncPreview();
    title.focus({ preventScroll: true });
    preview.scrollIntoView({ block: "start" });
    stage.startPlayback();
  }, options));
  get("close").addEventListener("click", closePreview, options);

  selectClip(0);

  return {
    stopPlayback: () => stage.stopPlayback(),
    destroy() {
      hideWordTooltip();
      stage.destroy();
      media.destroy();
    },
  };
}

export function initStandaloneFeed(clips) {
  const listeners = new AbortController();
  const feed = initFeed({
    clips,
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    options: { signal: listeners.signal },
  });

  return () => {
    listeners.abort();
    feed.destroy();
  };
}

export function initHome(clips) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const demoBuilt = buildDemo();
  const listeners = new AbortController();
  const options = { signal: listeners.signal };

  const audio = new Audio("/demo/takoyaki-booth.m4a");
  audio.preload = "auto";
  const boothMedia = audioMedia(audio, CLIP_END);
  const booth = initStage({
    ui: stageUi({
      stage: "stage",
      chat: "chat",
      reading: "reading",
      sentence: "sentence",
      sentenceEn: "sentence-en",
      glossMeaning: "gloss-meaning",
      glossNote: "gloss-note",
      word: "word",
      tokenTip: "token-tip",
      entryRead: "entry-read",
      entryLemma: "entry-lemma",
      entryRoma: "entry-roma",
      kanjiBlock: "kanji-block",
      kanji: "kanji",
      lex: "lex",
      lexRule: "lex-rule",
      defsBlock: "defs-block",
      defs: "defs",
      play: "play-demo",
      back: "back",
    }),
    scene: demoBuilt.scene,
    dict: demoBuilt.dict,
    phrases: demoBuilt.phrases,
    furigana: demoBuilt.furigana,
    media: boothMedia,
    reduceMotion,
    playLabelOn: "Pause Takoyaki booth dialogue",
    playLabelOff: "Play Takoyaki booth dialogue",
    onPlay: () => feed?.stopPlayback(),
  });

  const feed = initFeed({ clips, reduceMotion, options, onPlay: () => booth.stopPlayback() });

  // Mark the section in view in the toolbar.
  const bar = document.querySelector(".top");
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const targets = navLinks.map((link) => document.querySelector(link.hash));

  function syncBar() {
    const barBottom = bar.getBoundingClientRect().bottom;
    const line = barBottom + window.innerHeight * 0.25;
    let current = -1;
    targets.forEach((target, i) => {
      if (target.getBoundingClientRect().top <= line) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = targets.length - 1;
    }
    navLinks.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    // On phones the links scroll sideways; keep the current one in view.
    const active = navLinks[current];
    const nav = active && active.parentElement;
    if (active && nav.scrollWidth > nav.clientWidth) {
      const left = active.offsetLeft - nav.offsetLeft;
      if (left < nav.scrollLeft || left + active.offsetWidth > nav.scrollLeft + nav.clientWidth) {
        nav.scrollTo({ left: left - 12, behavior: reduceMotion ? "instant" : "smooth" });
      }
    }
  }
  window.addEventListener("scroll", syncBar, { ...options, passive: true });
  window.addEventListener("resize", syncBar, options);
  syncBar();

  return () => {
    listeners.abort();
    booth.destroy();
    feed.destroy();
    boothMedia.destroy();
  };
}
