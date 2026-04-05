gsap.registerPlugin(ScrollTrigger);

window.addEventListener('scroll', () => {
  document.getElementById('scroll-progress').style.width =
    Math.min(window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100, 100) + '%';
}, { passive: true });

window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

(function() {
  const c = document.getElementById('starfield-canvas'), ctx = c.getContext('2d');
  let S = [];
  const resize = () => { c.width = innerWidth; c.height = innerHeight; };
  const make = () => {
    S = [];
    for(let i = 0; i < 800; i++) S.push({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      r: Math.random() * 1.3 + .2,
      o: Math.random(),
      s: (Math.random() * .007 + .001) * (Math.random() > .5 ? 1 : -1),
      col: Math.random() > .88 ? '#eec13c' : '#e0e1f5'
    });
  };
  const draw = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    for(const s of S) {
      s.o += s.s;
      if(s.o > 1) { s.o = 1; s.s *= -1; }
      if(s.o < .05) { s.o = .05; s.s *= -1; }
      ctx.globalAlpha = s.o;
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  };
  window.addEventListener('resize', () => { resize(); make(); }, { passive: true });
  resize(); make(); draw();
})();

let chBusy = false;
function showChapter(t) {
  if(chBusy) return;
  chBusy = true;
  const ov = document.getElementById('chapter-overlay');
  const tx = document.getElementById('chapter-txt');
  const lt = document.getElementById('cline-t');
  const lb = document.getElementById('cline-b');
  tx.textContent = t;
  gsap.set([lt, lb], { width: 0 });
  gsap.timeline({ onComplete: () => chBusy = false })
    .to(ov, { opacity: 1, pointerEvents: 'auto', duration: .35 })
    .to([lt, lb], { width: 130, duration: .4 }, '-=.1')
    .to(ov, { opacity: 0, pointerEvents: 'none', duration: .4, delay: 1.1 });
}
[['#solar', '// CHAPTER 01 — LEAVING EARTH'],
 ['#bhole', '// CHAPTER 02 — THE SINGULARITY'],
 ['#tl-section', '// CHAPTER 03 — ARCHIVE OF TIME'],
].forEach(([el, txt]) => ScrollTrigger.create({ trigger: el, start: 'top 12%', onEnter: () => showChapter(txt) }));

gsap.to('#hero-earth', { y: '-16%', scale: .32, opacity: 0, scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1.2 } });
gsap.to('#hero-cnt', { y: '-7%', opacity: 0, scrollTrigger: { trigger: '#hero', start: 'top top', end: '65% top', scrub: 1 } });

