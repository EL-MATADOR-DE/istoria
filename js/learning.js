const artIds = ["east", "classical", "early", "high"];
const statCard = (ico, title, value, hint, color) =>
  `<div class="stat"><span class="stat-icon ${color}">${icon(ico, 23)}</span><div><span class="minor">${title}</span><strong>${value} <small>${hint}</small></strong></div></div>`;
function stats() {
  return `<div class="stats">${statCard("book", "გავლილი გაკვეთილები", state.done.length, "/ " + lessons.length, "mint")}${statCard("map", "შესწავლილი რუკები", state.maps.length, "/ " + maps.length, "sand")}${statCard("target", "სწორი პასუხები", percent(Object.values(state.seen).filter(Boolean).length, Object.keys(state.seen).length) + "%", "", "purple")}</div>`;
}
function lessonCard(l) {
  const art = artIds.includes(l.id);
  return `<a class="course" href="#lesson/${l.id}"><div class="course-art ${art ? "" : "letterpress art-" + l.block}" ${art ? `style="background-image:url('assets/${l.id}.webp')"` : ""}>${art ? "" : `<span>${l.period}</span>`}<span class="art-badge">${icon("layers", 13)} ${l.tag}</span></div><div class="course-info"><small>${l.period}</small><h3>${l.title}</h3><div class="course-foot"><span>${icon("book", 15)} ${l.sections.length} საკითხი</span><i>${icon(state.done.includes(l.id) ? "check" : "arrow", 16)}</i></div></div></a>`;
}
function homePage() {
  return (
    heading(
      "სასწავლო სივრცე",
      "შეისწავლე ისტორია, გააანალიზე რუკები და გამოსცადე შენი ცოდნა.",
    ) +
    `<section class="hero"><div class="hero-copy"><span class="hero-tag">${icon("compass", 15)} ისტორიული ატლასი</span><h2>აღმოაჩინე ისტორია<br>რუკებზე</h2><p>ამოიცანი ეპოქები, შეადარე საზღვრები და ისწავლე<br class="wide"> ისტორიული რუკების წაკითხვა.</p>${link("#maps", `${icon("map", 17)} რუკების შესწავლა ${icon("arrow", 17)}`, "button gold")}</div></section>` +
    stats() +
    `<div class="section-top"><div><h2>გაკვეთილები ეპოქების მიხედვით</h2><p>აირჩიე ეპოქა და დაიწყე სწავლა.</p></div>${link("#lessons", `ყველას ნახვა ${icon("arrow", 16)}`, "text-link")}</div><div class="cards">${lessons.slice(0, 3).map(lessonCard).join("")}</div>`
  );
}
let filterValue = "",
  searchValue = "";
function filteredCards() {
  const query = searchValue.trim().toLocaleLowerCase();
  return (
    lessons
      .filter(
        (l) =>
          (!query ||
            [
              l.title,
              l.period,
              l.sub,
              l.people,
              ...l.sections.flat(),
              ...program[l.block - 1].topics,
            ]
              .join(" ")
              .toLocaleLowerCase()
              .includes(query)) &&
          (!filterValue || filterValue === "geo" || l.tag === filterValue),
      )
      .map(lessonCard)
      .join("") || `<p class="empty">ამ ძიებით გაკვეთილი ვერ მოიძებნა.</p>`
  );
}
function lessonsPage() {
  return (
    heading(
      "გაკვეთილები",
      "2027 წლის პროგრამის 11 თემატური ბლოკი. თითოეულ გაკვეთილს 10-კითხვიანი ტესტი ახლავს.",
    ) +
    `<div class="tools"><label class="search">${icon("search", 17)}<input type="search" id="lesson-search" value="${esc(searchValue)}" placeholder="მოძებნე თემა ან პიროვნება" aria-label="გაკვეთილების ძიება"></label><select aria-label="ეპოქის შერჩევა" id="lesson-filter">${[["", "ყველა ეპოქა"], ...Array.from(new Set(lessons.map((l) => l.tag))).map((t) => [t, t])].map(([v, t]) => `<option value="${v}" ${v === filterValue ? "selected" : ""}>${t}</option>`).join("")}</select>${link("#georgia", `${icon("flag", 16)} საქართველოს ისტორია`, "button secondary")}</div><div class="cards" id="lesson-grid">${filteredCards()}</div>`
  );
}
function georgiaPage() {
  return (
    heading(
      "საქართველოს ისტორია",
      "გაიარე საქართველოს ისტორია თანმიმდევრობით და თითოეულ ეპოქაში შეადარე ადგილობრივი და მსოფლიო მოვლენები.",
    ) +
    `<div class="panel list">${lessons.map((l) => link("#lesson/" + l.id, `<span class="eyebrow">${l.period}</span><strong>${l.geo}</strong>${icon("arrow")}`, "listrow")).join("")}</div>`
  );
}
const openStax = (n) =>
  `https://openstax.org/books/world-history-volume-${n}/pages/1-introduction`;
