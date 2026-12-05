/* SmartCISO · interacciones del home (sin dependencias) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CIRC = 2 * Math.PI * 50;

  /* ---------- Header, barra de progreso, volver arriba ---------- */
  const header = $('#header'), progress = $('#progress'), totop = $('#totop');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('is-stuck', y > 40);
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    totop.classList.toggle('is-on', y > 700);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), nav = $('#nav');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Link activo según sección ---------- */
  const links = $$('.nav a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Contadores ---------- */
  const count = (el, to, ms = 1400) => {
    const pre = el.dataset.prefix || '';
    if (reduce) { el.textContent = pre + to; return; }
    const t0 = performance.now();
    const tick = t => {
      const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(to * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Aparición al hacer scroll ---------- */
  $$('.caps__grid, .bens, .plans, .posts, .stats').forEach(g =>
    $$('.reveal', g).forEach((el, i) => el.style.setProperty('--d', i * 90 + 'ms')));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    $$('[data-count]', e.target).concat(e.target.matches('[data-count]') ? [e.target] : [])
      .forEach(n => count(n, +n.dataset.count));
    io.unobserve(e.target);
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));
  $$('.hero__trust [data-count]').forEach(n => count(n, +n.dataset.count, 1800));

  /* ---------- Hero: palabra rotativa (efecto tipeo) ---------- */
  const rot = $('#rot');
  const words = ['auditorías', 'licitaciones', 'certificar', 'la Ley Marco', 'tus clientes'];
  if (!reduce) {
    let wi = 0, ci = words[0].length, del = true;
    const type = () => {
      const w = words[wi];
      ci += del ? -1 : 1;
      rot.textContent = w.slice(0, ci);
      let wait = del ? 45 : 85;
      if (!del && ci === w.length) { del = true; wait = 1700; }
      else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; wait = 250; }
      setTimeout(type, wait);
    };
    setTimeout(type, 1900);
  }

  /* ---------- Hero: panel animado ---------- */
  const ringFg = $('#ringFg'), ringNum = $('#ringNum'), mock = $('.mock'), tasks = $$('#tasks li');
  const setRing = (el, pct) => { el.style.strokeDashoffset = CIRC * (1 - pct / 100); };
  setTimeout(() => {
    mock.classList.add('is-live');
    setRing(ringFg, 87);
    count(ringNum, 87, 1800);
    $$('[data-bar]').forEach(b => count(b, +b.dataset.bar, 1600));
  }, 500);
  if (reduce) tasks.forEach(t => t.classList.add('is-done'));
  else {
    let ti = 0;
    setInterval(() => {
      if (ti === tasks.length) { tasks.forEach(t => t.classList.remove('is-done')); ti = 0; return; }
      tasks[ti++].classList.add('is-done');
    }, 1300);
  }

  /* Inclinación 3D con el mouse */
  const tilt = $('#tilt');
  if (!reduce && matchMedia('(hover:hover)').matches) {
    tilt.addEventListener('pointermove', e => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      mock.style.setProperty('--ry', x * 16 + 'deg');
      mock.style.setProperty('--rx', -y * 12 + 'deg');
    });
    tilt.addEventListener('pointerleave', () => {
      mock.style.removeProperty('--ry'); mock.style.removeProperty('--rx');
    });
  }

  /* ---------- Hero: red de nodos en canvas ---------- */
  const cv = $('#net');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    let w, h, pts = [], raf, mouse = { x: -999, y: -999 };
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(70, Math.round(w * h / 22000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 140) {
            ctx.strokeStyle = `rgba(245,130,32,${.22 * (1 - d / 140)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 190) {
          ctx.strokeStyle = `rgba(255,179,71,${.5 * (1 - dm / 190)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 7); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const hero = cv.parentElement;
    hero.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    addEventListener('resize', size);
    size();
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(draw);
    }).observe(hero);
  }

  /* ---------- Switch riesgo / ventaja ---------- */
  const sw = $('#switch');
  $$('.switch__list li', sw).forEach(li => li.style.setProperty('--i', [...li.parentNode.children].indexOf(li)));
  $$('[role="tab"]', sw).forEach(btn => btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    sw.dataset.mode = mode;
    $$('[role="tab"]', sw).forEach(b => b.setAttribute('aria-selected', b === btn));
    $$('[data-panel]', sw).forEach(p => { p.hidden = p.dataset.panel !== mode; });
  }));

  /* ---------- Plataforma: pestañas con autoplay ---------- */
  const story = $('#story'), tabs = $$('.story__tab', story), imgs = $$('.story__stage img', story);
  const DUR = 6000;
  let si = 0, timer;
  story.style.setProperty('--dur', DUR + 'ms');
  const show = i => {
    si = i;
    tabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); });
    imgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
  };
  const play = () => {
    if (reduce) return;
    clearInterval(timer);
    story.classList.remove('is-play'); void story.offsetWidth; story.classList.add('is-play');
    timer = setInterval(() => { show((si + 1) % tabs.length); restartBar(); }, DUR);
  };
  const restartBar = () => { story.classList.remove('is-play'); void story.offsetWidth; story.classList.add('is-play'); };
  const stop = () => { clearInterval(timer); story.classList.remove('is-play'); };
  tabs.forEach((t, i) => t.addEventListener('click', () => { show(i); play(); }));
  story.addEventListener('pointerenter', stop);
  story.addEventListener('pointerleave', play);
  new IntersectionObserver(([e]) => e.isIntersecting ? play() : stop(), { threshold: .3 }).observe(story);

  /* ---------- Capacidades: brillo que sigue al cursor ---------- */
  $$('.cap').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* ---------- Autoevaluación rápida ---------- */
  const QUESTIONS = [
    '¿Tienes una política de seguridad de la información aprobada por la dirección?',
    '¿Mantienes un inventario actualizado de activos de información?',
    '¿Realizas evaluaciones de riesgo de seguridad de forma periódica?',
    '¿Cuentas con un procedimiento para registrar y gestionar incidentes?',
    '¿Guardas evidencias de tus controles en un lugar centralizado?',
    '¿Has realizado una auditoría interna del SGSI en los últimos 12 meses?'
  ];
  const quiz = $('#quiz'), qStage = $('#qStage'), qText = $('#qText'), qStep = $('#qStep'),
        qProg = $('#qProg'), qResult = $('#qResult'), qRing = $('#qRing'), qNum = $('#qNum'),
        qTitle = $('#qTitle'), qMsg = $('#qMsg'), qMail = $('#qMail');
  let qi = 0, score = 0;
  const renderQ = () => {
    qText.textContent = QUESTIONS[qi];
    qStep.textContent = `Pregunta ${qi + 1} de ${QUESTIONS.length}`;
    qProg.style.width = qi / QUESTIONS.length * 100 + '%';
    qStage.classList.remove('is-swap'); void qStage.offsetWidth; qStage.classList.add('is-swap');
  };
  const finish = () => {
    const pct = Math.round(score / (QUESTIONS.length * 2) * 100);
    qStage.hidden = true; qResult.hidden = false;
    qStep.textContent = 'Resultado'; qProg.style.width = '100%';
    const [title, msg] = pct >= 75
      ? ['Vas bien encaminado', 'Tienes una base sólida. El siguiente paso es ordenar evidencias y preparar la auditoría de certificación.']
      : pct >= 40
        ? ['Hay brechas por cerrar', 'Ya avanzaste, pero quedan controles por formalizar. Una evaluación completa te dice cuáles priorizar.']
        : ['Estás en la etapa inicial', 'Buen momento para partir con método. Te ayudamos a implementar el SGSI desde cero y sin planillas.'];
    qTitle.textContent = title; qMsg.textContent = msg;
    qMail.href = 'mailto:contacto@smartciso.cl?subject=' + encodeURIComponent('Autoevaluación ISO 27.001') +
      '&body=' + encodeURIComponent(`Hola, hice la autoevaluación rápida y obtuve ${pct}% de preparación. Quiero la evaluación completa de brechas.`);
    qRing.style.strokeDasharray = CIRC; qRing.style.strokeDashoffset = CIRC;
    requestAnimationFrame(() => requestAnimationFrame(() => setRing(qRing, pct)));
    count(qNum, pct, 1500);
  };
  $$('.quiz__opts button', quiz).forEach(b => b.addEventListener('click', () => {
    score += +b.dataset.v;
    if (++qi < QUESTIONS.length) renderQ(); else finish();
  }));
  $('#qAgain').addEventListener('click', () => {
    qi = 0; score = 0; qResult.hidden = true; qStage.hidden = false; renderQ();
  });
  renderQ();

  /* ---------- FAQ: una abierta a la vez ---------- */
  const dets = $$('.acc details');
  dets.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) dets.forEach(o => { if (o !== d) o.open = false; });
  }));
})();
