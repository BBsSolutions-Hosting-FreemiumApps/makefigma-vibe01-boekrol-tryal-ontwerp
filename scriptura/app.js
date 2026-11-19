const STORAGE_KEY = "scriptura:v1";

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_STATE, parsed);
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function bookById(id) {
  return BOOKS.find((b) => b.id === id) || BOOKS[0];
}

function rolesLabel(chapters) {
  return "~" + (chapters / 12).toFixed(1).replace(".", ",") + " Rollen";
}

function roman(n) {
  const map = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of map) {
    while (n >= v) { out += s; n -= v; }
  }
  return out;
}

function bookIndex(book) {
  return BOOKS.filter((b) => b.canon === book.canon).indexOf(book) + 1;
}

function doneChapters(bookId) {
  return state.done[bookId] || [];
}

function currentChapter(bookId) {
  return state.current[bookId] || null;
}

function progressPct(book) {
  const done = doneChapters(book.id).length;
  const cur = currentChapter(book.id);
  const count = done + (cur && doneChapters(book.id).indexOf(cur) === -1 ? 1 : 0);
  return Math.round((100 * count) / book.chapters);
}

function chapterTitle(book, n) {
  const t = CHAPTER_TITLES[book.id];
  if (t && t[n]) return t[n];
  return "Hoofdstuk " + n;
}

function chapterText(book, n) {
  const verses = SCRIPTURE_TEXT[book.id + ":" + n];
  return verses || null;
}

function lastRefLabel() {
  const book = bookById(state.last.bookId);
  const n = state.last.chapter;
  const vc = VERSE_COUNTS[book.id + ":" + n];
  if (vc) return book.name + " " + n + ":1-" + vc;
  return book.name + " " + n;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function render() {
  document.body.classList.toggle("candle", !!state.candle);
  document.body.classList.toggle("no-sidebar", !state.sidebarOpen);
  document.getElementById("candleToggle").classList.toggle("active", !!state.candle);
  document.getElementById("sidebarToggleX").style.visibility = state.sidebarOpen ? "visible" : "hidden";
  renderSidebar();
  renderMain();
  renderBottomNav();
}

function renderSidebar() {
  const sb = document.getElementById("sidebar");
  const q = state.query.trim().toLowerCase();
  const cats = CATEGORIES.filter((c) => state.canonFilter === "all" || c.canon === state.canonFilter);
  let html = '<div class="side-title">Index</div>';
  html += '<div class="search-wrap"><span class="s-icon">⌕</span><input id="searchInput" type="text" placeholder="Zoek boeken, psalmen, profeten..." value="' + esc(state.query) + '"></div>';
  html += '<div class="canon-chips">';
  for (const chip of CANON_CHIPS) {
    const active = state.canonFilter === chip.id ? " active" : "";
    html += '<button class="chip-btn' + active + '" data-canon="' + chip.id + '" type="button">' + chip.label + "</button>";
  }
  html += "</div>";
  for (const cat of cats) {
    const books = BOOKS.filter((b) => b.cat === cat.id && (!q || b.name.toLowerCase().includes(q) || (b.alt || "").toLowerCase().includes(q)));
    if (!books.length) continue;
    const open = state.openCats.indexOf(cat.id) !== -1;
    html += '<div class="cat' + (open ? "" : " closed") + '">';
    html += '<button class="cat-head" data-cat="' + cat.id + '" type="button"><span>' + esc(cat.label) + '</span><span class="caret">' + (open ? "▾" : "▸") + "</span></button>";
    html += '<div class="cat-body">';
    for (const b of books) {
      const active = b.id === state.bookId ? " active" : "";
      const pct = progressPct(b);
      html += '<button class="book-row' + active + '" data-book="' + b.id + '" type="button">';
      html += '<span class="b-name">' + esc(b.name) + (b.alt ? ' <span style="color:var(--muted);font-style:italic">(' + esc(b.alt) + ")</span>" : "") + "</span>";
      html += '<span class="b-meta">' + b.chapters + " Hfdst. — " + rolesLabel(b.chapters) + "</span>";
      html += '<span class="b-prog"><i style="width:' + pct + '%"></i></span>';
      html += "</button>";
    }
    html += "</div></div>";
  }
  if (!cats.some((c) => BOOKS.some((b) => b.cat === c.id && (!q || b.name.toLowerCase().includes(q) || (b.alt || "").toLowerCase().includes(q))))) {
    html += '<div class="empty-state" style="padding:24px 8px">Geen boeken gevonden.</div>';
  }
  sb.innerHTML = html;

  const input = document.getElementById("searchInput");
  input.addEventListener("input", (e) => {
    state.query = e.target.value;
    saveState();
    renderSidebar();
  });
  sb.querySelectorAll("[data-canon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.canonFilter = state.canonFilter === btn.dataset.canon ? "all" : btn.dataset.canon;
      saveState();
      render();
    });
  });
  sb.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.cat;
      const i = state.openCats.indexOf(id);
      if (i === -1) state.openCats.push(id);
      else state.openCats.splice(i, 1);
      saveState();
      renderSidebar();
    });
  });
  sb.querySelectorAll("[data-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bookId = btn.dataset.book;
      state.view = "boek";
      saveState();
      render();
    });
  });
}