function lessonPage(l) {
  const b = lessonBanks[l.block - 1];
  return `${link("#lessons", `${icon("back", 16)} გაკვეთილები`, "backlink")}${heading(l.title, l.heading)}<article class="panel article"><div class="tags"><span class="pill">${icon("clock", 14)} ${l.period}</span><span class="pill muted">${icon("book", 14)} ${l.sections.length} საკითხი</span></div><h2>რატომ მოხდა?</h2><p class="lead">${l.why}</p><h2>რა მოხდა და რა შეიცვალა?</h2>${l.sections.map(([t, s], i) => `<details class="fold" ${i === 0 ? "open" : ""}><summary>${t}</summary><p>${s}</p></details>`).join("")}<h2>რატომ არის მნიშვნელოვანი?</h2><p>${l.meaning}</p><h3>ვინ მონაწილეობდა?</h3><p><strong>${l.people}</strong></p><h2>მნიშვნელოვანი თარიღები</h2><dl class="dates">${b.events.map(([e, d]) => `<div><dt>${d}</dt><dd>${e}</dd></div>`).join("")}</dl><h2>პიროვნებები და ტერმინები</h2><dl class="glossary">${b.terms.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl><div class="callout"><strong>${icon("bulb")} რას მიაქციო ყურადღება გამოცდაზე?</strong><p>${l.tip}</p></div><details class="fold"><summary>გაკვეთილის საკითხები ოფიციალურ პროგრამაში</summary><ul>${program[l.block - 1].topics.map((t) => `<li>${t}</li>`).join("")}</ul>${external(programURL, "პროგრამა · NAEC")}</details><details class="fold"><summary>თარიღების გადამოწმება და დამატებითი საკითხავი</summary><div class="source-links">${l.sources.map(([title, url]) => external(url, title)).join("")}${external(openStax(l.block < 5 ? 1 : 2), "OpenStax · მსოფლიო ისტორია")}</div></details><div class="actions">${btn("complete", `${icon("check", 17)} ${state.done.includes(l.id) ? "გაკვეთილი გავლილია" : "წაკითხულად მონიშვნა"}`, "button secondary", l.id)}${link("#quiz/" + l.id, `ტესტის დაწყება ${icon("arrow", 17)}`, "button")}</div></article>`;
}
function mapsPage() {
  return (
    heading(
      "ისტორიული რუკები",
      "აირჩიე რუკა, შეისწავლე მისი ლეგენდა და უპასუხე ექვს კითხვას.",
    ) +
    `<div class="map-grid">${maps.map((m) => `<a class="map-card" href="#map/${m.id}"><div class="map-thumb t${m.id}"><img src="assets/${m.id === "032" ? "punic-detail.webp" : "atlas-" + m.id + ".jpg"}" alt=""></div><div class="course-info"><small>${m.period}</small><h3>${m.title}</h3><div class="course-foot"><span>${icon("map", 15)} ${m.tag}</span><i>${icon("arrow", 16)}</i></div></div></a>`).join("")}</div>`
  );
}
const mapFile = (m) =>
  "assets/" + (m.id === "032" ? "punic-detail.webp" : `atlas-${m.id}.jpg`);
