const examMapId = "033";
function startExam() {
  if (state.exam) return;
  const seed = Math.floor(Date.now() / 1000);
  const items = lessons
    .flatMap((l, i) => {
      const group = lessonQs[l.id];
      const terms = shuffled(group.slice(0, 4), seed + i).slice(0, 1);
      const dates = shuffled(group.slice(4, 7), seed + i + 12).slice(0, 1);
      return [
        ...terms,
        ...dates,
        ...shuffled(group.slice(7), seed + i + 25).slice(
          0,
          i === 0 || i === 7 ? 2 : 1,
        ),
      ];
    })
    .map((q) => q.id);
  state.exam = {
    ids: [...items, ...mapQs[examMapId].map((q) => q.id)],
    map: examMapId,
    pos: 0,
    answers: {},
    texts: {},
    deadline: Date.now() + 160 * 60000,
  };
  persist();
  repaint();
}
const nClosed = 41,
  totalTasks = 55;
const tagAt = (i) =>
  i < 35 ? String(i + 1) : i < 41 ? `36.${i - 34}` : written[i - 41][0];
function answered(e, i) {
  return i < nClosed ? e.answers[i] !== undefined : !!e.texts[i]?.trim();
}
function timerText(deadline) {
  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  return `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
function examPage() {
  const e = state.exam;
  if (!e)
    return (
      heading(
        "საცდელი გამოცდა",
        "სრული სავარჯიშო ტესტი 2026 წლის ოფიციალური ფორმატის მიხედვით.",
      ) +
      `<section class="panel article"><span class="stat-icon mint">${icon("exam", 27)}</span><h2>ისტორიის საცდელი გამოცდა</h2><div class="tags"><span class="pill">${icon("clock", 15)} 2 საათი და 40 წუთი</span><span class="pill">${icon("target", 15)} 60 ქულა</span></div><div class="format"><div><b>1–35</b>არჩევითპასუხიანი კითხვები <strong>35 ქულა</strong></div><div><b>36</b>ისტორიული რუკა · 6 კითხვა <strong>6 ქულა</strong></div><div><b>37</b>მოვლენის ანალიზი <strong>5 ქულა</strong></div><div><b>38</b>ისტორიული წყაროს ანალიზი <strong>14 ქულა</strong></div></div><p>დაწყებისას ჩაირთვება ტაიმერი. შეგიძლია კითხვებს შორის გადახვიდე და პასუხები შეცვალო. პასუხები ავტომატურად ინახება. დროის ამოწურვისას ტესტი დასრულდება.</p><p>დასრულების შემდეგ დახურული პასუხები ავტომატურად მოწმდება. ღია პასუხებს შეაფასებ კრიტერიუმებითა და ნიმუშებით. დავალებები შექმნილია სავარჯიშოდ.</p><div class="actions">${btn("beginexam", `გამოცდის დაწყება ${icon("arrow", 17)}`)}${external(archive["2026"][0].url, "ფორმატის ოფიციალური ნიმუში")}</div></section>`
    );
  const i = e.pos,
    isOpen = i >= nClosed,
    q = isOpen ? null : bank[e.ids[i]],
    w = isOpen ? written[i - nClosed] : null;
  const extra =
    i >= 35 && i < 41
      ? mapFrame(getMap(e.map))
      : i >= 45
        ? sourceBox()
        : i >= 41
          ? `<div class="source-box"><h3>ისტორიული მოვლენა</h3><p>${analysisIntro}</p></div>`
          : "";
  const doneCount = Array.from({ length: totalTasks }, (_, n) =>
    answered(e, n),
  ).filter(Boolean).length;
  return (
    heading("საცდელი გამოცდა") +
    `<div class="exam-status"><span>${icon("clock", 18)} დარჩენილი დრო <b id="countdown">${timerText(e.deadline)}</b></span><span>შევსებულია <b id="filled">${doneCount}</b> / ${totalTasks}</span></div><details class="panel nav-fold"><summary>დავალებაზე გადასვლა · ${tagAt(i)}</summary><div class="question-nav">${Array.from({ length: totalTasks }, (_, n) => btn("jump", tagAt(n), `number ${n === i ? "current" : ""} ${answered(e, n) ? "answered" : ""}`, n)).join("")}</div></details>${extra}<section class="panel quiz"><span class="eyebrow">დავალება ${tagAt(i)} · ${isOpen ? w[2].length : 1} ქულა</span><h2>${esc(w ? w[1] : q.prompt)}</h2>${isOpen ? `<label class="minor" for="written-answer">შენი პასუხი</label><textarea id="written-answer" rows="5" placeholder="ჩაწერე დასაბუთებული პასუხი…">${esc(e.texts[i] || "")}</textarea>` : optionList(q, e.answers[i], false, "exam-pick")}<div class="actions">${i ? btn("jump", `${icon("back", 16)} წინა`, "button secondary", i - 1) : ""}${i < totalTasks - 1 ? btn("jump", `შემდეგი ${icon("arrow", 16)}`, "button", i + 1) : ""}${btn("confirmfinish", "გამოცდის დასრულება", "button quiet")}</div></section>`
  );
}
function confirmFinish() {
  const e = state.exam;
  if (!e) return;
  const left = Array.from({ length: totalTasks }, (_, i) =>
    answered(e, i),
  ).filter((v) => !v).length;
  const d = document.querySelector("#viewer");
  d.innerHTML = `<div class="modal-box"><h2>დაასრულებ გამოცდას?</h2><p>${left ? `${left} ქვეკითხვა უპასუხოდაა დარჩენილი. ` : "ყველა ქვეკითხვა შევსებულია. "}დასრულების შემდეგ პასუხების რედაქტირება დაიხურება.</p><div class="actions">${btn("closeviewer", "გაგრძელება", "button secondary")}${btn("finish", "დასრულება")}</div></div>`;
  d.showModal();
}
function finishExam(expired = false) {
  const e = state.exam;
  if (!e) return;
  const d = document.querySelector("#viewer");
  if (d.open) d.close();
  const marks = {};
  written.forEach((w, i) => {
    if (!e.texts[i + nClosed]?.trim()) marks[i] = 0;
  });
  e.ids.forEach((id, i) => record(bank[id], e.answers[i]));
  state.results.unshift({ ...e, end: Date.now(), expired, marks });
  state.exam = null;
  persist();
  if (location.hash === "#result/0") repaint();
  else location.hash = "result/0";
}
function closedScore(r) {
  return r.ids.reduce(
    (n, id, i) => n + Number(bank[id].correct === r.answers[i]),
    0,
  );
}
const openScore = (r) => Object.values(r.marks).reduce((n, a) => n + a, 0);
const reviewComplete = (r) => Object.keys(r.marks).length === written.length;
function scoreLabel(r) {
  return reviewComplete(r)
    ? `${closedScore(r) + openScore(r)} / 60 ქულა`
    : `${closedScore(r)} / 41 · ღია პასუხები შესაფასებელია`;
}
function resultPage(r, idx) {
  if (!r) return missingPage();
  const wrong = r.ids
    .map((id, i) => [bank[id], i])
    .filter(([q, i]) => q.correct !== r.answers[i]);
  const focus = new Set(wrong.map(([q]) => q.owner));
  written.forEach((w, i) => {
    if (r.marks[i] !== undefined && r.marks[i] < w[2].length) focus.add(w[4]);
  });
  return (
    heading(
      "გამოცდის შედეგი",
      r.expired
        ? "გამოცდის დრო ამოიწურა."
        : "შეადარე შენი პასუხები განმარტებებსა და შეფასების კრიტერიუმებს.",
    ) +
    `<section class="panel result"><span class="stat-icon mint">${icon("grad", 27)}</span><h2>${reviewComplete(r) ? "საერთო შედეგი" : "დახურული ნაწილის შედეგი"}</h2><strong>${reviewComplete(r) ? `${closedScore(r) + openScore(r)} / 60` : `${closedScore(r)} / 41`}</strong><p>დახურული ნაწილი ${closedScore(r)}/41 · ღია ნაწილი ${openScore(r)}/19 · შეფასებული ${Object.keys(r.marks).length}/${written.length}</p></section><section class="panel article"><h2>გასამეორებელი საკითხები</h2><div class="tags">${[...focus].map((id) => (getLesson(id) ? link("#lesson/" + id, getLesson(id).title, "pill") : link("#map/" + id, getMap(id).title, "pill"))).join("") || "შეფასებულ პასუხებში შეცდომა არ არის."}</div><h2>დახურული პასუხების განხილვა</h2><div>${r.ids
      .map((id, i) => {
        const q = bank[id],
          v = r.answers[i],
          ok = q.correct === v;
        return `<details class="fold"><summary><span class="${ok ? "green" : "red"}">${ok ? "✓" : "×"} ${tagAt(i)}.</span> ${esc(q.prompt)}</summary><p>შენი პასუხი — ${v === undefined ? "გამოტოვებულია" : esc(q.options[v])}</p><p><b>სწორი პასუხი — ${esc(q.options[q.correct])}</b></p><p>${esc(q.why)}</p></details>`;
      })
      .join(
        "",
      )}</div></section><section class="panel article"><h2>ღია პასუხების თვითშეფასება</h2><p>თითო დაკმაყოფილებულ კრიტერიუმს მიანიჭე ერთი ქულა. შინაარსობრივად ეკვივალენტური პასუხიც მისაღებია. ცარიელი პასუხი ფასდება ნულით.</p>${written.map(([num, p, criteria, model], i) => `<details class="fold"><summary>${num} · ${p} <span class="minor">${r.marks[i] ?? "—"}/${criteria.length}</span></summary><p><b>შენი პასუხი</b></p><p class="preserve">${esc(r.texts[i + nClosed] || "გამოტოვებულია")}</p><b>სანიმუშო პასუხი</b><p>${model}</p><ul>${criteria.map((c) => `<li>1 ქულა — ${c}</li>`).join("")}</ul><label>მინიჭებული ქულა <select data-mark="${i}" data-result="${idx}" ${r.texts[i + nClosed]?.trim() ? "" : "disabled"}><option value="">შეაფასე</option>${Array.from({ length: criteria.length + 1 }, (_, n) => `<option ${r.marks[i] === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></details>`).join("")}<div class="actions">${link("#exam", "ახალი საცდელი გამოცდა", "button")}</div></section>`
  );
}
