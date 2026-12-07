/* Case studies: filter by workload + before/after metric bars + "order this preset" CTA. */

// Metric = [label, before, after, scale maximum for the bar, unit suffix].
const CASES = [
  {
    game: 'CS2',
    hardware: 'Ryzen 5 5600 / RTX 3060 / 16 ГБ',
    issue: 'Просадки до 60 FPS в перестрелках, нагрев GPU.',
    done: ['Чистка Windows и автозагрузки', 'Андервольтинг GPU', 'Профиль питания и HAGS'],
    metrics: [
      ['Средний FPS', 148, 232, 250, ''],
      ['0.1% Low FPS', 62, 141, 250, ''],
      ['Температура GPU', 83, 67, 100, ' °C'],
      ['Input lag', 38, 21, 60, ' мс'],
    ],
  },
  {
    game: 'Cyberpunk 2077',
    hardware: 'i7-10700F / RTX 3070 / 16 ГБ',
    issue: 'Фризы в городе, шум кулеров.',
    done: ['Двухканальные тайминги ОЗУ', 'Кривые вентиляторов', 'Настройки DLSS и драйвера'],
    metrics: [
      ['Средний FPS', 54, 78, 100, ''],
      ['0.1% Low FPS', 31, 58, 100, ''],
      ['Температура GPU', 84, 71, 100, ' °C'],
      ['Input lag', 62, 44, 80, ' мс'],
    ],
  },
  {
    game: 'Workstations',
    hardware: 'Ryzen 9 5900X / RTX 4070 / 64 ГБ',
    issue: 'Лаги таймлайна в Premiere Pro, троттлинг CPU.',
    done: ['Настройка PBO и охлаждения', 'Кэш на NVMe', 'Службы Windows'],
    metrics: [
      ['FPS превью', 41, 60, 60, ''],
      ['0.1% Low FPS', 18, 45, 60, ''],
      ['Температура CPU', 91, 76, 100, ' °C'],
      ['Input lag', 45, 29, 60, ' мс'],
    ],
  },
];

const ALL = 'Все';
const filters = [ALL, ...CASES.map((item) => item.game)];
let selectedFilter = ALL;

function setFilter(filter) {
  selectedFilter = filter;
  render();
}

// One metric: text line + grey "before" bar + coloured "after" bar.
function metricHtml([label, before, after, max, unit]) {
  return `<p>${label}: ${before}${unit} → <b>${after}${unit}</b></p>
    <progress class="bar a" max="${max}" value="${before}"></progress>
    <progress class="bar" max="${max}" value="${after}"></progress>`;
}

function caseHtml(item) {
  return (
    `<div class=card><h3>${item.game}</h3><p class=tag>${item.hardware}</p><p>${item.issue}</p>
    <ul>${item.done.map((work) => `<li>${work}</li>`).join('')}</ul>` +
    item.metrics.map(metricHtml).join('') +
    `<p class=tag>Серая — до, бирюзовая — после.</p>
    <button class=btn onclick="order('Пресет ${item.game}','${item.hardware}')">Похожая сборка? Закажите этот пресет в 1 клик</button></div>`
  );
}

function render() {
  $('#ch').innerHTML = filters
    .map(
      (filter) =>
        `<button class="btn ${filter === selectedFilter ? 'on' : 'g'}" onclick="setFilter('${filter}')">${filter}</button>`,
    )
    .join('');
  $('#cs').innerHTML = CASES.filter((item) => selectedFilter === ALL || item.game === selectedFilter)
    .map(caseHtml)
    .join('');
}

render();