function mapFrame(m) {
  return `<figure class="map-frame"><button class="map-img-btn" data-action="expand" data-id="${m.id}" aria-label="რუკის გადიდება"><img src="${mapFile(m)}" alt="${m.title}, ${m.period}. ისტორიული ატლასის ფურცელი ${Number(m.id)}."></button>${btn("expand", `${icon("zoom", 16)} გადიდება`, "zoom-button", m.id)}<figcaption>უილიამ შეფერდი · ისტორიული ატლასი, 1911 · გვ. ${Number(m.id)} · საზოგადოებრივი საკუთრება. ${external(`https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-${m.id}.jpg`, "ორიგინალი")}</figcaption></figure>`;
}
function mapPage(m) {
  return (
    link("#maps", `${icon("back", 16)} ყველა რუკა`, "backlink") +
    heading(m.title, m.period) +
    `<div class="tabs">${link("#map/" + m.id, `${icon("book", 16)} სწავლა`, "tab active")}${link("#mapquiz/" + m.id, `${icon("pen", 16)} ტესტირება · 6`, "tab")}</div>` +
    mapFrame(m) +
    `<div class="panel article">${m.guide.map((s, i) => `<h3>${["ამოიცანი ეპოქა", "წაიკითხე ლეგენდა", "გამოიტანე დასკვნა"][i]}</h3><p>${s}</p>`).join("")}<div class="actions">${btn("learnmap", `${icon("check", 16)} ${state.maps.includes(m.id) ? "რუკა შესწავლილია" : "შესწავლილად მონიშვნა"}`, "button secondary", m.id)}${link("#mapquiz/" + m.id, `ტესტირება ${icon("arrow", 16)}`, "button")}</div></div>`
  );
}
function expandMap(id) {
  const m = getMap(id),
    d = document.querySelector("#viewer");
  d.innerHTML = `<div class="viewer-head"><strong>${m.title}</strong><span>${btn("zoomout", "−", "smallbtn")}${btn("zoomin", "+", "smallbtn")}${btn("closeviewer", `${icon("close")}<span class="sr">დახურვა</span>`, "smallbtn")}</span></div><div class="pan"><img id="zoom-img" src="${mapFile(m)}" alt="${m.title}"></div>`;
  d.dataset.scale = "1";
  d.showModal();
}
function sourcesPage() {
  return (
    heading(
      "წყაროები და არქივი",
      "ოფიციალური პროგრამა, წინა წლების ტესტები და შეფასების სქემები.",
    ) +
    `<section class="panel article"><h2>2027 წლის საგამოცდო პროგრამა</h2><p>სასწავლო კურსი ფარავს ოფიციალური პროგრამის 11 ბლოკს. პროგრამით საკითხის გათვალისწინება კონკრეტული კითხვის მოსვლას არ განსაზღვრავს.</p>${external(programURL, "ოფიციალური პროგრამის გახსნა")}<div>${program.map((p, i) => `<details class="fold"><summary>${p.title}</summary><ul>${p.topics.map((t) => `<li>${t}</li>`).join("")}</ul>${link("#lesson/" + lessons[i].id, "შესაბამისი გაკვეთილი →", "text-link")}</details>`).join("")}</div></section><section class="panel article"><h2>რა მეორდება წინა ტესტებში?</h2><p>2022–2026 წლების პირველი ვარიანტების შედარებისას ხუთივე ტესტში გვხვდება რომთან და ოსმალეთთან დაკავშირებული მასალა. მაგალითად, 2022 წლის №6 ოსმალეთის წარმოშობას ეხება, 2026 წლის №5 კი რომის რესპუბლიკის საზოგადოებას. აქ განხილულია თემების არსებობა კითხვებსა და პასუხის ვარიანტებში. ეს შერჩევა 2027 წლის კითხვების პროგნოზს არ იძლევა.</p><h3>ერთი თემა ხუთ სხვადასხვა დავალებაში</h3><p>ოსმალეთის ისტორიაზე დასმული კითხვები იცვლებოდა როგორც შინაარსით, ისე შესამოწმებელი უნარით. თითოეული მითითება შესაბამისი წლის პირველ ვარიანტს ხსნის.</p><dl class="dates">
<div><dt>${external(archive["2022"][0].url,"2022 · №6")}</dt><dd>ოსმალეთის სახელმწიფოს წარმოშობის შესახებ სწორი მსჯელობის ამოცნობა.</dd></div>
<div><dt>${external(archive["2023"][0].url,"2023 · №19.2")}</dt><dd>ოსმალეთის არმიის შენაერთის განსაზღვრა.</dd></div>
<div><dt>${external(archive["2024"][0].url,"2024 · №23")}</dt><dd>მეჰმედ II-ის დაკავშირება ისტორიულ მოვლენასთან.</dd></div>
<div><dt>${external(archive["2025"][0].url,"2025 · №22")}</dt><dd>ირან-ოსმალეთის ომების შესახებ მსჯელობის შეფასება.</dd></div>
<div><dt>${external(archive["2026"][0].url,"2026 · №22")}</dt><dd>ოსმალთა ფლოტის მეთაურის საქმიანობის ამოცნობა.</dd></div></dl><p>განსაკუთრებით ივარჯიშე რუკის წაკითხვაში, წყაროდან მტკიცებულების მოყვანასა და მიზეზის შედეგისგან გარჩევაში. ხუთივე წლის პირველ ვარიანტში არის რუკა და წერილობითი ანალიზი. 2026 წლის I ვარიანტში №36 რუკას ეხება, №37 — მოვლენის შეფასებას, №38 — ტექსტის ანალიზს.</p><h2>ტესტებისა და პასუხების არქივი</h2>${Object.entries(
      archive,
    )
      .reverse()
      .map(
        ([y, rows]) =>
          `<details class="fold" ${y === "2026" ? "open" : ""}><summary>${y} წლის ეროვნული გამოცდა</summary><div class="source-links">${rows.map((r) => external(r.url, r.title)).join("")}</div></details>`,
      )
      .join(
        "",
      )}</section><section class="panel article"><h2>ატლასი და სასწავლო ტექსტები</h2><p>რუკები აღებულია უილიამ რობერტ შეფერდის 1911 წლის ატლასიდან. ავტორი გარდაიცვალა 1934 წელს. რუკებზე შენარჩუნებულია ორიგინალის წარწერები და ეპოქის კარტოგრაფიული ხედვა. მთავარი გვერდისა და გაკვეთილების გარეკანები თანამედროვე გენერირებული ილუსტრაციებია.</p><div class="source-links">${external("https://maps.lib.utexas.edu/maps/historical/history_shepherd_1911.html", "ტეხასის უნივერსიტეტი · ისტორიული ატლასი")}${external("https://openstax.org/details/books/world-history-volume-1", "OpenStax · მსოფლიო ისტორია, I")}${external("https://openstax.org/details/books/world-history-volume-2", "OpenStax · მსოფლიო ისტორია, II")}${external(sourceAct.url, "მაცნე · საქართველოს დამოუკიდებლობის აქტი")}${external("https://matsne.gov.ge/ka/document/view/32362", "მაცნე · 1991 წლის დამოუკიდებლობის აღდგენის აქტი")}${external("https://archive.gov.ge/ge/multimedia-gverdi", "ეროვნული არქივი · საქართველოს პირველი რესპუბლიკა")}${external("https://georgianencyclopedia.ge/ka/form/4158", "ქართული ენციკლოპედია · დიდგორის ბრძოლა")}</div></section>`
  );
}