function renderMain() {
  const main = document.getElementById("main");
  if (state.view === "rol") main.innerHTML = readerView();
  else if (state.view === "index") main.innerHTML = indexView();
  else if (state.view === "audio") main.innerHTML = audioView();
  else if (state.view === "boek") main.innerHTML = bookPanelView();
  else main.innerHTML = scriptoriumView();
  bindMain();
}

function scriptoriumView() {
  let html = '<div class="scriptorium">';
  html += '<section class="scr-hero">';
  html += '<h1 class="scr-hero__title">Het Heilig Scriptorium</h1>';
  html += '<p class="scr-hero__text">Breng uw heilige teksten tot leven op handgemaakte antieke perkamentrollen bij warm kaarslicht.</p>';
  html += "</section>";

  html += '<section class="panel inscribe-panel">';
  html += '<div class="panel-kicker">Handschrift Inschrijfkamer</div>';
  html += "<h2>Nieuwe Schrift Inschrijven</h2>";
  html += '<p class="panel-text">Upload gewijde bestanden of codex-transcripten om te ontvouwen tot een doorlopende historische rol.</p>';
  html += '<div class="format-chips">';
  for (const f of INSCRIBE_FORMATS) {
    html += '<button class="format-chip" type="button">' + esc(f.label) + "</button>";
  }
  html += "</div>";
  html += '<div class="dropzone">';
  html += '<button class="btn" id="browseFiles" type="button">Blader in apparaathandschriften</button>';
  html += '<div class="dropzone__hint">of sleep een codex-perkamentbestand hierheen</div>';
  html += '<div class="dropzone__note" id="inscribeNote" hidden>In deze demo is inschrijven niet actief — kies een rol hieronder of via de index.</div>';
  html += "</div>";
  html += '<a class="scr-link" href="#" id="writeOwn">Of schrijf direct eigen tekst op perkament →</a>';
  html += "</section>";

  html += '<section class="panel">';
  html += '<div class="panel-kicker">Historische Schrijversvoorinstellingen</div>';
  html += '<div class="presets-grid">';
  for (const p of SCRIBE_PRESETS) {
    html += '<button class="preset-card" type="button">';
    html += '<span class="preset-card__title">' + esc(p.title) + "</span>";
    html += '<span class="preset-card__tag">' + esc(p.tag) + "</span>";
    html += "</button>";
  }
  html += "</div></section>";

  for (const s of READING_SCROLLS) {
    html += '<article class="scroll-card">';
    html += '<div class="scroll-card__head">';
    if (s.kicker) html += '<span class="scroll-card__kicker">' + esc(s.kicker) + "</span>";
    html += '<span class="scroll-card__time">' + esc(s.time) + "</span></div>";
    html += '<h2 class="scroll-card__title">' + esc(s.title) + "</h2>";
    html += '<div class="scroll-card__meta">' + esc(s.meta) + "</div>";
    html += '<div class="scroll-card__quote">' + esc(s.quote) + "</div>";
    html += '<div class="progress-row"><span class="progress-label">' + s.pct + "% Ontrold</span>";
    html += '<span class="scroll-card__track"><span class="scroll-card__fill" style="width:' + s.pct + '%"></span></span></div>';
    if (s.meta2) html += '<div class="scroll-card__meta2">' + esc(s.meta2) + "</div>";
    html += '<button class="btn scroll-card__cta" data-scroll-book="' + s.id + '" data-scroll-chapter="' + s.chapter + '" type="button">' + esc(s.cta) + " &gt;</button>";
    html += "</article>";
  }

  html += '<section class="panel stats-panel">';
  html += '<div class="grid-head"><h2 style="margin:0">Schrijverswaakzaamheid</h2><span class="legend">' + esc(SCRIBE_STATS.sub) + "</span></div>";
  html += '<div class="stats-grid">';
  for (const it of SCRIBE_STATS.items) {
    html += '<div class="stat"><span class="stat__value">' + esc(it.value) + '</span><span class="stat__label">' + esc(it.label) + "</span></div>";
  }
  html += "</div></section>";

  html += '<blockquote class="verse-quote"><p>' + esc(SCRIBE_MOTTO.text) + "</p><cite>" + esc(SCRIBE_MOTTO.ref) + "</cite></blockquote>";
  html += "</div>";
  return html;
}