(function() {
  const wrap = document.getElementById('solar-canvas');
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.setSize(innerWidth, innerHeight);
  R.setClearColor(0, 0);
  wrap.appendChild(R.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 2000);
  cam.position.set(0, 1.5, 5);

  scene.add(new THREE.AmbientLight(0xffffff, .25));
  const sunL = new THREE.PointLight(0xfff5cc, 4, 600);
  sunL.position.set(-50, 10, 0);
  scene.add(sunL);
  const fillL = new THREE.PointLight(0xE8622A, .7, 250);
  fillL.position.set(15, -6, 8);
  scene.add(fillL);

  const bg = new THREE.BufferGeometry();
  const bp = new Float32Array(5000 * 3);
  for(let i = 0; i < 5000; i++) {
    bp[i * 3] = (Math.random() - .5) * 800;
    bp[i * 3 + 1] = (Math.random() - .5) * 800;
    bp[i * 3 + 2] = (Math.random() - .5) * 800;
  }
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  scene.add(new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xffffff, size: .2, transparent: true, opacity: .6 })));

  const defs = [
    { r: .13, c: 0x9E9E9E }, { r: .28, c: 0xE8D5A3 }, { r: .30, c: 0x2D6A9F },
    { r: .20, c: 0xC1440E }, { r: .85, c: 0xC88B3A }, { r: .72, c: 0xC5A028, ring: 1 },
    { r: .45, c: 0x7DE8E8 }, { r: .42, c: 0x3B5EFF }
  ];
  const planets = defs.map((d, i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(d.r, 40, 40),
      new THREE.MeshStandardMaterial({ color: d.c, roughness: .65, metalness: .15 })
    );
    m.position.set(0, 0, -(i * 14));
    if(d.ring) {
      const rm = new THREE.Mesh(
        new THREE.RingGeometry(d.r * 1.45, d.r * 2.35, 64),
        new THREE.MeshBasicMaterial({ color: 0xC5A028, side: THREE.DoubleSide, transparent: true, opacity: .5 })
      );
      rm.rotation.x = Math.PI / 2.6;
      m.add(rm);
    }
    scene.add(m);
    return m;
  });

  const infos = [
    { name: 'Mercury', fact: 'Smallest planet — a scorched world of iron and rock.', orbit: '88 Days', temp: '430°C', dist: '57.9M km', diam: '4,879 km' },
    { name: 'Venus', fact: "Earth's toxic twin. Clouds of sulfuric acid reign.", orbit: '225 Days', temp: '471°C', dist: '108.2M km', diam: '12,104 km' },
    { name: 'Earth', fact: 'The Pale Blue Dot. Our fragile, irreplaceable oasis.', orbit: '365 Days', temp: '15°C', dist: '149.6M km', diam: '12,742 km' },
    { name: 'Mars', fact: 'Olympus Mons — three times taller than Everest.', orbit: '687 Days', temp: '-60°C', dist: '227.9M km', diam: '6,779 km' },
    { name: 'Jupiter', fact: 'Its Great Red Spot is a storm raging for 350+ years.', orbit: '12 Years', temp: '-110°C', dist: '778.5M km', diam: '139,820 km' },
    { name: 'Saturn', fact: 'Its rings are 99% pure water ice — and vanishing.', orbit: '29 Years', temp: '-140°C', dist: '1.43B km', diam: '116,460 km' },
    { name: 'Uranus', fact: 'Rotates on its side — its poles face the Sun.', orbit: '84 Years', temp: '-195°C', dist: '2.87B km', diam: '50,724 km' },
    { name: 'Neptune', fact: 'Winds hit 2,100 km/h — fastest in the solar system.', orbit: '165 Years', temp: '-201°C', dist: '4.50B km', diam: '49,244 km' },
  ];

  let lastIdx = -1;
  function showInfo(i) {
    if(i === lastIdx) return;
    lastIdx = i;
    const card = document.getElementById('planet-info');
    card.classList.remove('vis');
    setTimeout(() => {
      document.getElementById('p-name').textContent = infos[i].name;
      document.getElementById('p-fact').textContent = infos[i].fact;
      document.getElementById('p-orbit').textContent = infos[i].orbit;
      document.getElementById('p-temp').textContent = infos[i].temp;
      document.getElementById('p-dist').textContent = infos[i].dist;
      document.getElementById('p-diam').textContent = infos[i].diam;
      card.classList.add('vis');
    }, 240);
  }

  let tz = planets[0].position.z + 4, ty = 1.5;
  cam.position.set(0, 1.5, planets[0].position.z + 4);
  showInfo(0);

  ScrollTrigger.create({
    trigger: '#solar', start: 'top top', end: 'bottom bottom', scrub: 1.5,
    onEnter() { showInfo(0); },
    onUpdate(s) {
      const p = s.progress;
      const end = document.getElementById('solar-end');
      const card = document.getElementById('planet-info');
      if(p > .9) {
        end.style.opacity = String(Math.min((p - .9) / .1, 1));
        card.classList.remove('vis');
      } else {
        end.style.opacity = '0';
        const i = Math.min(Math.floor(p * infos.length), infos.length - 1);
        showInfo(i);
        tz = planets[i].position.z + planets[i].geometry.parameters.radius * 5 + 3;
        ty = 1.2;
      }
    }
  });

  (function anim() {
    requestAnimationFrame(anim);
    cam.position.z += (tz - cam.position.z) * .04;
    cam.position.y += (ty - cam.position.y) * .04;
    cam.lookAt(0, 0, cam.position.z - 6);
    planets.forEach(p => p.rotation.y += .003);
    R.render(scene, cam);
  })();

  window.addEventListener('resize', () => {
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    R.setSize(innerWidth, innerHeight);
  });
})();

