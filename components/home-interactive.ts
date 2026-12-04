/* eslint-disable @typescript-eslint/ban-ts-comment */
// Ported from the static homepage script plus app.js. Kept close to the original.
// @ts-nocheck

import demo from "@/content/demo/takoyaki-booth.json";
import feedClips from "@/content/demo/feed-clips.json";
import { dict as clipDict } from "@/content/demo/feed-dict";
import { initStage } from "@/components/init-stage";

const MATTETE_HIGHLIGHT_START = 9.95;
const CLIP_END = demo.audio.clipEnd ?? 10.4;

const dict = {
  "あ": { reading: "あ", lemma: "あ", romaji: "a", kanji: [], gloss: "oh", note: "A little sound of noticing.", definitions: [
    ["oh; ah", "int", "He just caught the smell."],
  ]},
  "たこ焼き": { reading: "たこやき", lemma: "たこ焼き", romaji: "takoyaki", kanji: [["焼", "grill"]], gloss: "takoyaki — grilled octopus balls, a festival-stall classic", note: "", definitions: [
    ["takoyaki; grilled octopus balls", "n", "A festival-stall classic."],
  ]},
  "の": { reading: "の", lemma: "の", romaji: "no", kanji: [], gloss: "'s, of", note: "Links the two nouns: takoyaki's smell, that stall over there.", definitions: [
    ["'s; of", "prt", "Ties たこ焼き to 匂い, and あそこ to 屋台."],
  ]},
  "匂い": { reading: "におい", lemma: "匂い", romaji: "nioi", kanji: [["匂", "smell"]], gloss: "smell", note: "", definitions: [
    ["smell; scent", "n", "Here, the smell of the stall."],
  ]},
  "する": { reading: "する", lemma: "する", romaji: "suru", kanji: [], gloss: "there's (a smell)", note: "匂いがする with the が dropped.", definitions: [
    ["to do; there is (a smell)", "v", "With 匂い: I smell it."],
  ]},
  "ほんと": { reading: "ほんと", lemma: "ほんと", romaji: "honto", kanji: [], gloss: "you're right", note: "Casual 本当.", definitions: [
    ["really; it's true", "adv", "She's agreeing: you're right."],
  ]},
  "だ": { reading: "だ", lemma: "だ", romaji: "da", kanji: [], gloss: "it is", note: "Plain copula. ほんとだ, 屋台だ.", definitions: [
    ["is; it is", "cop", "Ends a casual statement."],
  ]},
  "あそこ": { reading: "あそこ", lemma: "あそこ", romaji: "asoko", kanji: [], gloss: "over there", note: "Away from both of them.", definitions: [
    ["over there", "pn", "The stall they're looking at."],
  ]},
  "屋台": { reading: "やたい", lemma: "屋台", romaji: "yatai", kanji: [["屋", "shop"], ["台", "stand"]], gloss: "food stall / street stand (the kind lining a festival)", note: "", definitions: [
    ["food stall; street stand", "n", "The kind lining a festival."],
  ]},
  "食べたくない": { reading: "たべたくない", lemma: "食べたくない", romaji: "tabetakunai", kanji: [["食", "eat"]], gloss: "don't you want some?", note: "A negative question, used as a casual invitation.", definitions: [
    ["don't want to eat?", "v", "Rising 〜たくない？ means \"want some?\""],
  ]},
  "めっちゃ": { reading: "めっちゃ", lemma: "めっちゃ", romaji: "meccha", kanji: [], gloss: "really", note: "Casual intensifier. めっちゃ食べたい.", definitions: [
    ["really; so", "adv", "Originally Kansai, now everywhere."],
  ]},
  "食べたい": { reading: "たべたい", lemma: "食べたい", romaji: "tabetai", kanji: [["食", "eat"]], gloss: "want to eat", note: "", definitions: [
    ["want to eat", "v", "たい on 食べる."],
  ]},
  "じゃあ": { reading: "じゃあ", lemma: "じゃあ", romaji: "jā", kanji: [], gloss: "alright", note: "Casual では. He's deciding.", definitions: [
    ["well then; alright", "conj", "Moves them into action."],
  ]},
  "僕": { reading: "ぼく", lemma: "僕", romaji: "boku", kanji: [["僕", "I"]], gloss: "I", note: "", definitions: [
    ["I; me", "pn", "Casual, typically masculine."],
  ]},
  "が": { reading: "が", lemma: "が", romaji: "ga", kanji: [], gloss: "I'll (subject)", note: "Marks 僕 as the one who goes.", definitions: [
    ["subject marker", "prt", "僕が買ってくる: I'll go buy some."],
  ]},
  "買ってくる": { reading: "かってくる", lemma: "買ってくる", romaji: "katte kuru", kanji: [["買", "buy"]], gloss: "go buy some", note: "て-form of 買う plus くる: go buy and come back.", definitions: [
    ["to go buy (and come back)", "v", "買ってくる, not just 買う."],
  ]},
  "よ": { reading: "よ", lemma: "よ", romaji: "yo", kanji: [], gloss: "I'm telling you", note: "Marks this as new info for her.", definitions: [
    ["I'm telling you", "prt", "I'll go buy some (you should know)."],
  ]},
  "ここで": { reading: "ここで", lemma: "ここで", romaji: "koko de", kanji: [], gloss: "here", note: "この場所で. Wait at this spot.", definitions: [
    ["here; at this place", "—", "ここで待ってて: wait here."],
  ]},
  "待ってて": { reading: "まってて", lemma: "待ってて", romaji: "mattete", kanji: [["待", "wait"]], gloss: "wait (for me)", note: "待っていて with the い dropped.", definitions: [
    ["wait (here) for me", "v", "Casual 待っていて."],
  ]},
};

