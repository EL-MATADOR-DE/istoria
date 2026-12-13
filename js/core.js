"use strict";
const pict = {
  home: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  book: '<path d="M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 5v15"/>',
  map: '<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
  pen: '<path d="m4 16-1 5 5-1L20 8l-4-4zM14 6l4 4"/>',
  exam: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6m-6 4h6"/>',
  chart: '<path d="M3 4v16h18M7 16v-4m5 4V6m5 10v-7"/>',
  archive:
    '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v12h14V8M9 12h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  compass:
    '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
  grad: '<path d="m2 8 10-5 10 5-10 5zM6 10v6q6 5 12 0v-6m4-2v8"/>',
  link: '<path d="M13 4h7v7m0-7-10 10m0-9H5v14h14v-5"/>',
  check: '<path d="m3 12 6 6L21 6"/>',
  zoom: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  repeat: '<path d="M4 9a8 8 0 1 1 0 7M4 3v6h6"/>',
  flag: '<path d="M5 21V3q4-2 8 0t7 0v10q-4 2-8 0t-7 0"/>',
  scroll:
    '<path d="M5 4h13a2 2 0 0 1 2 2v3h-5V6a2 2 0 0 0-4 0v12a3 3 0 0 1-6 0v-2h6M8 21h10"/>',
  pin: '<path d="M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  bulb: '<path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9zM9 21h6"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/>',
  file: '<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6"/>',
};
const icon = (n, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${pict[n] || pict.book}</svg>`;
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const link = (href, label, cls = "") =>
  `<a class="${cls}" href="${esc(href)}">${label}</a>`;
const external = (url, label) =>
  `<a class="external" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon("link", 14)}</a>`;
const btn = (action, label, cls = "button", id = "") =>
  `<button type="button" class="${cls}" data-action="${action}" data-id="${esc(id)}">${label}</button>`;
const programURL =
  "https://naec.ge/uploads/postData/2026/2027 წლის ერთიანი ეროვნული საგამოცდო პროგრამა/ისტორია.pdf";
const key = "kronika.history.2027.v1";
const defaults = () => ({
  done: [],
  maps: [],
  wrong: [],
  seen: {},
  best: {},
  exam: null,
  results: [],
});
function readStore() {
  try {
    return Object.assign(
      defaults(),
      JSON.parse(localStorage.getItem(key) || "{}"),
    );
  } catch {
    return defaults();
  }
}
let state = readStore();
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    toast("ბრაუზერმა შენახვა ვერ შეძლო. შედეგები ამ სესიაში ხელმისაწვდომია.");
    return false;
  }
}
function toast(message) {
  const el = document.querySelector("#notice");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.hide);
  toast.hide = setTimeout(() => el.classList.remove("show"), 3500);
}
const main = document.querySelector("main");
const levels = ["მარტივი", "საშუალო", "რთული"],
  letters = ["A", "B", "C", "D"];
const routes = [
  ["home", "home", "მთავარი"],
  ["lessons", "book", "გაკვეთილები"],
  ["maps", "map", "ისტორიული რუკები"],
  ["practice", "pen", "სავარჯიშოები"],
  ["exam", "exam", "საცდელი გამოცდა"],
  ["progress", "chart", "ჩემი პროგრესი"],
  ["sources", "archive", "წყაროები და არქივი"],
];
const heading = (title, desc = "") =>
  `<div class="page-heading"><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ""}</div>`;
const meter = (p) => `<span class="meter"><i style="width:${p}%"></i></span>`;
const percent = (n, t) => (t ? Math.round((n * 100) / t) : 0);
const getLesson = (id) => lessons.find((l) => l.id === id),
  getMap = (id) => maps.find((m) => m.id === id);
function shuffled(items, seed) {
  const out = [...items];
  let n = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    const j = n % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function makeQ(
  id,
  owner,
  level,
  prompt,
  correct,
  choices,
  why,
  feedback = {},
  type = "choice",
) {
  const seed = [...id].reduce(
    (n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0,
    17,
  );
  const options = shuffled(choices, seed);
  return {
    id,
    owner,
    level,
    prompt,
    options,
    correct: options.indexOf(correct),
    why,
    feedback,
    type,
  };
}
const bank = {},
  lessonQs = {},
  mapQs = {};
for (const b of lessonBanks) {
  const items = [];
  b.terms.forEach(([term, definition], i) => {
    items.push(
      makeQ(
        `${b.id}-term-${i}`,
        b.id,
        i < 2 ? 0 : 1,
        `რომელ ცნებას ან პიროვნებას აღწერს განმარტება? „${definition}“`,
        term,
        b.terms.map((a) => a[0]),
        `${term} — ${definition}.`,
        Object.fromEntries(b.terms),
      ),
    );
  });
  b.events.slice(0, 2).forEach(([event, date], i) =>
    items.push(
      makeQ(
        `${b.id}-date-${i}`,
        b.id,
        0,
        `როდის მოხდა შემდეგი მოვლენა — ${event}?`,
        date,
        b.events.map((a) => a[1]),
        `${event} — ${date}.`,
        Object.fromEntries(b.events.map(([e, d]) => [d, e])),
        "date",
      ),
    ),
  );
  const order = b.events.slice(0, 3).map((e) => e[0]),
    srt = order.join(" → ");
  items.push(
    makeQ(
      `${b.id}-order`,
      b.id,
      1,
      "რომელ ვარიანტშია მოვლენები დალაგებული ადრეულიდან გვიანისკენ?",
      srt,
      [
        srt,
        [order[1], order[0], order[2]].join(" → "),
        [order[2], order[1], order[0]].join(" → "),
        [order[0], order[2], order[1]].join(" → "),
      ],
      b.events
        .slice(0, 3)
        .map((e) => e.join(" — "))
        .join(" → "),
      {},
      "order",
    ),
  );
  b.analysis.forEach(([prompt, a, c, d, e, why], i) =>
    items.push(
      makeQ(
        `${b.id}-reason-${i}`,
        b.id,
        i === 0 ? 1 : 2,
        prompt,
        a,
        [a, c, d, e],
        why,
        b.reasons,
        "reason",
      ),
    ),
  );
  lessonQs[b.id] = items;
  items.forEach((q) => (bank[q.id] = q));
}
for (const m of maps) {
  mapQs[m.id] = m.questions.map(([prompt, a, b, c, d, why], i) =>
    makeQ(
      `map-${m.id}-${i}`,
      m.id,
      Math.floor(i / 2),
      prompt,
      a,
      [a, b, c, d],
      why,
    ),
  );
  mapQs[m.id].forEach((q) => (bank[q.id] = q));
}
function record(q, value) {
  const ok = q.correct === value;
  state.seen[q.id] = ok;
  if (ok) {
    state.wrong = state.wrong.filter((id) => id !== q.id);
  } else if (!state.wrong.includes(q.id)) {
    state.wrong.push(q.id);
  }
}
function mistake(q, answer) {
  const detail = q.feedback[q.options[answer]];
  if (detail && q.type === "reason") return esc(detail);
  return detail
    ? `არჩეული პასუხი „${esc(q.options[answer])}“ სხვა აღწერას შეესაბამება — ${esc(detail)}.`
    : `შენი არჩევანი იყო „${esc(q.options[answer])}“. ${esc(q.why)}`;
}
function optionList(q, selected, reveal = false, action = "pick") {
  return `<div class="options">${q.options.map((s, i) => `<button type="button" data-action="${action}" data-id="${i}" aria-pressed="${selected === i}" class="option ${selected === i ? "selected" : ""} ${reveal && i === q.correct ? "correct" : ""} ${reveal && selected === i && i !== q.correct ? "incorrect" : ""}" ${reveal ? "disabled" : ""}><b>${letters[i]}.</b><span>${esc(s)}</span>${reveal && i === q.correct ? icon("check") : reveal && selected === i ? icon("close") : ""}</button>`).join("")}</div>`;
}
