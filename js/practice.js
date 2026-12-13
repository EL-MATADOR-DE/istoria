const sourceQs = sourceRows.map(([p, a, b, c, d, w], i) =>
  makeQ("source-" + i, "worldwar", i, p, a, [a, b, c, d], w, {}, "source"),
);
sourceQs.forEach((q) => (bank[q.id] = q));
const drillKinds = [
  [
    "source",
    "scroll",
    "წყაროს გააზრება",
    "წაიკითხე 1918 წლის აქტის შინაარსი და დაასაბუთე დასკვნა.",
  ],
  [
    "order",
    "clock",
    "ქრონოლოგია",
    "დაალაგე ისტორიული მოვლენები ადრეულიდან გვიანისკენ.",
  ],
  [
    "reason",
    "layers",
    "მიზეზი და შედეგი",
    "იპოვე კავშირი ისტორიულ გადაწყვეტილებასა და შედეგს შორის.",
  ],
  [
    "dates",
    "calendar",
    "თარიღების გამეორება",
    "გაიხსენე მოვლენის თარიღი და გადააბრუნე ბარათი.",
  ],
  [
    "retry",
    "repeat",
    "შეცდომების გამეორება",
    "დაუბრუნდი კითხვებს, რომლებზეც პასუხი შეგეშალა.",
  ],
];
const sourceBox = () =>
  `<section class="source-box"><span class="eyebrow">პირველწყაროს სასწავლო გადმოცემა</span><h3>${sourceAct.title} · 1918</h3><p>${sourceAct.text}</p>${external(sourceAct.url, "დედნის ნახვა")}</section>`;
