/* Page skeleton shared by every page: helpers, header, footer, modal window and the order form. */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const NAV_LINKS = [
  ['index', 'Главная'],
  ['services', 'Услуги'],
  ['guides', 'База знаний'],
  ['cases', 'Кейсы'],
  ['check', 'Бесплатный аудит'],
];
const currentPage = location.pathname.split('/').pop().replace('.html', '') || 'index';

function navLink([file, title], markActive) {
  const activeClass = markActive && file === currentPage ? 'on' : '';
  return `<a href="${file}.html" class="${activeClass}">${title}</a>`;
}

// Header: logo, mobile burger button and the main navigation.
document.body.insertAdjacentHTML(
  'afterbegin',
  `<header><div class=hb>
    <a class=logo href="index.html" aria-label="dll"><img src="logo.png" alt="dll" onerror="this.replaceWith('dll')"></a>
    <button class=burger type=button aria-label="Меню" aria-expanded=false aria-controls=nav><span></span></button>
    <nav id=nav>${NAV_LINKS.map((link) => navLink(link, true)).join('')}</nav>
  </div></header>`,
);

// Footer, the floating "engineers online" pill and the (initially empty) modal window.
document.body.insertAdjacentHTML(
  'beforeend',
  `<footer>${NAV_LINKS.map((link) => navLink(link, false)).join('')}
    <p>© dll — удалённая оптимизация ПК. Сессия только под вашим контролем.</p></footer>
  <a class=fl href="check.html"><i class=dot></i>2 инженера онлайн · ответ ~4 мин</a>
  <div class=modal id=m><div id=mb></div></div>`,
);

/* ---------- Modal window ---------- */

function modal(contentHtml) {
  $('#mb').innerHTML = contentHtml + '<p><button class="btn g" onclick="closeModal()">Закрыть</button></p>';
  $('#m').classList.add('open');
}

function closeModal() {
  $('#m').classList.remove('open');
}

$('#m').onclick = (event) => {
  if (event.target.id === 'm') closeModal(); // click on the dark backdrop
};
document.addEventListener('keydown', (event) => event.key === 'Escape' && closeModal());

/* ---------- Order form ---------- */

// Opens the order modal. `extra` is a free-text note (selected add-ons, build name, article title).
function order(plan, extra) {
  modal(
    `<h2>Заказ: ${plan}</h2><p class=tag>${extra || 'Без доп. опций'}</p>` +
      '<input id=on placeholder="Имя" autocomplete=name>' +
      '<input id=oc placeholder="Telegram или телефон">' +
      `<button class=btn onclick="sendOrder('${plan}','${extra || ''}')">Отправить заявку</button>`,
  );
}

// Validates the form and stores the request in localStorage (there is no server in this project).
function sendOrder(plan, extra) {
  const name = $('#on').value.trim();
  const contact = $('#oc').value.trim();
  if (!name || !contact) {
    return alert('Укажите имя и контакт, чтобы инженер мог связаться с вами.');
  }

  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  orders.push({ plan, extra, name, contact, time: Date.now() });
  localStorage.setItem('orders', JSON.stringify(orders));

  modal(
    `<h2>Заявка принята ✓</h2>
    <p>${name}, инженер dll свяжется с вами в течение 4 минут. Подключение — через AnyDesk/RustDesk, вы видите каждое действие на экране.</p>
    <p><a href="check.html">Пока ждёте — пройдите самодиагностику →</a></p>`,
  );
}
