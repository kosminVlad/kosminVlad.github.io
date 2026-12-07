/* Free audit page: 7-question self-check with a "PC Health Score" + the booking countdown timer. */

const CHECK_QUESTIONS = [
  'Загрузка Windows дольше 60 секунд',
  'Фризы или падения FPS в играх',
  'CPU или GPU горячее 80 °C',
  'Шум кулеров на простое',
  'Больше 10 программ в автозагрузке',
  'Драйверы GPU не обновлялись полгода',
  'Свободно меньше 15% на системном диске',
];

// answers[i] is 1 ("yes, this is a problem") or 0 ("no").
const answers = [];

function answerQuestion(value) {
  answers.push(value);
  renderQuestion();
}

function restartCheck() {
  answers.length = 0;
  $('#res').hidden = true;
  renderQuestion();
}

function renderQuestion() {
  const index = answers.length;
  $('#q').innerHTML =
    index < CHECK_QUESTIONS.length
      ? `<p class=tag>Вопрос ${index + 1} из ${CHECK_QUESTIONS.length}</p>
        <h3>${CHECK_QUESTIONS[index]}?</h3>
        <button class=btn onclick="answerQuestion(1)">Да</button>
        <button class="btn g" onclick="answerQuestion(0)">Нет</button>`
      : '';
  if (index === CHECK_QUESTIONS.length) showResult();
}

// Score: 10 minus 1.3 per problem, never below 1. Recommendations depend on which answers were "yes".
function showResult() {
  const problems = answers.reduce((sum, value) => sum + value, 0);
  const score = Math.max(1, Math.round(10 - problems * 1.3));
  const verdict =
    score >= 8
      ? 'Система в хорошей форме — можно выжать ещё +10%.'
      : score >= 5
        ? 'Есть заметные потери производительности.'
        : 'ПК сильно недогружен — нужна комплексная настройка.';
  const recommendedTier = score >= 8 ? 'basic' : score >= 5 ? 'pro' : 'max';

  const hints = [];
  if (answers[2] || answers[3]) hints.push('<li>Охлаждение: <a href="guides.html#cool">гайд</a></li>');
  if (answers[1] || answers[4] || answers[0]) {
    hints.push('<li>FPS и Windows: <a href="guides.html#fps">гайд</a></li>');
  }
  if (answers[5] || answers[6]) hints.push('<li>Драйверы и диск: <a href="guides.html#win">гайд</a></li>');

  const result = $('#res');
  result.hidden = false;
  result.innerHTML = `<div class=big>${score}/10</div>
    <p>PC Health Score. ${verdict}</p>
    <ul>${hints.join('')}</ul>
    <a class=btn href="services.html#${recommendedTier}">Рекомендованный пакет</a>
    <button class="btn g" onclick="restartCheck()">Пройти заново</button>`;
}

renderQuestion();

/* ---------- Countdown for the free-diagnostic offer ---------- */

// The deadline lives in sessionStorage (key "dl"): 15 minutes from the first visit, then it restarts.
const OFFER_MINUTES = 15;
let deadline = Number(sessionStorage.dl);

function tickTimer() {
  if (!deadline || deadline < Date.now()) {
    deadline = Date.now() + OFFER_MINUTES * 60 * 1000;
    sessionStorage.dl = deadline;
  }
  const secondsLeft = Math.max(0, Math.round((deadline - Date.now()) / 1000));
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  $('#cd').textContent = `${minutes}:${seconds}`;
}

tickTimer();
setInterval(tickTimer, 1000);
