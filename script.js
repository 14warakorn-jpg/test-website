/* ==========================================================
   0. Loading screen
      - locks scroll immediately
      - populates its own mini bubble/fish field
      - animates a progress ring, then splits open (wave clip-path)
        to reveal the site
========================================================== */
(function initLoader(){
  const loader = document.getElementById('loader');
  if (!loader) return;

  document.documentElement.style.overflow = 'hidden';

  const loaderBubbles = document.getElementById('loaderBubbles');
  const loaderFish = document.getElementById('loaderFish');
  const ringFill = document.getElementById('loaderRingFill');
  const percentLabel = document.getElementById('loaderPercent');
  const CIRC = 263.9;

  /* small bubble field, local to the loader */
  for (let i = 0; i < 16; i++){
    const el = document.createElement('div');
    el.className = 'bubble';
    const size = 3 + Math.random() * 8;
    el.style.setProperty('--bsize', size + 'px');
    el.style.setProperty('--bx', Math.random() * 100 + 'vw');
    el.style.setProperty('--bdur', (3 + Math.random() * 4) + 's');
    el.style.setProperty('--bdelay', (-Math.random() * 6) + 's');
    el.style.setProperty('--bdrift', (Math.random() * 30 - 15) + 'px');
    loaderBubbles.appendChild(el);
  }

  /* a couple of fish darting past while the ring fills */
  for (let i = 0; i < 4; i++){
    const el = document.createElement('div');
    const reverse = Math.random() > 0.5;
    el.className = 'fish' + (reverse ? ' reverse' : '');
    el.innerHTML = fishMarkup();
    el.style.setProperty('--fsize', (26 + Math.random() * 20) + 'px');
    el.style.setProperty('--fy', (15 + Math.random() * 60) + 'vh');
    el.style.setProperty('--fdur', (5 + Math.random() * 4) + 's');
    el.style.setProperty('--fdelay', (-Math.random() * 5) + 's');
    loaderFish.appendChild(el);
  }

  /* animate 0 -> 100%, tied loosely to real page load plus a
     minimum duration so the scene has time to be seen */
  let progress = 0;
  let pageLoaded = false;
  window.addEventListener('load', () => { pageLoaded = true; });

  const start = performance.now();
  const MIN_MS = 2600;

  function tick(now){
    const elapsed = now - start;
    const timeShare = Math.min(elapsed / MIN_MS, 1);
    const target = pageLoaded ? 100 : Math.min(92, timeShare * 92);
    progress += (target - progress) * 0.12;
    if (target === 100 && progress > 98) progress = 100;

    const shown = Math.round(progress);
    if (ringFill) ringFill.style.strokeDashoffset = CIRC * (1 - progress / 100);
    if (percentLabel) percentLabel.textContent = shown + '%';

    if (progress >= 99.5 && elapsed >= MIN_MS){
      finishLoader();
      return;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function finishLoader(){
    if (ringFill) ringFill.style.strokeDashoffset = 0;
    if (percentLabel) percentLabel.textContent = '100%';
    loader.classList.add('is-exit');
    document.documentElement.style.overflow = '';
    window.setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 1250);
  }
})();

/* ==========================================================
   Reusable markup builders
========================================================== */
function jellyMarkup(){
  return `
    <div class="jelly__bell"></div>
    <div class="jelly__tentacles">
      <span style="--td:0s"></span>
      <span style="--td:.2s"></span>
      <span style="--td:.4s"></span>
      <span style="--td:.6s"></span>
    </div>`;
}

function jellyMiniMarkup(){
  return `
    <div class="jelly-mini">
      <div class="jelly-mini__bell"></div>
      <div class="jelly-mini__tentacles">
        <span style="--td:0s"></span>
        <span style="--td:.2s"></span>
        <span style="--td:.4s"></span>
      </div>
    </div>`;
}

function fishMarkup(){
  return `
    <svg viewBox="0 0 60 30">
      <path class="fish__tail" d="M6,15 L-8,4 L-8,26 Z" transform="translate(8,0)"/>
      <ellipse class="fish__body" cx="34" cy="15" rx="22" ry="10"/>
      <circle cx="50" cy="12" r="1.6" fill="#06121c"/>
    </svg>`;
}

/* ==========================================================
   1. Ambient jellyfish field (rising + swaying)
========================================================== */
const jellyField = document.getElementById('jellyField');
const JELLY_COUNT = window.innerWidth < 700 ? 4 : 8;
const jellies = [];

for (let i = 0; i < JELLY_COUNT; i++){
  const el = document.createElement('div');
  el.className = 'jelly';
  el.innerHTML = jellyMarkup();

  const size = 40 + Math.random() * 46;
  el.style.setProperty('--jsize', size + 'px');
  el.style.setProperty('--jx', Math.random() * 92 + 'vw');
  el.style.setProperty('--jdur', (14 + Math.random() * 12) + 's');
  el.style.setProperty('--jsway', (4 + Math.random() * 3) + 's');
  el.style.setProperty('--jdelay', (-Math.random() * 20) + 's');

  jellyField.appendChild(el);
  jellies.push(el);
}

/* fill decorative mini slots (about + work cards) */
document.querySelectorAll('[data-jelly-mini]').forEach(slot => {
  slot.innerHTML = jellyMiniMarkup();
});

/* ==========================================================
   2. Ambient fish field (swimming across, two lanes)
========================================================== */
const fishField = document.getElementById('fishField');
const FISH_COUNT = window.innerWidth < 700 ? 4 : 7;

for (let i = 0; i < FISH_COUNT; i++){
  const el = document.createElement('div');
  const reverse = Math.random() > 0.5;
  el.className = 'fish' + (reverse ? ' reverse' : '');
  el.innerHTML = fishMarkup();

  const size = 28 + Math.random() * 26;
  el.style.setProperty('--fsize', size + 'px');
  el.style.setProperty('--fy', Math.random() * 90 + 'vh');
  el.style.setProperty('--fdur', (16 + Math.random() * 14) + 's');
  el.style.setProperty('--fdelay', (-Math.random() * 20) + 's');

  fishField.appendChild(el);
}

/* ==========================================================
   3. Rising bubbles
========================================================== */
const bubbleField = document.getElementById('bubbleField');
const BUBBLE_COUNT = window.innerWidth < 700 ? 12 : 22;

for (let i = 0; i < BUBBLE_COUNT; i++){
  const el = document.createElement('div');
  el.className = 'bubble';

  const size = 4 + Math.random() * 10;
  el.style.setProperty('--bsize', size + 'px');
  el.style.setProperty('--bx', Math.random() * 100 + 'vw');
  el.style.setProperty('--bdur', (7 + Math.random() * 8) + 's');
  el.style.setProperty('--bdelay', (-Math.random() * 15) + 's');
  el.style.setProperty('--bdrift', (Math.random() * 40 - 20) + 'px');

  bubbleField.appendChild(el);
}

/* ==========================================================
   4. Mouse-reactive animation
      - hero photo tilts gently toward the cursor
      - nearby jellyfish "pulse" (glow + spread tentacles) when the
        cursor points near them
========================================================== */
const heroPhoto = document.getElementById('heroPhoto');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let rafPending = false;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;

  if (!rafPending){
    rafPending = true;
    requestAnimationFrame(updateScene);
  }
});

function updateScene(){
  rafPending = false;

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const dx = (mouseX - cx) / cx;   // -1 .. 1
  const dy = (mouseY - cy) / cy;   // -1 .. 1

  if (heroPhoto){
    const tiltY = dx * 8;
    const tiltX = -dy * 6;
    heroPhoto.style.transform = `rotateY(${tiltY}deg) rotateX(${tiltX}deg)`;
  }

  jellies.forEach(el => {
    const rect = el.getBoundingClientRect();
    const jx = rect.left + rect.width / 2;
    const jy = rect.top + rect.height / 2;
    const dist = Math.hypot(mouseX - jx, mouseY - jy);
    el.classList.toggle('is-near', dist < 140);
  });
}

/* ==========================================================
   5. Scroll reveal for section content
========================================================== */
const revealTargets = document.querySelectorAll(
  '.about__text, .about__jelly, .section-title, .work-card, .contact__jelly, .contact__desc, .social-row, .contact__email'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting){
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealTargets.forEach(el => io.observe(el));