function bookPanelView() {
  const book = bookById(state.bookId);
  const cur = currentChapter(book.id);
  const pct = progressPct(book);
  const done = doneChapters(book.id);
  let html = '<div class="view-head">';
  html += '<div class="book-kicker">Boek ' + roman(bookIndex(book)) + " — " + esc(CANON_CHIPS.find((c) => c.id === book.canon).label) + "</div>";
  html += '<h1 class="book-title">' + esc(book.name) + (book.alt ? ' <span class="alt">' + esc(book.alt) + "</span>" : "") + "</h1>";
  html += '<div class="book-meta">' + book.chapters + " Hfdst. — " + rolesLabel(book.chapters) + "</div>";
  html += "</div>";

  html += '<section class="panel">';
  html += "<h2>Actieve handschriftrol</h2>";
  html += '<div class="progress-row"><span class="progress-label">Actieve Sectie — <b id="pctLabel">' + pct + '% Gelezen</b></span><span class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></span></div>';
  if (cur) {
    html += '<div class="current-chapter-line">Hoofdstuk ' + cur + ': <span class="hl">' + esc(chapterTitle(book, cur)) + "</span></div>";
  }
  html += "</section>";

  html += '<section class="panel">';
  html += '<div class="grid-head"><h2 style="margin:0">Kies hoofdstukrol</h2><span class="legend"><span class="dot done"></span>Voltooid<span class="dot current"></span>Huidig</span></div>';
  html += '<div class="chapter-grid">';
  for (let n = 1; n <= book.chapters; n++) {
    let cls = "chapter-cell";
    if (done.indexOf(n) !== -1) cls += " done";
    else if (cur === n) cls += " current";
    html += '<button class="' + cls + '" data-chapter="' + n + '" type="button">' + n + "</button>";
  }
  html += "</div></section>";

  html += '<section class="panel last-card">';
  html += '<div class="lc-label">Laatste inschrijving</div>';
  html += '<div class="lc-ref">' + esc(lastRefLabel()) + "</div>";
  html += '<button class="btn" id="repeatLast" type="button">Herhaal &gt;</button>';
  html += "</section>";
  return html;
}

