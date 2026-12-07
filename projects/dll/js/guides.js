/* Knowledge base: category filter, article reader (modal) with persistent checklists and a downloadable script. */

const ALL = 'Все';
const categories = [ALL, ...new Set(ARTICLES.map((article) => article.category))];
let selectedCategory = ALL;

function setCategory(category) {
  selectedCategory = category;
  renderList();
}

// Category chips + article cards for the selected category.
function renderList() {
  $('#ch').innerHTML = categories
    .map(
      (category) =>
        `<button class="btn ${category === selectedCategory ? 'on' : 'g'}" onclick="setCategory('${category}')">${category}</button>`,
    )
    .join('');

  $('#gl').innerHTML = ARTICLES.filter(
    (article) => selectedCategory === ALL || article.category === selectedCategory,
  )
    .map(
      (article) =>
        `<div class="card">
          <p class=tag>${article.category}</p><h3>${article.title}</h3><p>${article.summary}</p>
          <button class="btn g" onclick="openArticle('${article.id}')">Читать</button>
        </div>`,
    )
    .join('');
}

/* ---------- Article reader ---------- */

// Checklist progress is kept per article in localStorage as an array of booleans.
const loadChecks = (key) => JSON.parse(localStorage.getItem(key) || '[]');

function saveStep(key, index, checked) {
  const checks = loadChecks(key);
  checks[index] = checked;
  localStorage.setItem(key, JSON.stringify(checks));
}

function openArticle(id) {
  const article = ARTICLES.find((item) => item.id === id);
  const storageKey = 'ck_' + id;
  const checks = loadChecks(storageKey);
  history.replaceState(0, '', '#' + id); // makes the article linkable (guides.html#fps)

  const stepsHtml = article.steps
    .map((step, i) => {
      const checkbox = `<label><input type=checkbox ${checks[i] ? 'checked' : ''}
        onchange="saveStep('${storageKey}',${i},this.checked)">${step.text}</label>`;
      // Risky steps get a stealth call-to-action to delegate them to an engineer.
      const riskNote = step.risky
        ? `<div class=risk>⚠ Высокий риск BSOD — <a href="#" onclick="event.preventDefault();order('Делегировать шаг','${article.title}')">делегируйте этот шаг инженеру dll за 15 минут</a></div>`
        : '';
      return checkbox + riskNote;
    })
    .join('');

  modal(
    `<p class=tag>${article.category}</p><h2>${article.title}</h2><p>${article.intro}</p>` +
      stepsHtml +
      `<div class="card dl"><b>Скрипт dll-optimize.bat</b>
        <p class=tag>Схема питания и очистка временных файлов.</p>
        <button class=btn onclick="downloadScript()">Скачать скрипт</button></div>`,
  );
}

/* ---------- Content upgrade: downloadable .bat + free-audit offer ---------- */

const OPTIMIZE_SCRIPT = [
  '@echo off',
  'powercfg -setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c', // "High performance" power plan
  'del /q /f /s "%TEMP%\\*" 2>nul',
  'ipconfig /flushdns',
  'echo Готово. Бесплатный аудит: check.html',
  'pause',
].join('\r\n');

function downloadScript() {
  const file = new Blob([OPTIMIZE_SCRIPT], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'dll-optimize.bat';
  link.click();

  modal(
    `<h2>Скрипт скачан ✓</h2>
    <p>Хотите узнать, что ещё тормозит ваш ПК? Инженер проверит его бесплатно за 10 минут.</p>
    <p><a class=btn href="check.html">Получить бесплатный аудит</a></p>`,
  );
}

renderList();
// Deep link: guides.html#fps opens that article immediately.
if (ARTICLES.some((article) => '#' + article.id === location.hash)) {
  openArticle(location.hash.slice(1));
}