function practicePage() {
  return (
    heading("სავარჯიშოები", "აირჩიე უნარი, რომელზეც დღეს იმუშავებ.") +
    `<div class="drill-grid">${drillKinds.map(([id, ic, t, d], i) => link("#drill/" + id, `<span class="stat-icon ${["sand", "mint", "purple"][i % 3]}">${icon(ic, 25)}</span><h3>${t}</h3><p>${d}</p><span class="text-link">${id === "retry" ? state.wrong.length + " კითხვა" : "გახსნა"} ${icon("arrow", 16)}</span>`, "panel drill-card")).join("")}</div>`
  );
}
let attempt = null;
function startSet(group, qs, level = "all") {
  const items = qs.filter((q) => level === "all" || q.level === Number(level));
  attempt = {
    group,
    ids: items.map((q) => q.id),
    level,
    position: 0,
    picks: {},
    checked: {},
  };
  state.attempt = attempt;
  persist();
}
function stash() {
  state.attempt = attempt;
  persist();
}
function groupInfo(route, id) {
  if (route === "quiz" && getLesson(id))
    return {
      group: "lesson-" + id,
      title: getLesson(id).title,
      items: lessonQs[id],
      back: "#lesson/" + id,
    };
  if (route === "mapquiz" && getMap(id))
    return {
      group: "map-" + id,
      title: getMap(id).title,
      items: mapQs[id],
      back: "#map/" + id,
      map: getMap(id),
    };
  const d = drillKinds.find((row) => row[0] === id);
  if (route !== "drill" || !d) return null;
  const items =
    id === "retry"
      ? state.wrong.map((k) => bank[k]).filter(Boolean)
      : id === "source"
        ? sourceQs
        : Object.values(lessonQs)
            .flat()
            .filter((q) => q.type === id);
  return { group: "drill-" + id, title: d[2], items, back: "#practice" };
}
function quizPage(route, id) {
  const info = groupInfo(route, id);
  if (!info) return missingPage();
  if (id === "dates" && route === "drill") return flashPage();
  if (!attempt || attempt.group !== info.group) {
    attempt = state.attempt?.group === info.group ? state.attempt : null;
    if (!attempt) startSet(info.group, info.items);
  }
  const prefix =
    link(
      info.back,
      `${icon("back", 16)} ${info.map ? "რუკის შესწავლა" : route === "quiz" ? "გაკვეთილზე დაბრუნება" : "სავარჯიშოები"}`,
      "backlink",
    ) + heading(info.title);
  if (!attempt.ids.length)
    return (
      prefix +
      `<div class="panel empty">${icon("check", 28)}<h3>გასამეორებელი კითხვები არ გაქვს</h3><p>შეცდომით გაცემული პასუხები აქ შეგროვდება.</p>${link("#practice", "სავარჯიშოებზე დაბრუნება", "button secondary")}</div>`
    );
  if (attempt.position >= attempt.ids.length) {
    const correct = attempt.ids.filter(
      (k) => attempt.picks[k] === bank[k].correct,
    ).length;
    return (
      prefix +
      `<div class="panel result"><span class="stat-icon mint">${icon("flag", 28)}</span><h2>ტესტი დასრულებულია</h2><strong>${correct} / ${attempt.ids.length}</strong><p>სწორი პასუხები · ${percent(correct, attempt.ids.length)}%</p><div class="actions">${btn("restart", "ხელახლა გავლა")}${link("#drill/retry", "შეცდომების გამეორება", "button secondary")}</div></div>`
    );
  }
  const q = bank[attempt.ids[attempt.position]],
    selected = attempt.picks[q.id],
    checked = attempt.checked[q.id],
    ok = selected === q.correct;
  const map = info.map || getMap(q.owner);
  const tools =
    route === "quiz"
      ? `<label class="level-label">სირთულე <select id="level-filter">${["ყველა დონე", ...levels].map((v, i) => `<option value="${i ? i - 1 : "all"}" ${String(attempt.level) === String(i ? i - 1 : "all") ? "selected" : ""}>${v}</option>`).join("")}</select></label>`
      : "";
  return (
    prefix +
    (info.map
      ? `<div class="tabs">${link(info.back, `${icon("book", 16)} სწავლა`, "tab")}<span class="tab active">${icon("pen", 16)} ტესტირება · 6</span></div>`
      : "") +
    (map ? mapFrame(map) : "") +
    (q.type === "source" ? sourceBox() : "") +
    `<section class="panel quiz"><div class="quiz-top"><span class="eyebrow">კითხვა ${attempt.position + 1} / ${attempt.ids.length}</span><span class="pill muted">${levels[q.level]}</span>${tools}</div>${meter(percent(attempt.position, attempt.ids.length))}<h2>${esc(q.prompt)}</h2>${optionList(q, selected, checked)}${checked ? `<div role="status" class="feedback ${ok ? "good" : "bad"}"><strong>${icon(ok ? "check" : "close", 18)} ${ok ? "სწორია" : "პასუხი არასწორია"}</strong><p>${ok ? esc(q.why) : `${q.feedback[q.options[selected]] ? mistake(q, selected) + " " + esc(q.why) : mistake(q, selected)} სწორი პასუხია ${letters[q.correct]}.`}</p></div>` : ""}<div class="actions">${checked ? btn("nextq", `${attempt.position + 1 === attempt.ids.length ? "შედეგის ნახვა" : "შემდეგი კითხვა"} ${icon("arrow", 16)}`) : `<button class="button" data-action="checkq" ${selected === undefined ? "disabled" : ""}>პასუხის შემოწმება</button>`}</div></section>`
  );
}
function quizAction(action, id) {
  if (!attempt) return;
  const q = bank[attempt.ids[attempt.position]];
  if (action === "pick" && q && !attempt.checked[q.id])
    attempt.picks[q.id] = Number(id);
  if (
    action === "checkq" &&
    q &&
    !attempt.checked[q.id] &&
    attempt.picks[q.id] !== undefined
  ) {
    attempt.checked[q.id] = true;
    record(q, attempt.picks[q.id]);
  }
  if (action === "nextq" && q && attempt.checked[q.id]) {
    attempt.position++;
    if (attempt.position === attempt.ids.length) {
      const score = attempt.ids.filter(
        (k) => attempt.picks[k] === bank[k].correct,
      ).length;
      const key = attempt.group + "-" + attempt.level;
      state.best[key] = Math.max(state.best[key] || 0, score);
    }
  }
  if (action === "restart") {
    const [route, owner] = pathParts();
    const info = groupInfo(route, owner);
    startSet(info.group, info.items, attempt.level);
  }
  stash();
  repaint();
}
const flashcards = lessonBanks.flatMap((b) =>
  b.events.map(([event, date]) => ({ event, date, owner: b.id })),
);
let flipped = false;
function flashPage() {
  const i = state.flash || 0,
    card = flashcards[i];
  return (
    link("#practice", `${icon("back", 16)} სავარჯიშოები`, "backlink") +
    heading(
      "მნიშვნელოვანი თარიღები",
      "გაიხსენე პასუხი, შემდეგ გადააბრუნე ბარათი.",
    ) +
    `<section class="panel flash"><span class="eyebrow">ბარათი ${i + 1} / ${flashcards.length}</span><h2>${esc(card.event)}</h2><p>${getLesson(card.owner).title}</p>${flipped ? `<strong>${esc(card.date)}</strong>` : ""}<div class="actions">${btn("flip", flipped ? "თარიღის დაფარვა" : "თარიღის ჩვენება", "button secondary")}${btn("nextflash", `შემდეგი ${icon("arrow", 16)}`)}</div></section>`
  );
}
function progressPage() {
  return (
    heading("ჩემი პროგრესი", "შედეგები ინახება ამ ბრაუზერში.") +
    stats() +
    `<section class="panel article"><h2>სწავლა ეპოქების მიხედვით</h2>${lessons
      .map((l) => {
        const qs = lessonQs[l.id],
          correct = qs.filter((q) => state.seen[q.id] === true).length;
        return `<div class="prog-row">${link("#lesson/" + l.id, l.title)}<span>${state.done.includes(l.id) ? "წაკითხულია" : "სასწავლო მასალა"}</span>${meter(correct * 10)}<small>${correct} / 10</small></div>`;
      })
      .join(
        "",
      )}<div class="actions">${link("#drill/retry", `${icon("repeat", 16)} შეცდომების გამეორება · ${state.wrong.length}`, "button secondary")}</div></section><section class="panel article"><h2>საცდელი გამოცდები</h2>${state.results.length ? state.results.map((r, i) => link("#result/" + i, `${new Date(r.end).toLocaleDateString("ka-GE")} · ${scoreLabel(r)} ${icon("arrow", 15)}`, "listrow")).join("") : `<p>დასრულებული გამოცდის შედეგი აქ გამოჩნდება.</p>${link("#exam", "საცდელი გამოცდის გახსნა", "text-link")}`}</section>`
  );
}
