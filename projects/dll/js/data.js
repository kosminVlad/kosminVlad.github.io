/* Knowledge-base articles. Used by the home page (3 featured) and the guides page (full list).
   Every step has `risky: true` when a mistake could crash Windows - those steps get a "delegate to an engineer" CTA. */

const ARTICLES = [
  {
    id: 'win',
    category: 'Windows Optimization',
    title: 'Чистая Windows 11 за 30 минут',
    summary: 'Автозагрузка, питание и службы: что реально ускоряет систему.',
    intro:
      'Большинство «тормозов» — не слабое железо, а 15–30 лишних фоновых процессов. Проходите шаги по порядку и фиксируйте время загрузки до и после.',
    steps: [
      { text: 'Отключите лишнее в автозагрузке (Диспетчер задач → Автозагрузка)', risky: false },
      {
        text: 'Включите схему питания «Высокая производительность»: powercfg -setactive',
        risky: false,
      },
      { text: 'Отключите анимации в «Параметры быстродействия»', risky: false },
      { text: 'Твик реестра: SystemResponsiveness = 10 в ветке MMCSS', risky: true },
    ],
  },
  {
    id: 'fps',
    category: 'FPS Boost',
    title: '+25% FPS в CS2 без разгона',
    summary: 'Настройки драйвера, ОС и игры, которые дают прирост бесплатно.',
    intro:
      'Прирост FPS даёт не одна «волшебная» галочка, а связка: планировщик GPU, приоритет процесса, чистая видеоконфигурация. Всё ниже проверено на ПК клиентов.',
    steps: [
      { text: 'Включите игровой режим и аппаратное планирование GPU (HAGS)', risky: false },
      { text: 'Добавьте параметр запуска -novid -high в Steam', risky: false },
      { text: 'Андервольтинг GPU в MSI Afterburner (кривая V/F)', risky: true },
      { text: 'Ручные тайминги ОЗУ в BIOS', risky: true },
    ],
  },
  {
    id: 'cool',
    category: 'Cooling & Noise',
    title: 'Тихий и холодный ПК: −10 °C за вечер',
    summary: 'Кривые вентиляторов, воздушный поток и термопаста.',
    intro:
      'Перегрев съедает частоты: при 85 °C видеокарта сбрасывает до 15% производительности. Начните с воздуха, а не с замены железа.',
    steps: [
      { text: 'Продуйте радиаторы и фильтры от пыли', risky: false },
      { text: 'Настройте кривые вентиляторов (Fan Control / BIOS)', risky: false },
      { text: 'Замена термопасты на CPU/GPU', risky: true },
    ],
  },
  {
    id: 'sec',
    category: 'Security',
    title: 'Безопасная защита ПК и удалённой сессии',
    summary: 'Как не отдать контроль над ПК и данные посторонним.',
    intro:
      'Удалённая помощь безопасна, когда вы видите каждое действие и можете оборвать сессию кнопкой. Сначала закройте базовые дыры.',
    steps: [
      { text: 'Включите Защитник Windows и облачную защиту', risky: false },
      { text: 'Включите 2FA на почте, Steam и Battle.net', risky: false },
      { text: 'Подключайтесь только через AnyDesk/RustDesk с подтверждением', risky: false },
      { text: 'Аудит автозапуска и служб на скрытые майнеры', risky: true },
    ],
  },
];
