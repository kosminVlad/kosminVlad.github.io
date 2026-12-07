/* Services page: three tiers + add-on configurator with a live total + order modal. */

const TIERS = [
  {
    id: 'basic',
    name: 'Basic Start',
    price: 1990,
    time: '45 минут',
    gain: '+10–15% FPS, загрузка быстрее на 40%',
    guarantee: 'Возврат 14 дней',
  },
  {
    id: 'pro',
    name: 'Esports PRO',
    price: 3990,
    time: '90 минут',
    gain: '+25% FPS, −10 °C, −20 мс отклика',
    guarantee: 'Возврат 30 дней',
  },
  {
    id: 'max',
    name: 'Maximum Custom',
    price: 7990,
    time: '180 минут',
    gain: '+35% FPS, −15 °C, стабильность 24 ч теста',
    guarantee: 'Возврат 60 дней',
  },
];

const ADDONS = [
  { name: 'OBS и стрим-настройка', price: 1000 },
  { name: 'Оптимизация сети и пинга', price: 800 },
  { name: 'Тюнинг BIOS', price: 1500 },
];

// Preselect the tier from the URL (services.html#pro), otherwise the first one.
let selectedTier = Math.max(
  0,
  TIERS.findIndex((tier) => '#' + tier.id === location.hash),
);

const formatRub = (amount) => amount.toLocaleString('ru') + ' ₽';
const checkedAddons = () => $$('.ex:checked');

function totalPrice() {
  const addonsTotal = checkedAddons().reduce((sum, input) => sum + Number(input.value), 0);
  return TIERS[selectedTier].price + addonsTotal;
}

/* ---------- Tier cards ---------- */

$('#tiers').innerHTML = TIERS.map(
  (tier, i) =>
    `<div class="card" id="${tier.id}">
      <h3>${tier.name}</h3>
      <div class=price>${formatRub(tier.price)}</div>
      <p>⏱ ${tier.time}</p><p>📈 ${tier.gain}</p><p>🛡 ${tier.guarantee}</p>
      <button class="btn g" onclick="selectTier(${i})">Выбрать</button>
    </div>`,
).join('');

function selectTier(index) {
  selectedTier = index;
  refresh();
}

/* ---------- Add-on configurator ---------- */

$('#cfg').innerHTML =
  ADDONS.map(
    (addon) =>
      `<label><input class=ex type=checkbox value=${addon.price} data-n="${addon.name}" onchange=refresh()>
        ${addon.name} (+${addon.price} ₽)</label>`,
  ).join('') +
  `<p>Итого: <span class="price tot"></span></p>
  <button class=btn onclick="orderSelected()">Заказать с этими опциями</button>`;

// Re-draws the "selected" state of the tier buttons and the total price.
function refresh() {
  $$('#tiers .btn').forEach((button, i) => {
    const isSelected = i === selectedTier;
    button.className = 'btn ' + (isSelected ? 'on' : 'g');
    button.textContent = isSelected ? 'Выбрано ✓' : 'Выбрать';
  });
  $('.tot').textContent = formatRub(totalPrice());
}

// Opens the order modal pre-filled with the chosen tier and add-ons.
function orderSelected() {
  const addonNames = checkedAddons().map((input) => input.dataset.n);
  order(`${TIERS[selectedTier].name} — ${totalPrice()} ₽`, addonNames.join(', '));
}

refresh();
