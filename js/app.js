const pathParts = () => location.hash.slice(1).split("/").filter(Boolean);
const missingPage = () =>
  heading("გვერდი ვერ მოიძებნა") +
  link("#home", "მთავარ გვერდზე დაბრუნება", "button");
function routeGroup(route) {
  return (
    {
      lesson: "lessons",
      quiz: "lessons",
      georgia: "lessons",
      map: "maps",
      mapquiz: "maps",
      drill: "practice",
      result: "exam",
    }[route] || route
  );
}
function navMarkup(entries, group) {
  return entries
    .map(
      ([path, ic, title]) =>
        `<a href="#${path}" class="nav-item ${path === group ? "active" : ""}" ${path === group ? 'aria-current="page"' : ""}>${icon(ic, 19)}<span>${title}</span></a>`,
    )
    .join("");
}
function chromeView(group) {
  const p = percent(state.done.length, lessons.length),
    name = routes.find((r) => r[0] === group)?.[2] || "სასწავლო სივრცე";
  document.querySelector("#sidebar").innerHTML =
    `<a class="brand" href="#home"><img src="assets/mark.svg" alt=""><span><strong>ქრონიკა</strong><small>ისტორიის აკადემია</small></span></a><nav aria-label="მთავარი ნავიგაცია"><span class="nav-label">სასწავლო მენიუ</span>${navMarkup(routes.slice(0, 5), group)}<hr><span class="nav-label">ჩემი სივრცე</span>${navMarkup(routes.slice(5), group)}</nav><div class="side-bottom"><a class="side-progress" href="#progress"><strong>${icon("chart", 17)} სწავლის პროგრესი</strong><div><span>გავლილი მასალა</span><b>${p}%</b></div>${meter(p)}</a><div class="side-year">${icon("grad", 15)} ეროვნული გამოცდები 2027</div></div>`;
  document.querySelector("#top").innerHTML =
    `<div class="top-left">${btn("menu", `${icon("menu")}<span class="sr">მენიუ</span>`, "mobmenu")}<span class="breadcrumb">${icon("home", 15)} <span>სამუშაო სივრცე</span> ${icon("chev", 12)} <b>${name}</b></span></div>${link("#sources", `<span class="status-dot"></span> 2027 წლის პროგრამა`, "edition")}`;
  document.title = name + " · ქრონიკა";
}
function repaint() {
  const [route = "home", id] = pathParts();
  chromeView(routeGroup(route));
  let body;
  switch (route) {
    case "home":
      body = homePage();
      break;
    case "lessons":
      body = lessonsPage();
      break;
    case "georgia":
      body = georgiaPage();
      break;
    case "lesson":
      body = getLesson(id) && lessonPage(getLesson(id));
      break;
    case "maps":
      body = mapsPage();
      break;
    case "map":
      body = getMap(id) && mapPage(getMap(id));
      break;
    case "practice":
      body = practicePage();
      break;
    case "quiz":
    case "mapquiz":
    case "drill":
      body = quizPage(route, id);
      break;
    case "exam":
      body = examPage();
      break;
    case "result":
      body = resultPage(state.results[Number(id)], Number(id));
      break;
    case "progress":
      body = progressPage();
      break;
    case "sources":
      body = sourcesPage();
      break;
  }
  main.innerHTML = body || missingPage();
}
function menu(open) {
  document.body.classList.toggle("menu-open", open);
  document.querySelector("#shade").hidden = !open;
}
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  menu(false);
  main.focus();
  main.scrollIntoView({ block: "start" });
});
window.addEventListener("hashchange", () => {
  menu(false);
  flipped = false;
  const [route, id] = pathParts();
  if (route === "drill" && id === "retry") {
    const live = state.wrong.filter((k) => bank[k]);
    startSet(
      "drill-retry",
      live.map((k) => bank[k]),
    );
  }
  repaint();
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
});
document.querySelector("#shade").onclick = () => menu(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const action = b.dataset.action,
    id = b.dataset.id;
  const d = document.querySelector("#viewer");
  if (action === "menu") {
    menu(!document.body.classList.contains("menu-open"));
    return;
  }
  if (action === "closeviewer") {
    d.close();
    return;
  }
  if (action === "zoomin" || action === "zoomout") {
    const scale = Math.max(
      1,
      Math.min(5, Number(d.dataset.scale) + (action === "zoomin" ? 0.5 : -0.5)),
    );
    d.dataset.scale = scale;
    document.querySelector("#zoom-img").style.width = scale * 100 + "%";
    return;
  }
  if (action === "expand") {
    expandMap(id);
    return;
  }
  if (action === "complete" || action === "learnmap") {
    const arr = action === "complete" ? state.done : state.maps;
    if (!arr.includes(id)) arr.push(id);
    const saved = persist();
    repaint();
    if (saved) toast("პროგრესი შენახულია");
    return;
  }
  if (["pick", "checkq", "nextq", "restart"].includes(action)) {
    quizAction(action, id);
    return;
  }
  if (action === "flip" || action === "nextflash") {
    if (action === "nextflash") {
      state.flash = ((state.flash || 0) + 1) % flashcards.length;
      flipped = false;
      persist();
    } else flipped = !flipped;
    repaint();
    return;
  }
  if (action === "beginexam") {
    startExam();
    return;
  }
  if (!state.exam) return;
  if (state.exam.deadline <= Date.now()) {
    finishExam(true);
    return;
  }
  if (action === "jump") {
    state.exam.pos = Math.max(0, Math.min(totalTasks - 1, Number(id)));
    persist();
    repaint();
    window.scrollTo(0, 0);
  }
  if (action === "exam-pick") {
    state.exam.answers[state.exam.pos] = Number(id);
    persist();
    repaint();
  }
  if (action === "confirmfinish") confirmFinish();
  if (action === "finish") finishExam();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "lesson-search") {
    searchValue = e.target.value;
    document.querySelector("#lesson-grid").innerHTML = filteredCards();
  }
  if (e.target.id === "written-answer" && state.exam) {
    if (Date.now() >= state.exam.deadline) {
      finishExam(true);
      return;
    }
    state.exam.texts[state.exam.pos] = e.target.value;
    persist();
    document.querySelector("#filled").textContent = Array.from(
      { length: totalTasks },
      (_, i) => answered(state.exam, i),
    ).filter(Boolean).length;
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "lesson-filter") {
    filterValue = e.target.value;
    document.querySelector("#lesson-grid").innerHTML = filteredCards();
  }
  if (e.target.id === "level-filter") {
    const [route, id] = pathParts(),
      info = groupInfo(route, id);
    startSet(info.group, info.items, e.target.value);
    repaint();
  }
  if (e.target.matches("[data-mark]")) {
    const el = e.target,
      r = state.results[Number(el.dataset.result)],
      n = Number(el.dataset.mark);
    if (el.value === "") delete r.marks[n];
    else r.marks[n] = Number(el.value);
    persist();
    repaint();
    const sel = document.querySelector(`[data-mark="${n}"]`);
    sel.closest("details").open = true;
    sel.focus({ preventScroll: true });
  }
});
function tick() {
  const e = state.exam;
  if (!e) return;
  if (Date.now() >= e.deadline) {
    finishExam(true);
    return;
  }
  const timer = document.querySelector("#countdown");
  if (timer) timer.textContent = timerText(e.deadline);
}
window.addEventListener("storage", (e) => {
  if (e.key === key) {
    state = readStore();
    attempt = state.attempt || null;
    repaint();
  }
});
repaint();
tick();
setInterval(tick, 1000);