function readerView() {
  const book = bookById(state.bookId);
  const n = currentChapter(book.id) || 1;
  const title = chapterTitle(book, n);
  const verses = chapterText(book, n);
  let html = '<div class="reader">';
  html += '<div class="reader-head"><div class="r-kicker">' + esc(book.name) + " — Boek " + roman(bookIndex(book)) + '</div><h1>Hoofdstuk ' + n + ": " + esc(title) + "</h1><div class=\"r-sub\">" + esc(book.alt || "") + "</div></div>";
  html += '<div class="scroll">';
  if (verses) {
    verses.forEach((v, i) => {
      html += "<p><span class=\"v\">" + (i + 1) + "</span>" + esc(v) + "</p>";
    });
  } else {
    html += '<div class="empty-state">Deze sectie is nog niet ingeschreven in deze rol.<br><button class="btn ghost" id="backToGrid" type="button">Terug naar hoofdstukkeuze</button></div>';
  }
  html += "</div>";
  html += '<div class="reader-nav">';
  html += '<button class="btn ghost" id="prevChap" type="button"' + (n <= 1 ? " disabled" : "") + '>&lt; Vorig</button>';
  html += '<button class="btn" id="markDone" type="button">Markeer als gelezen</button>';
  html += '<button class="btn ghost" id="nextChap" type="button"' + (n >= book.chapters ? " disabled" : "") + ">Volgend &gt;</button>";
  html += "</div></div>";
  return html;
}

function indexView() {
  const q = state.query.trim().toLowerCase();
  let html = '<div class="index-full"><div class="view-head"><div class="book-kicker">Index &amp; Canon</div><h1 class="book-title">Alle rollen</h1></div>';
  for (const cat of CATEGORIES) {
    const books = BOOKS.filter((b) => b.cat === cat.id && (!q || b.name.toLowerCase().includes(q) || (b.alt || "").toLowerCase().includes(q)));
    if (!books.length) continue;
    html += '<section class="panel"><h2>' + esc(cat.label) + "</h2>";
    for (const b of books) {
      html += '<button class="book-row' + (b.id === state.bookId ? " active" : "") + '" data-book="' + b.id + '" type="button">';
      html += '<span class="b-name">' + esc(b.name) + (b.alt ? ' <span style="color:var(--muted);font-style:italic">(' + esc(b.alt) + ")</span>" : "") + "</span>";
      html += '<span class="b-meta">' + b.chapters + " Hfdst. — " + rolesLabel(b.chapters) + " — " + progressPct(b) + "% gelezen</span>";
      html += '<span class="b-prog"><i style="width:' + progressPct(b) + '%"></i></span></button>';
    }
    html += "</section>";
  }
  html += "</div>";
  return html;
}

function audioView() {
  const book = bookById(state.bookId);
  const n = currentChapter(book.id) || 1;
  const verses = chapterText(book, n);
  let html = '<div class="audio-box"><div class="view-head"><div class="book-kicker">Audio</div><h1 class="book-title">Voorlezen</h1></div>';
  html += '<section class="panel"><div class="a-ref">' + esc(book.name) + " " + n + " — " + esc(chapterTitle(book, n)) + "</div>";
  html += '<div class="audio-controls"><button class="btn" id="playAudio" type="button">▶ Lees voor</button><button class="btn ghost" id="stopAudio" type="button">■ Stop</button></div>';
  if (verses) {
    html += '<div class="audio-note">De actieve sectie wordt hardop voorgelezen (browser-stem, nl-NL).</div>';
  } else {
    html += '<div class="audio-note">Deze sectie heeft nog geen tekst om voor te lezen. Kies een hoofdstuk met tekst (bijv. Genesis 12, Psalm 23 of Johannes 3).</div>';
  }
  html += "</section></div>";
  return html;
}