requestAnimationFrame(() => {
  ['p-orion', 'p-ursa', 'p-cass'].forEach(id => {
    const el = document.getElementById(id);
    if(!el) return;
    const len = el.getTotalLength();
    el.setAttribute('stroke-dasharray', len);
    el.setAttribute('stroke-dashoffset', len);
    gsap.to(el, {
      attr: { strokeDashoffset: 0 }, ease: 'power1.inOut',
      scrollTrigger: { trigger: '#const', start: 'top 70%', end: 'top 10%', scrub: 1.5 }
    });
  });
});

gsap.timeline({ scrollTrigger: { trigger: '#bhole', start: 'top top', end: 'bottom bottom', scrub: 1 } })
  .to('#bh-content', { opacity: 1, y: 0, duration: .4 })
  .to('#bhs1', { opacity: 1, duration: .25 }, '+=.05')
  .to('#bhs2', { opacity: 1, duration: .25 }, '+=.1')
  .to('#bhs3', { opacity: 1, duration: .25 }, '+=.1');

requestAnimationFrame(() => requestAnimationFrame(() => {
  const track = document.getElementById('tl-track');
  if(!track) return;
  const tw = track.scrollWidth, vw = innerWidth;
  const travel = -(tw - vw + 110);

  gsap.to(track, { x: travel, ease: 'none', scrollTrigger: {
    trigger: '#tl-section', start: 'top top', end: 'bottom bottom',
    scrub: 1, pin: '#tl-sticky', anticipatePin: 1, invalidateOnRefresh: true
  }});

  const line = document.getElementById('tl-line');
  if(line) {
    line.setAttribute('stroke-dasharray', tw * 2);
    line.setAttribute('stroke-dashoffset', tw * 2);
    gsap.to(line, { attr: { 'stroke-dashoffset': 0 }, ease: 'none',
      scrollTrigger: { trigger: '#tl-section', start: 'top top', end: 'bottom bottom', scrub: 1 }
    });
  }
}));

let mTimer = null;
function spawnMeteor() {
  const box = document.getElementById('meteor-box');
  if(!box) return;
  const m = document.createElement('div');
  m.className = 'meteor';
  const len = 70 + Math.random() * 130;
  m.style.cssText = `left:${Math.random() * 115 - 8}%;top:-20px;width:${len}px;opacity:${.55 + Math.random() * .45};`;
  box.appendChild(m);
  gsap.to(m, { x: innerWidth * .5, y: innerHeight * .72, duration: .28 + Math.random() * .45,
    ease: 'power2.in', opacity: 0, onComplete: () => m.parentNode && m.remove() });
}
new IntersectionObserver(e => {
  if(e[0].isIntersecting) { if(!mTimer) mTimer = setInterval(spawnMeteor, 190); }
  else { clearInterval(mTimer); mTimer = null; }
}, { threshold: .05 }).observe(document.getElementById('meteors'));

const eoc = t => 1 - Math.pow(1 - t, 3);
function runCounter(el) {
  const tgt = parseInt(el.dataset.target);
  const div = parseFloat(el.dataset.div || '1');
  const sfx = el.dataset.sfx || '';
  const t0 = performance.now(), dur = 2200;
  (function tick(now) {
    const p = Math.min((now - t0) / dur, 1), v = eoc(p) * tgt / div;
    el.textContent = (div > 1 ? v.toFixed(1) : Math.floor(v)) + sfx;
    if(p < 1) requestAnimationFrame(tick);
    else el.textContent = (div > 1 ? (tgt / div).toFixed(1) : tgt) + sfx;
  })(t0);
}
document.querySelectorAll('.sc').forEach(el => {
  new IntersectionObserver(e => { if(e[0].isIntersecting) { runCounter(el); } }, { threshold: .6 }).observe(el);
});

(function() {
  const cont = document.getElementById('cta-parts');
  if(!cont) return;
  for(let i = 0; i < 60; i++) {
    const p = document.createElement('div');
    const sz = 1.5 + Math.random() * 3;
    p.style.cssText = `position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;background:rgba(238,193,60,${.15 + Math.random() * .3});left:${Math.random() * 100}%;bottom:0;`;
    cont.appendChild(p);
    gsap.to(p, { y: -(innerHeight * 1.05), x: (Math.random() - .5) * 160, duration: 7 + Math.random() * 9, repeat: -1, delay: Math.random() * 9, ease: 'none', opacity: 0 });
  }
})();
