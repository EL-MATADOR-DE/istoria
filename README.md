# ქრონიკა · Georgian History Exam Prep

ქართული სასწავლო საიტი 2027 წლის ისტორიის ეროვნული გამოცდისთვის. 11 გაკვეთილს ახლავს 110 კითხვა, ხოლო ოთხ ისტორიულ რუკას — 24 სავარჯიშო კითხვა. მოსწავლეს შეუძლია იმუშაოს პირველწყაროზე, გაიმეოროს თარიღები და დაუბრუნდეს დაშვებულ შეცდომებს.

The lessons follow the 2027 syllabus. The timed practice exam uses the 2026 format with 41 automatically scored points and 19 points for written responses. After submission, students assess their written answers using the rubrics and examples. The archive links to NAEC tests and marking schemes for 2022–2026. [Official 2027 syllabus](https://naec.ge/uploads/postData/2026/2027%20წლის%20ერთიანი%20ეროვნული%20საგამოცდო%20პროგრამა/ისტორია.pdf)

## Run locally

Open `index.html` in a browser, or serve the repository folder with Python for local development.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:8000/). The HTML, CSS, JavaScript, maps and fonts are served directly. Study progress and exam drafts are stored in the browser’s LocalStorage. A hosted copy and a local copy have separate progress.

## Publish on GitHub Pages

1. Upload or push the contents of this folder to the repository’s `main` branch. Keep `index.html`, `.nojekyll`, `assets/`, `css/`, `data/` and `js/` at the repository root.
2. In **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then save.
3. After deployment, open **Visit site** from Pages settings. To check a direct link, open **ისტორიული რუკები**, choose a map and refresh the page.

The site uses relative asset paths and hash-based navigation so it can run under a repository path. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Content and credits

- `data/lessons.js` contains lesson text and references. `data/questions.js` contains terms, dates, questions and explanations. The flashcards, chronology exercises and lesson date tables share the same event data.
- `data/maps.js` contains the map guides and questions. The scans come from William R. Shepherd’s public-domain *Historical Atlas* (1911), pages 32, 33, 45 and 53. The homepage and lesson cover illustrations were generated separately. [University of Texas atlas collection](https://maps.lib.utexas.edu/maps/historical/history_shepherd_1911.html)
- `data/open.js` contains the exam writing prompts, rubrics and a Georgian teaching paraphrase of the 1918 independence act. [Original act](https://www.matsne.gov.ge/ka/document/view/4801451)
- `data/program.js` and `data/archive.js` contain the syllabus topics and official exam links. Site exercises are independently authored practice material.
- Noto Sans Georgian is distributed under the SIL Open Font License. [Bundled font license](assets/FONT-LICENSE.txt)
