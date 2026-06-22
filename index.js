// ============================================================
// YEAR
// ============================================================
document.getElementById('year').textContent = new Date().getFullYear();

// ============================================================
// NAVBAR: scrolled state + mobile menu + active link
// ============================================================
const navbar = document.getElementById('navbar');
const burger = document.getElementById('burger');
const navLinks = document.getElementById('nav-links');
const links = document.querySelectorAll('.nav-link');

function onScrollNav(){
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}
onScrollNav();
window.addEventListener('scroll', onScrollNav, { passive:true });

burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

links.forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

const sections = document.querySelectorAll('section[id]');
function onScrollSpy(){
  let current = sections[0]?.id;
  const offset = 140;
  sections.forEach(sec => {
    if (window.scrollY + offset >= sec.offsetTop) current = sec.id;
  });
  links.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}
window.addEventListener('scroll', onScrollSpy, { passive:true });
onScrollSpy();

// ============================================================
// TYPED ROLE EFFECT
// ============================================================
const roles = [
  'IoT Engineer',
  'Research & Development',
  'Embedded Systems Designer',
  'Smart Device Builder'
];
const typedEl = document.getElementById('typed-role');
let roleIndex = 0, charIndex = 0, deleting = false;

function typeLoop(){
  const current = roles[roleIndex];
  if (!deleting){
    charIndex++;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === current.length){
      deleting = true;
      setTimeout(typeLoop, 1400);
      return;
    }
  } else {
    charIndex--;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === 0){
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeLoop, deleting ? 35 : 65);
}
typeLoop();

// ============================================================
// SCROLL REVEAL (IntersectionObserver)
// ============================================================
const revealEls = document.querySelectorAll('[data-reveal]');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting){
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => revealObserver.observe(el));

// ============================================================
// COUNT-UP STATS
// ============================================================
const statEls = document.querySelectorAll('.stat-num');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting){
      animateCount(entry.target);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });
statEls.forEach(el => statObserver.observe(el));

function animateCount(el){
  const target = parseFloat(el.getAttribute('data-count'));
  const isFloat = target % 1 !== 0;
  const duration = 1200;
  const start = performance.now();

  function frame(now){
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = isFloat ? value.toFixed(2) : Math.round(value);
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = isFloat ? target.toFixed(2) : target;
  }
  requestAnimationFrame(frame);
}

// ============================================================
// TRACE TIMELINE: light up nodes + draw line on scroll
// ============================================================
const traceItems = document.querySelectorAll('.trace-item');
const traceLine = document.getElementById('trace-svg');
const litLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
litLine.setAttribute('x1','2'); litLine.setAttribute('y1','0');
litLine.setAttribute('x2','2'); litLine.setAttribute('y2','0');
litLine.setAttribute('class','lit');
traceLine.appendChild(litLine);

const itemObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting){
      entry.target.classList.add('lit');
    }
  });
}, { threshold: 0.5 });
traceItems.forEach(item => itemObserver.observe(item));

function updateTraceLine(){
  const wrap = document.getElementById('trace-timeline');
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  const vh = window.innerHeight;
  const total = rect.height;

  // how much of the timeline has scrolled past the viewport's reference point
  const visibleStart = vh * 0.75;
  let progressPx = visibleStart - rect.top;
  progressPx = Math.max(0, Math.min(progressPx, total));

  const ratio = total > 0 ? progressPx / total : 0;
  const viewBoxHeight = 1000;
  litLine.setAttribute('y2', (viewBoxHeight * ratio).toFixed(1));
}
window.addEventListener('scroll', updateTraceLine, { passive:true });
window.addEventListener('resize', updateTraceLine);
updateTraceLine();

// ============================================================
// BACK TO TOP
// ============================================================
const backToTop = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 480);
}, { passive:true });
backToTop.addEventListener('click', () => {
  window.scrollTo({ top:0, behavior:'smooth' });
});

// ============================================================
// CONTACT FORM (front-end only demo)
// ============================================================
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  formStatus.textContent = '> Mengirim...';
  setTimeout(() => {
    formStatus.textContent = '> Pesan terkirim. Terima kasih, akan segera saya balas!';
    form.reset();
  }, 900);
});

// ============================================================
// CIRCUIT BACKGROUND CANVAS
// Draws faint animated PCB-style traces with traveling pulses.
// ============================================================
(function circuitBackground(){
  const canvas = document.getElementById('circuit-bg');
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  let nodes = [];
  let pulses = [];

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildGrid();
  }

  function buildGrid(){
    nodes = [];
    const cell = Math.max(120, Math.min(180, w / 9));
    const cols = Math.ceil(w / cell) + 1;
    const rows = Math.ceil(h / cell) + 1;
    for (let r = 0; r <= rows; r++){
      for (let c = 0; c <= cols; c++){
        nodes.push({
          x: c * cell + (Math.random() * cell * 0.3 - cell * 0.15),
          y: r * cell + (Math.random() * cell * 0.3 - cell * 0.15),
        });
      }
    }
    // build simple connections: each node to right & down neighbor (grid-ish), randomly dropped
    pulses = [];
    const segCount = Math.min(26, Math.floor(nodes.length / 6));
    for (let i = 0; i < segCount; i++){
      const a = nodes[Math.floor(Math.random() * nodes.length)];
      const b = nodes[Math.floor(Math.random() * nodes.length)];
      if (!a || !b) continue;
      pulses.push({
        x1: a.x, y1: a.y,
        x2: b.x, y2: b.y,
        t: Math.random(),
        speed: 0.0025 + Math.random() * 0.004,
        bend: Math.random() > 0.5
      });
    }
  }

  function draw(){
    ctx.clearRect(0, 0, w, h);

    // faint static lines
    ctx.strokeStyle = 'rgba(41,247,174,0.05)';
    ctx.lineWidth = 1;
    pulses.forEach(p => {
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1);
      const mx = p.bend ? p.x2 : p.x1;
      const my = p.bend ? p.y1 : p.y2;
      ctx.lineTo(mx, my);
      ctx.lineTo(p.x2, p.y2);
      ctx.stroke();
    });

    // traveling pulses
    pulses.forEach(p => {
      const mx = p.bend ? p.x2 : p.x1;
      const my = p.bend ? p.y1 : p.y2;
      let px, py;
      const t = p.t;
      if (t < 0.5){
        const tt = t * 2;
        px = p.x1 + (mx - p.x1) * tt;
        py = p.y1 + (my - p.y1) * tt;
      } else {
        const tt = (t - 0.5) * 2;
        px = mx + (p.x2 - mx) * tt;
        py = my + (p.y2 - my) * tt;
      }
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(41,247,174,0.85)';
      ctx.shadowColor = 'rgba(41,247,174,0.9)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;

      p.t += p.speed;
      if (p.t > 1) p.t = 0;
    });

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
})();