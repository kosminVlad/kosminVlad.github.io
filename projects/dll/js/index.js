/* Home page: featured articles + the 4-step "how much faster can your PC get" quiz. */

// Three featured articles from the knowledge base.
$('#arts').innerHTML = ARTICLES.slice(0, 3)
  .map(
    (article) =>
      `<a class="card" href="guides.html#${article.id}">
        <p class=tag>${article.category}</p><h3>${article.title}</h3><p>${article.summary}</p>
      </a>`,
  )
  .join('');

/* ---------- Quiz ---------- */

// Each option is [label, score]. The score adds up to the "optimization potential".
const QUESTIONS = [
  {
    title: 'Какое у вас железо?',
    options: [
      ['Старый или офисный ПК', 30],
      ['Средний игровой', 20],
      ['Мощный (RTX 30/40, Ryzen 5000+)', 10],
    ],
  },
  {
    title: 'Основные задачи?',
    options: [
      ['Офис и браузер', 5],
      ['Игры', 15],
      ['Стрим и монтаж', 20],
    ],
  },
  {
    title: 'Что беспокоит?',
    options: [
      ['Фризы и низкий FPS', 25],
      ['Перегрев и шум', 20],
      ['Всё ок, хочу максимум', 10],
    ],
  },
];

// The answer to question 2 ("main tasks") decides which package is recommended: [name, id on services.html].
const RECOMMENDED_PACKAGES = [
  ['Basic Start', 'basic'],
  ['Esports PRO', 'pro'],
  ['Maximum Custom', 'max'],
];

let step = 0; // 0..2 = questions, 3 = result
let totalScore = 0;
let tasksAnswerIndex = 0;

// Four-segment progress bar; segments up to the current step are filled.
function progressBar() {
  const segments = [0, 1, 2, 3].map((i) => `<i class="${i <= step ? 'f' : ''}"></i>`);
  return `<div class=seg>${segments.join('')}</div>`;
}

function answer(score, optionIndex) {
  totalScore += score;
  if (step === 1) tasksAnswerIndex = optionIndex;
  step++;
  renderQuiz();
}

function restartQuiz() {
  step = totalScore = tasksAnswerIndex = 0;
  renderQuiz();
}

function renderQuiz() {
  const box = $('#qz');

  if (step < QUESTIONS.length) {
    const question = QUESTIONS[step];
    const options = question.options.map(
      ([label, score], i) =>
        `<button class=opt onclick="answer(${score},${i})"><kbd>${'ABC'[i]}</kbd>${label}</button>`,
    );
    box.innerHTML =
      progressBar() + `<p class=tag>Шаг ${step + 1} из 4</p><h3>${question.title}</h3>` + options.join('');
    return;
  }

  const potential = Math.round(totalScore * 0.6); // shown as "+N%"
  const [packageName, packageId] = RECOMMENDED_PACKAGES[tasksAnswerIndex];
  box.innerHTML =
    progressBar() +
    `<p class=tag>Шаг 4 из 4 — результат</p>
    <div class=big>+${potential}%</div>
    <p>Потенциал прироста производительности вашего ПК. Рекомендуем пакет <b>${packageName}</b>.</p>
    <p><a class="btn" href="services.html#${packageId}">Смотреть пакет</a>
    <button class="btn g" onclick="restartQuiz()">Пройти заново</button></p>`;
}

renderQuiz();