const phrases = {
  "たこ焼きの": { reading: "たこやきの", lemma: "たこ焼きの", romaji: "takoyaki no", gloss: "takoyaki's", note: "の links たこ焼き to the smell that follows." },
  "の匂い": { reading: "のにおい", lemma: "の匂い", romaji: "no nioi", gloss: "the smell of", note: "の ties the previous word to 匂い." },
  "匂いする": { reading: "においする", lemma: "匂いする", romaji: "nioi suru", gloss: "I smell…", note: "Textbooks say 匂いがする. In casual speech the が drops." },
  "たこ焼きの匂い": { reading: "たこやきのにおい", lemma: "たこ焼きの匂い", romaji: "takoyaki no nioi", gloss: "the smell of takoyaki", note: "What he caught walking by." },
  "の匂いする": { reading: "のにおいする", lemma: "の匂いする", romaji: "no nioi suru", gloss: "I smell…", note: "の匂い plus する: there's the smell of it." },
  "ほんとだ": { reading: "ほんとだ", lemma: "ほんとだ", romaji: "honto da", gloss: "you're right", note: "ほんと plus だ. She's agreeing." },
  "あそこの": { reading: "あそこの", lemma: "あそこの", romaji: "asoko no", gloss: "that … over there", note: "の points 屋台 to the stall they're looking at." },
  "の屋台": { reading: "のやたい", lemma: "の屋台", romaji: "no yatai", gloss: "the stall of", note: "の ties the previous word to 屋台." },
  "屋台だ": { reading: "やたいだ", lemma: "屋台だ", romaji: "yatai da", gloss: "it's a stall", note: "だ closes it: that's the one." },
  "あそこの屋台": { reading: "あそこのやたい", lemma: "あそこの屋台", romaji: "asoko no yatai", gloss: "that stall over there", note: "The stall they're both looking at." },
  "の屋台だ": { reading: "のやたいだ", lemma: "の屋台だ", romaji: "no yatai da", gloss: "it's that stall", note: "の屋台 plus だ." },
  "めっちゃ食べたい": { reading: "めっちゃたべたい", lemma: "めっちゃ食べたい", romaji: "meccha tabetai", gloss: "I really want some", note: "めっちゃ intensifies 食べたい." },
  "僕が": { reading: "ぼくが", lemma: "僕が", romaji: "boku ga", gloss: "I'll", note: "が marks 僕 as the one who goes." },
  "が買ってくる": { reading: "がかってくる", lemma: "が買ってくる", romaji: "ga katte kuru", gloss: "I'll go buy", note: "が plus 買ってくる: he's the one going." },
  "買ってくるよ": { reading: "かってくるよ", lemma: "買ってくるよ", romaji: "katte kuru yo", gloss: "I'll go get some", note: "よ tells her this; he's not asking." },
  "僕が買ってくる": { reading: "ぼくがかってくる", lemma: "僕が買ってくる", romaji: "boku ga katte kuru", gloss: "I'll go buy some", note: "僕が plus 買ってくる: he goes, then comes back." },
  "が買ってくるよ": { reading: "がかってくるよ", lemma: "が買ってくるよ", romaji: "ga katte kuru yo", gloss: "I'll go get some", note: "買ってくる plus よ: he's telling her." },
  "ここで待ってて": { reading: "ここでまってて", lemma: "ここで待ってて", romaji: "koko de mattete", gloss: "wait here", note: "ここで plus 待ってて. 待ってて is 待っていて with the い dropped." },
};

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

