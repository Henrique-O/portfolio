/* =========================================================
   Portfólio · microanimações
   Tudo aqui é progressivo: sem JS, o site aparece inteiro.
   Com "reduzir movimento" ligado no sistema, as animações param.
   ========================================================= */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- 1. Títulos quebrados em palavras ---------- */
  function splitWords(el) {
    let i = 0;
    const word = (content) => {
      const outer = document.createElement('span');
      outer.className = 'w';
      const inner = document.createElement('span');
      inner.className = 'w__i';
      inner.style.setProperty('--i', i++);
      if (typeof content === 'string') inner.textContent = content;
      else inner.append(content);
      outer.append(inner);
      return outer;
    };
    const walk = (node) => {
      [...node.childNodes].forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            frag.append(/^\s+$/.test(p) ? ' ' : word(p));
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') {
          if (ch.hasAttribute('data-word')) {
            const placeholder = document.createComment('');
            ch.replaceWith(placeholder);
            placeholder.replaceWith(word(ch));
          } else walk(ch);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    el.classList.add('is-split');
  }
  $$('[data-split]').forEach(splitWords);

  /* ---------- 2. Entrada do hero ---------- */
  requestAnimationFrame(() => document.body.classList.add('is-loaded'));

  /* ---------- 3. Reveal ao entrar na tela ---------- */
  // atraso em cascata para irmãos revelados juntos
  $$('[data-chips]').forEach((ul) => $$('li', ul).forEach((li, k) => li.style.setProperty('--d', k * 50 + 'ms')));
  const groups = new Map();
  $$('[data-reveal]').forEach((el) => {
    const key = el.parentElement;
    const n = groups.get(key) || 0;
    el.style.setProperty('--d', Math.min(n, 6) * 90 + 'ms');
    groups.set(key, n + 1);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  $$('[data-reveal], [data-case], .contact h2, [data-count]').forEach((el) => io.observe(el));

  /* ---------- 4. Contagem dos números ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count;
      countIO.unobserve(el);
      if (reduce) { el.textContent = end; return; }
      const t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      setTimeout(() => requestAnimationFrame(tick), 900);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- 5. Sobre: palavras acendem com o scroll ---------- */
  const lit = $('[data-lit]');
  let litWords = [];
  if (lit) {
    $$('p', lit).forEach((p) => {
      p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="lw">${w}</span>`).join(' ');
    });
    litWords = $$('.lw', lit);
  }

  /* ---------- 6. Header, progresso, parallax, linha do processo ---------- */
  const nav = $('.nav');
  const bar = $('.progress');
  const parallax = $$('[data-speed]');
  const stepsWrap = $('.steps-wrap');
  const stepsLine = $('.steps__line span');
  const sections = $$('[data-nav]').map((a) => [a, $(a.getAttribute('href'))]);
  let lastY = scrollY, ticking = false;

  function onFrame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    nav.classList.toggle('is-solid', y > 20);
    nav.classList.toggle('is-hidden', y > 160 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;

    sections.forEach(([a, sec]) => {
      const r = sec.getBoundingClientRect();
      a.classList.toggle('is-active', r.top < vh * 0.4 && r.bottom > vh * 0.4);
    });

    if (!reduce) {
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        const off = r.top + r.height / 2 - vh / 2;
        el.style.setProperty('--par', (-off * +el.dataset.speed).toFixed(1) + 'px');
      });
    }

    if (stepsWrap && stepsLine) {
      const r = stepsWrap.getBoundingClientRect();
      const p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.3), 0), 1);
      stepsLine.style.transform = `scaleX(${reduce ? 1 : p})`;
    }

    if (litWords.length) {
      const r = lit.getBoundingClientRect();
      const p = Math.min(Math.max((vh * 0.8 - r.top) / (r.height * 0.9 + vh * 0.25), 0), 1);
      const on = reduce ? litWords.length : Math.round(p * litWords.length);
      litWords.forEach((w, k) => w.classList.toggle('on', k < on));
    }
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  onFrame();

  /* ---------- 7. Inclinação 3D nos cards dos projetos ---------- */
  if (finePointer && !reduce) {
    $$('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
        card.style.setProperty('--mx', ((px + 0.5) * 100).toFixed(1) + '%');
        card.style.setProperty('--my', ((py + 0.5) * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- 8. Botões magnéticos ---------- */
  if (finePointer && !reduce) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- 9. Copiar e-mail ---------- */
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Copiado ✓';
      } catch { btn.textContent = 'Não deu :('; }
      btn.classList.add('is-done');
      setTimeout(() => { btn.textContent = 'Copiar'; btn.classList.remove('is-done'); }, 1800);
    });
  });
})();