function bindMain() {
  document.querySelectorAll("#main [data-chapter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const book = bookById(state.bookId);
      state.current[book.id] = parseInt(btn.dataset.chapter, 10);
      state.last = { bookId: book.id, chapter: state.current[book.id] };
      state.view = "rol";
      saveState();
      render();
    });
  });
  const rep = document.getElementById("repeatLast");
  if (rep) {
    rep.addEventListener("click", () => {
      state.bookId = state.last.bookId;
      state.current[state.last.bookId] = state.last.chapter;
      state.view = "rol";
      saveState();
      render();
    });
  }
  const back = document.getElementById("backToGrid");
  if (back) {
    back.addEventListener("click", () => {
      state.view = "boek";
      saveState();
      render();
    });
  }
  const prev = document.getElementById("prevChap");
  if (prev) {
    prev.addEventListener("click", () => stepChapter(-1));
  }
  const next = document.getElementById("nextChap");
  if (next) {
    next.addEventListener("click", () => stepChapter(1));
  }
  const done = document.getElementById("markDone");
  if (done) {
    done.addEventListener("click", () => {
      const book = bookById(state.bookId);
      const n = currentChapter(book.id) || 1;
      if (!state.done[book.id]) state.done[book.id] = [];
      if (state.done[book.id].indexOf(n) === -1) state.done[book.id].push(n);
      state.last = { bookId: book.id, chapter: n };
      if (n < book.chapters) state.current[book.id] = n + 1;
      saveState();
      render();
    });
  }
  document.querySelectorAll("#main [data-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bookId = btn.dataset.book;
      state.view = "boek";
      saveState();
      render();
    });
  });
  document.querySelectorAll("#main [data-scroll-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bookId = btn.dataset.scrollBook;
      state.current[state.bookId] = parseInt(btn.dataset.scrollChapter, 10);
      state.last = { bookId: state.bookId, chapter: state.current[state.bookId] };
      state.view = "rol";
      saveState();
      render();
    });
  });
  document.querySelectorAll("#main .format-chip, #main .preset-card").forEach((el) => {
    el.addEventListener("click", () => {
      const note = document.getElementById("inscribeNote");
      if (note) note.hidden = false;
    });
  });
  const browse = document.getElementById("browseFiles");
  if (browse) {
    browse.addEventListener("click", () => {
      const note = document.getElementById("inscribeNote");
      if (note) note.hidden = false;
    });
  }
  const write = document.getElementById("writeOwn");
  if (write) {
    write.addEventListener("click", (e) => {
      e.preventDefault();
      const note = document.getElementById("inscribeNote");
      if (note) note.hidden = false;
    });
  }
  const play = document.getElementById("playAudio");
  if (play) {
    play.addEventListener("click", () => {
      const book = bookById(state.bookId);
      const n = currentChapter(book.id) || 1;
      const verses = chapterText(book, n);
      if (!verses || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(book.name + ", hoofdstuk " + n + ". " + verses.join(" "));
      u.lang = "nl-NL";
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    });
  }
  const stop = document.getElementById("stopAudio");
  if (stop) {
    stop.addEventListener("click", () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    });
  }
}

function stepChapter(delta) {
  const book = bookById(state.bookId);
  const n = currentChapter(book.id) || 1;
  const next = Math.min(book.chapters, Math.max(1, n + delta));
  state.current[book.id] = next;
  state.last = { bookId: book.id, chapter: next };
  saveState();
  render();
}

function renderBottomNav() {
  const nav = document.getElementById("bottomnav");
  const items = [
    { id: "bibliotheek", label: "Bibliotheek", icon: '<path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 5v14M8 7h8M8 11h8"/>' },
    { id: "rol", label: "Rol", icon: '<path d="M6 3h12v18H6z"/><path d="M6 3a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2M9 8h6M9 12h6"/>' },
    { id: "index", label: "Index", icon: '<path d="M4 6h16M4 12h16M4 18h10"/>' },
    { id: "audio", label: "Audio", icon: '<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>' },
  ];
  nav.innerHTML = items
    .map((it) => '<button type="button" data-view="' + it.id + '" class="' + (state.view === it.id ? "active" : "") + '"><svg viewBox="0 0 24 24">' + it.icon + "</svg>" + it.label + "</button>")
    .join("");
  nav.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      saveState();
      render();
    });
  });
}

document.getElementById("candleToggle").addEventListener("click", () => {
  state.candle = !state.candle;
  saveState();
  render();
});

document.getElementById("sidebarToggle").addEventListener("click", () => {
  state.sidebarOpen = !state.sidebarOpen;
  saveState();
  render();
});

render();