const CLIP_SPEAKERS = [
  ["Mei", "lead"],
  ["Mei", "lead"],
  ["Mei", "lead"],
  ["Mama", "trail"],
  ["Mei", "lead"],
  ["Mei", "lead"],
  ["Mei", "lead"],
  ["Mama", "trail"],
  ["Mama", "trail"],
  ["Mei", "lead"],
];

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

function buildClipDemo() {
  const clip = feedClips.clips[0];
  const demoDict = {};
  Object.entries(clipDict).forEach(([surface, entry]) => {
    demoDict[surface] = {
      reading: entry.reading,
      lemma: entry.lemma,
      romaji: entry.romaji,
      gloss: entry.gloss,
      note: entry.note,
      kanji: [],
      definitions: [],
    };
  });

  const furigana = {};
  const scene = clip.lines.map((line, index) => {
    const [speaker, side] = CLIP_SPEAKERS[index] || ["Mei", "lead"];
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
      speaker,
      side,
      japanese: line.jp,
      english: line.en,
      start: line.start,
      end: line.end,
      words: tokens.map((token) => [token.surface, token.gloss, token.note]),
      tokens,
    };
  });

  return { clip, scene, dict: demoDict, furigana, phrases: clipPhrases };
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
    onEnded: (fn) => audio.addEventListener("ended", fn),
    destroy: () => {
      audio.pause();
      audio.src = "";
    },
  };
}

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();
  return new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    if (!document.querySelector("script[src='https://www.youtube.com/iframe_api']")) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });
}

function youtubeMedia({ videoId, start, end, mount }) {
  let player = null;
  const ready = loadYouTubeApi().then(
    () =>
      new Promise((resolve) => {
        if (!mount || !window.YT?.Player) return resolve();
        player = new window.YT.Player(mount, {
          width: "200",
          height: "200",
          videoId,
          host: "https://www.youtube-nocookie.com",
          playerVars: {
            start: Math.floor(start),
            end: Math.ceil(end),
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            origin: window.location.origin,
          },
          events: {
            onReady() {
              resolve();
            },
          },
        });
      }),
  );

  return {
    clipEnd: end,
    play: () => ready.then(() => player?.playVideo()),
    pause: () => player?.pauseVideo(),
    getTime: () => player?.getCurrentTime?.() ?? 0,
    setTime: (time) => player?.seekTo?.(time, true),
    isEnded: () => (player?.getCurrentTime?.() ?? 0) >= end,
    onEnded: () => {},
    destroy: () => {
      player?.destroy?.();
      player = null;
    },
  };
}

