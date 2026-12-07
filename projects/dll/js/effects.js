/* "Living interface" effects shared by all pages:
   card spotlight, scroll progress bar, custom cursor with particle trail and the mobile menu.
   All visual rules live in style.css; this file only feeds it numbers through CSS variables and classes. */

/* ---------- Card spotlight: a soft glow that follows the pointer over a card ---------- */
document.addEventListener('pointermove', (event) => {
  const card = event.target.closest && event.target.closest('.card');
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--mx', event.clientX - box.left + 'px');
  card.style.setProperty('--my', event.clientY - box.top + 'px');
});

/* ---------- Scroll progress bar (top of the page) + "page is at the top" flag ---------- */
(function initScrollProgress() {
  const root = document.documentElement;
  const bar = document.createElement('div');
  bar.id = 'sp';
  document.body.appendChild(bar);

  function update() {
    root.classList.toggle('top', scrollY < 240); // on mobile the floating pill is hidden at the top
    const scrollable = root.scrollHeight - innerHeight;
    root.style.setProperty('--sp', scrollable > 0 ? Math.min(1, scrollY / scrollable) : 0);
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* ---------- Custom cursor: ring (lags behind), dot (exact) and a particle trail ---------- */
(function initCustomCursor() {
  const isDesktopMouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!isDesktopMouse || prefersReducedMotion) return; // touch devices keep the native behaviour

  const root = document.documentElement;
  const ring = document.createElement('div');
  const dot = document.createElement('div');
  ring.id = 'cur';
  dot.id = 'cdot';
  document.body.append(ring, dot);
  root.classList.add('cur'); // hides the native cursor via CSS

  // Transparent canvas on top of the page for the particle trail.
  const trail = document.createElement('canvas');
  trail.id = 'trail';
  document.body.appendChild(trail);
  const ctx = trail.getContext('2d');
  const pixelRatio = Math.min(devicePixelRatio, 2);
  function resizeTrail() {
    trail.width = innerWidth * pixelRatio;
    trail.height = innerHeight * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }
  resizeTrail();
  addEventListener('resize', resizeTrail);

  const pointer = { x: -100, y: -100 }; // real mouse position
  const ringPos = { x: -100, y: -100 }; // smoothed position of the ring
  let particles = [];

  addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    root.classList.remove('out');
    const overInteractive = event.target.closest && event.target.closest('a,button,.opt,label,.card,select');
    const overTextField = event.target.closest && event.target.closest('input');
    ring.classList.toggle('h', !!overInteractive);
    dot.classList.toggle('h', !!overInteractive);
    ring.classList.toggle('t', !!overTextField);
  });
  addEventListener('pointerdown', () => ring.classList.add('p'));
  addEventListener('pointerup', () => ring.classList.remove('p'));
  document.addEventListener('mouseleave', () => root.classList.add('out'));

  function spawnParticle() {
    particles.push({
      x: ringPos.x,
      y: ringPos.y,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      life: 1,
      radius: 1 + Math.random() * 1.8,
      white: Math.random() < 0.4, // 40% white sparks, 60% violet
    });
  }

  function drawParticles() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.035;
      if (p.life > 0) {
        const alpha = p.life * 0.6;
        ctx.fillStyle = p.white ? `rgba(255,255,255,${alpha})` : `rgba(150,120,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    particles = particles.filter((p) => p.life > 0);
  }

  (function frame() {
    requestAnimationFrame(frame);
    ringPos.x += (pointer.x - ringPos.x) * 0.2; // easing = the "physics"
    ringPos.y += (pointer.y - ringPos.y) * 0.2;
    ring.style.setProperty('--cx', ringPos.x + 'px');
    ring.style.setProperty('--cy', ringPos.y + 'px');
    dot.style.setProperty('--cx', pointer.x + 'px');
    dot.style.setProperty('--cy', pointer.y + 'px');

    const distance = Math.hypot(pointer.x - ringPos.x, pointer.y - ringPos.y);
    if (distance > 2 && particles.length < 70) spawnParticle();
    drawParticles();
  })();
})();

/* ---------- Mobile menu (burger button) ---------- */
(function initMobileMenu() {
  const header = document.querySelector('header');
  const button = header.querySelector('.burger');

  function setOpen(isOpen) {
    header.classList.toggle('open', isOpen);
    button.setAttribute('aria-expanded', isOpen);
  }
  button.addEventListener('click', () => setOpen(!header.classList.contains('open')));
  document.addEventListener('keydown', (event) => event.key === 'Escape' && setOpen(false));
  matchMedia('(min-width:761px)').addEventListener('change', (query) => query.matches && setOpen(false));
})();
