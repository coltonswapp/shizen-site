/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck

export function initStage({
  ui,
  scene,
  dict,
  phrases,
  furigana,
  media,
  reduceMotion,
  playLabelOn,
  playLabelOff,
  onPlay,
}) {
  const {
    stage,
    chat,
    reading,
    sentenceEl,
    sentenceEn,
    glossMeaning,
    glossNote,
    wordPanel,
    tokenTip,
    entryRead,
    entryLemma,
    entryRoma,
    kanjiBlock,
    kanjiEl,
    lexEl,
    lexRule,
    defsBlock,
    defsEl,
    playButton,
    back,
  } = ui;

  let openLine = -1;
  let scrubbing = false;
  let anchorIndex = -1;
  let playing = false;
  let raf = 0;
  let returnY = null;
  const mobileQuery = window.matchMedia("(max-width: 760px)");

  function pieces(line) {
    const out = [];
    let cursor = 0;
    line.tokens.forEach((token, index) => {
      if (token.charStart > cursor) {
        out.push({ text: line.japanese.slice(cursor, token.charStart) });
      }
      out.push({ text: token.surface, index });
      cursor = token.charEnd;
    });
    if (cursor < line.japanese.length) out.push({ text: line.japanese.slice(cursor) });
    return out;
  }

  function appendFurigana(word, surface) {
    (furigana[surface] || [surface]).forEach((part) => {
      if (typeof part === "string") {
        word.append(part);
        return;
      }
      const ruby = document.createElement("ruby");
      const rt = document.createElement("rt");
      rt.textContent = part[1];
      ruby.append(part[0], rt);
      word.append(ruby);
    });
  }

  function renderChat() {
    chat.replaceChildren();
    scene.forEach((line, index) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "line " + line.side + (index === openLine ? " on" : "");
      row.dataset.line = String(index);
      row.setAttribute("aria-pressed", index === openLine ? "true" : "false");
      const who = document.createElement("span");
      who.className = "who";
      who.textContent = line.speaker;
      const shell = document.createElement("span");
      shell.className = "shell";
      const glow = document.createElement("span");
      glow.className = "glow";
      glow.setAttribute("aria-hidden", "true");
      const bubble = document.createElement("span");
      bubble.className = "bubble";
      const text = document.createElement("span");
      pieces(line).forEach((piece) => {
        if (piece.index == null) {
          text.append(piece.text);
          return;
        }
        const token = line.tokens[piece.index];
        const word = document.createElement("span");
        word.className = "w" + (token.highlight ? " vocab" : "");
        word.dataset.index = String(piece.index);
        if (token.tip) word.dataset.tip = token.tip;
        appendFurigana(word, piece.text);
        text.append(word);
      });
      bubble.append(text);
      shell.append(glow, bubble);
      const en = document.createElement("span");
      en.className = "en";
      en.textContent = line.english;
      row.append(who, shell, en);
      row.addEventListener("click", (event) => {
        const vocab = event.target.closest?.(".vocab");
        openLineAt(index);
        if (vocab) {
          const tokenIndex = Number(vocab.dataset.index);
          showSpan(scene[index], tokenIndex, tokenIndex);
        }
      });
      chat.append(row);
    });
  }

  function fillReading(gloss, note, entry, options = {}) {
    const showDefinitions = options.definitions !== false && entry.definitions?.length;
    tokenTip.hidden = true;
    wordPanel.hidden = false;
    glossMeaning.textContent = gloss;
    glossNote.textContent = note;
    glossNote.hidden = !note;
    entryRead.textContent = entry.reading;
    entryLemma.textContent = entry.lemma;
    entryRoma.textContent = entry.romaji;
    entryRoma.hidden = !entry.romaji;
    kanjiEl.replaceChildren();
    kanjiBlock.hidden = entry.kanji.length === 0;
    entry.kanji.forEach((item) => {
      const chip = document.createElement("p");
      chip.className = "kanji-chip";
      const mark = document.createElement("b");
      mark.textContent = item[0];
      const glossChip = document.createElement("span");
      glossChip.textContent = item[1];
      chip.append(mark, glossChip);
      kanjiEl.append(chip);
    });
    defsBlock.hidden = !showDefinitions;
    defsEl.replaceChildren();
    if (showDefinitions) {
      entry.definitions.forEach((def, number) => {
        const item = document.createElement("li");
        const text = document.createElement("p");
        text.className = "def-text";
        text.textContent = number + 1 + ". " + def[0];
        const meta = document.createElement("p");
        meta.className = "def-meta";
        meta.textContent = def[1] + (def[2] ? "  ·  " + def[2] : "");
        item.append(text, meta);
        defsEl.append(item);
      });
    }
    const lexHidden = kanjiBlock.hidden && defsBlock.hidden;
    lexEl.hidden = lexHidden;
    lexRule.hidden = lexHidden;
  }

  function clauseSpan(anchor, current) {
    const tokens = [...sentenceEl.querySelectorAll(".tok")];
    const clause = tokens[anchor].dataset.clause;
    let end = anchor;
    if (current !== anchor) {
      const step = current > anchor ? 1 : -1;
      for (let i = anchor; i !== current; i += step) {
        const next = i + step;
        if (!tokens[next] || tokens[next].dataset.clause !== clause) break;
        end = next;
      }
    }
    let start = Math.min(anchor, end);
    let stop = Math.max(anchor, end);
    if (stop - start > 2) {
      if (end >= anchor) stop = anchor + 2;
      else start = anchor - 2;
    }
    return [start, stop];
  }

  function paintHighlight() {
    const ons = sentenceEl.querySelectorAll(".tok.on");
    sentenceEl.classList.toggle("multi", ons.length > 1);
  }

  function showSpan(line, anchor, current) {
    const [start, stop] = clauseSpan(anchor, current);
    sentenceEl.querySelectorAll(".tok").forEach((token) => {
      const index = Number(token.dataset.index);
      token.classList.toggle("on", index >= start && index <= stop);
    });
    paintHighlight();
    if (start === stop) {
      const word = line.words[start];
      const entry = dict[word[0]];
      if (!entry) return;
      fillReading(word[1] || entry.reading, word[2], entry, {
        definitions: entry.definitions.length > 0,
      });
      syncPush();
      return;
    }
    const surface = line.words
      .slice(start, stop + 1)
      .map((word) => word[0])
      .join("");
    const phrase = phrases[surface];
    if (!phrase) return;
    const kanji = [];
    const seen = new Set();
    for (let i = start; i <= stop; i++) {
      const entry = dict[line.words[i][0]];
      if (!entry) continue;
      entry.kanji.forEach((item) => {
        if (seen.has(item[0])) return;
        seen.add(item[0]);
        kanji.push(item);
      });
    }
    fillReading(phrase.gloss, phrase.note, { ...phrase, kanji }, { definitions: false });
    syncPush();
  }

  function syncPush(scroll) {
    if (!mobileQuery.matches || !stage.classList.contains("open")) {
      stage.style.height = "";
      reading.style.minHeight = "";
      return;
    }
    reading.style.minHeight = chat.offsetHeight - 8 + "px";
    stage.style.height = reading.offsetHeight + 8 + "px";
    if (!scroll) return;
    const top = stage.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.35) {
      window.scrollTo({
        top: window.scrollY + top - 16,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  }

  function closeLine() {
    openLine = -1;
    stage.classList.remove("open");
    reading.setAttribute("aria-hidden", "true");
    chat.querySelectorAll(".line").forEach((row) => {
      row.classList.remove("on");
      row.setAttribute("aria-pressed", "false");
    });
    syncPush();
    if (returnY != null && mobileQuery.matches) {
      window.scrollTo({ top: returnY, behavior: reduceMotion ? "auto" : "smooth" });
    }
    returnY = null;
  }

  function openLineAt(index) {
    if (index === openLine) {
      closeLine();
      return;
    }
    if (openLine < 0) returnY = window.scrollY;
    openLine = index;
    anchorIndex = -1;
    stage.classList.add("used");
    const line = scene[index];
    sentenceEl.replaceChildren();
    let clause = 0;
    pieces(line).forEach((piece) => {
      if (piece.index == null) {
        sentenceEl.append(document.createTextNode(piece.text));
        if (/[、。？]/.test(piece.text)) clause += 1;
      } else {
        const token = document.createElement("span");
        token.className = "tok";
        token.dataset.index = String(piece.index);
        token.dataset.clause = String(clause);
        token.textContent = piece.text;
        sentenceEl.append(token);
      }
      if (/[？。]$/.test(piece.text)) sentenceEl.append(document.createElement("br"));
    });
    sentenceEn.textContent = line.english;
    tokenTip.hidden = false;
    wordPanel.hidden = true;
    stage.classList.add("open");
    reading.setAttribute("aria-hidden", "false");
    chat.querySelectorAll(".line").forEach((row) => {
      const selected = Number(row.dataset.line) === openLine;
      row.classList.toggle("on", selected);
      row.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    syncPush(true);
  }

  function tokenFrom(event) {
    const hit = document.elementFromPoint(event.clientX, event.clientY) || event.target;
    const token = hit && hit.closest ? hit.closest(".tok") : null;
    if (!token || !sentenceEl.contains(token)) return null;
    return token;
  }

  function atTime(time) {
    let lineIndex = 0;
    for (let i = 0; i < scene.length; i++) {
      if (time >= scene[i].start) lineIndex = i;
    }
    const tokens = scene[lineIndex].tokens;
    let tokenIndex = 0;
    for (let i = 0; i < tokens.length; i++) {
      if (time >= tokens[i].start) tokenIndex = i;
    }
    return { lineIndex, tokenIndex };
  }

  function paintKaraoke(time) {
    const { lineIndex, tokenIndex } = atTime(time);
    chat.querySelectorAll(".line").forEach((row) => {
      const index = Number(row.dataset.line);
      row.classList.toggle("live", playing && index === lineIndex);
    });
    chat.querySelectorAll(".w").forEach((word) => {
      const row = word.closest(".line");
      const index = Number(row?.dataset.line);
      word.classList.toggle(
        "sing",
        playing && index === lineIndex && Number(word.dataset.index) === tokenIndex,
      );
    });
    if (openLine === lineIndex) {
      sentenceEl.querySelectorAll(".tok").forEach((token) => {
        token.classList.toggle("on", playing && Number(token.dataset.index) === tokenIndex);
      });
      paintHighlight();
    }
  }

  function setPlaying(next) {
    playing = next;
    stage.classList.toggle("playing", playing);
    playButton.setAttribute("aria-pressed", playing ? "true" : "false");
    playButton.setAttribute("aria-label", playing ? playLabelOn : playLabelOff);
    playButton.classList.toggle("on", playing);
    if (!playing) paintKaraoke(media.getTime());
  }

  function stopPlayback() {
    playing = false;
    cancelAnimationFrame(raf);
    media.pause();
    setPlaying(false);
    paintKaraoke(0);
    chat.querySelectorAll(".w.sing, .line.live").forEach((node) => {
      node.classList.remove("sing", "live");
    });
  }

  function tick() {
    if (!playing) return;
    const time = media.getTime();
    if (time >= media.clipEnd || media.isEnded()) {
      stopPlayback();
      return;
    }
    paintKaraoke(time);
    raf = requestAnimationFrame(tick);
  }

  playButton.addEventListener("click", () => {
    if (playing) {
      cancelAnimationFrame(raf);
      media.pause();
      setPlaying(false);
      return;
    }
    onPlay?.();
    if (media.isEnded() || media.getTime() >= media.clipEnd - 0.05) {
      media.setTime(0);
    }
    const start = media.play();
    const go = () => {
      setPlaying(true);
      raf = requestAnimationFrame(tick);
    };
    if (start && typeof start.then === "function") start.then(go).catch(() => setPlaying(false));
    else go();
  });
  media.onEnded?.(() => stopPlayback());

  sentenceEl.addEventListener("pointerdown", (event) => {
    const token = tokenFrom(event);
    if (!token) return;
    event.preventDefault();
    window.getSelection().removeAllRanges();
    scrubbing = true;
    anchorIndex = Number(token.dataset.index);
    try {
      sentenceEl.setPointerCapture(event.pointerId);
    } catch {}
    showSpan(scene[openLine], anchorIndex, anchorIndex);
  });
  sentenceEl.addEventListener("pointermove", (event) => {
    if (!scrubbing || anchorIndex < 0) return;
    const token = tokenFrom(event);
    if (!token) return;
    showSpan(scene[openLine], anchorIndex, Number(token.dataset.index));
  });
  sentenceEl.addEventListener("pointerup", () => {
    scrubbing = false;
  });
  sentenceEl.addEventListener("pointercancel", () => {
    scrubbing = false;
  });

  back.addEventListener("click", () => closeLine());
  mobileQuery.addEventListener("change", () => syncPush(false));

  renderChat();

  return stopPlayback;
}