export function initHome() {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const demoBuilt = buildDemo();
        const clipBuilt = buildClipDemo();

        const audio = new Audio("/demo/takoyaki-booth.m4a");
        audio.preload = "auto";
        const boothMedia = audioMedia(audio, CLIP_END);
        const clipMedia = youtubeMedia({
          videoId: clipBuilt.clip.media.videoId,
          start: clipBuilt.clip.media.start,
          end: clipBuilt.clip.media.end,
          mount: document.getElementById("feed-yt"),
        });

        let stopClip = () => {};
        const stopBooth = initStage({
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
          onPlay: () => stopClip(),
        });

        stopClip = initStage({
          ui: stageUi({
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
          }),
          scene: clipBuilt.scene,
          dict: clipBuilt.dict,
          phrases: clipBuilt.phrases,
          furigana: clipBuilt.furigana,
          media: clipMedia,
          reduceMotion,
          playLabelOn: "Pause native clip",
          playLabelOff: "Play native clip",
          onPlay: () => stopBooth(),
        });

        const waitlistDialog = document.getElementById("waitlist-dialog");
        document.querySelectorAll("[data-open-waitlist]").forEach((button) => {
          button.addEventListener("click", () => {
            waitlistDialog.showModal();
            waitlistDialog.querySelector("input").focus();
          });
        });
        waitlistDialog.querySelector("[data-close-waitlist]").addEventListener("click", () => {
          waitlistDialog.close();
        });

        // Toolbar: tighten once scrolled, mark the section in view, and show the
        // bar's waitlist button only after the hero's button has scrolled away.
        const bar = document.querySelector(".top");
        const navLinks = [...document.querySelectorAll(".nav a")];
        const targets = navLinks.map((link) => document.querySelector(link.hash));
        const heroStore = document.querySelector(".pitch .store");

        function syncBar() {
          bar.classList.toggle("scrolled", window.scrollY > 8);
          bar.classList.toggle("cta", heroStore.getBoundingClientRect().bottom < bar.offsetHeight);
          const line = bar.offsetHeight + window.innerHeight * 0.25;
          let current = -1;
          targets.forEach((target, i) => {
            if (target.getBoundingClientRect().top <= line) current = i;
          });
          if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
            current = targets.length - 1;
          }
          navLinks.forEach((link, i) => {
            if (i === current) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
          // On phones the links scroll sideways; keep the current one in view.
          const active = navLinks[current];
          const nav = active && active.parentElement;
          if (active && nav.scrollWidth > nav.clientWidth) {
            const left = active.offsetLeft - nav.offsetLeft;
            if (left < nav.scrollLeft || left + active.offsetWidth > nav.scrollLeft + nav.clientWidth) {
              nav.scrollTo({ left: left - 12, behavior: "smooth" });
            }
          }
        }
        window.addEventListener("scroll", syncBar, { passive: true });
        window.addEventListener("resize", syncBar);
        syncBar();

  const form = document.getElementById("waitlist");
  const statusEl = form.querySelector(".form-status");
  const button = form.querySelector("button");

  function setStatus(message, kind) {
    statusEl.textContent = message;
    statusEl.className = "form-status" + (kind ? " " + kind : "");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = String(new FormData(form).get("email") || "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("Need a real email.", "error");
      return;
    }

    button.disabled = true;
    setStatus("Joining…");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setStatus("You’re already on the list.", "ok");
        return;
      }
      if (!res.ok) {
        setStatus(body.error || "Couldn’t join just now. Try again.", "error");
        return;
      }
      form.reset();
      setStatus("You’re on the list. We’ll write when it’s ready.", "ok");
    } catch {
      setStatus("Couldn’t reach the waitlist. Try again.", "error");
    } finally {
      button.disabled = false;
    }
  });

  return () => {
    stopBooth();
    stopClip();
    boothMedia.destroy();
    clipMedia.destroy();
  };
}
