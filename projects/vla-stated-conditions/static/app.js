(() => {
  const D = window.DATA, $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
  const NAME = {pi0:'π0', pi05:'π0.5', smolvla:'SmolVLA', smolvla_plus:'SmolVLA‑LP', xvla:'X‑VLA', evo1:'EVO‑1', molmoact2:'MolmoAct2', vlajepa:'VLA‑JEPA'};
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };

  // One row grammar for every study: bar = success now, black mark = success before the change.
  function rows(list, order, base, ref) {
    const items = order.map(m => {
      const li = document.createElement('li');
      if (m === ref) li.className = 'ref';
      li.innerHTML = `<span class="n">${NAME[m]}</span><span class="bar" aria-hidden="true"><i></i><b style="left:calc(${base[m]}% - 1px)"></b></span><span class="v"></span>`;
      list.append(li);
      return [m, li];
    });
    return now => items.forEach(([m, li]) => {
      li.querySelector('i').style.width = now[m] + '%';
      li.querySelector('.v').textContent = Math.round(now[m]) + '%';
      li.classList.toggle('low', m !== ref && base[m] - now[m] >= 20);
    });
  }
  const pick = (t, k) => Object.fromEntries(Object.keys(t).map(m => [m, t[m][k]]));
  const seg = (id, fn) => { const r = $(id); r.addEventListener('change', e => fn(e.target.value)); fn(r.querySelector(':checked').value); };

  // Orthographic top view: 0.78125 mm per pixel, image right = +y, image down = +x.
  const PX = 12.8, HOME = [202, 384.5], at = k => { const [dx, dy] = k.split(',').map(Number); return [HOME[0] + dy * PX, HOME[1] + dx * PX]; };
  const dist = k => { const d = Math.hypot(...k.split(',').map(Number)); return Number.isInteger(d) ? d : d.toFixed(1); };

  // 1. Move the can
  {
    const svg = $('#hero-map'), P = D.place, spots = Object.keys(P.xvla).sort((a, b) => dist(a) - dist(b));
    const draw = rows($('#hero-rows'), ['pi05', 'smolvla_plus', 'smolvla', 'pi0', 'xvla', 'vlajepa'], pick(P, '0,0'), 'vlajepa');
    const layer = $('#hero-spots'), can = $('#can'), g = {};
    let cur, touched = false;
    for (const k of spots) {
      const [x, y] = at(k), std = k === '0,0';
      g[k] = el('g', {role: 'radio', 'aria-label': std ? 'Standard position' : `Moved ${dist(k)} cm (${k.replace(',', ', ')})`}, layer);
      el('circle', {cx: x, cy: y, r: std ? 47 : 13, class: 'spot' + (std ? ' std' : '')}, g[k]);
    }
    const put = (x, y) => { can.style.transform = `translate(${x - HOME[0]}px,${y - HOME[1]}px)`; };
    function set(k, focus) {
      cur = k; put(...at(k)); draw(pick(P, k));
      $('#hero-where').textContent = k === '0,0' ? 'Can at the benchmark’s position' : `Can moved ${dist(k)} cm`;
      for (const s of spots) { g[s].setAttribute('aria-checked', s === k); g[s].setAttribute('tabindex', s === k ? 0 : -1); }
      if (focus) g[k].focus({preventScroll: true});
    }
    const pt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
    const near = ([x, y]) => spots.map(k => { const [a, b] = at(k); return [Math.hypot(a - x, b - y), k]; }).sort((a, b) => a[0] - b[0])[0];
    let drag = null;
    svg.addEventListener('pointerdown', e => {
      touched = true; const p = pt(e), c = at(cur);
      if (Math.hypot(p[0] - c[0], p[1] - c[1]) < 48) { drag = [c[0] - p[0], c[1] - p[1]]; svg.setPointerCapture(e.pointerId); can.classList.add('drag'); }
    });
    // On touch, a drag that starts on the can must not scroll the page.
    svg.addEventListener('touchstart', e => { const p = pt(e.touches[0]), c = at(cur); if (Math.hypot(p[0] - c[0], p[1] - c[1]) < 60) e.preventDefault(); }, {passive: false});
    svg.addEventListener('pointermove', e => { if (!drag) return; const p = pt(e), q = [p[0] + drag[0], p[1] + drag[1]]; put(...q); const k = near(q)[1]; draw(pick(P, k)); });
    const drop = e => { const p = pt(e); if (drag) { can.classList.remove('drag'); const k = near([p[0] + drag[0], p[1] + drag[1]])[1]; drag = null; set(k); } else { const [d, k] = near(p); if (d < 60) set(k); } };
    svg.addEventListener('pointerup', drop);
    svg.addEventListener('pointercancel', () => { if (drag) { drag = null; can.classList.remove('drag'); set(cur); } });
    layer.addEventListener('keydown', e => {
      const v = {ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1]}[e.key]; if (!v) return;
      e.preventDefault(); touched = true;
      const c = at(cur), next = spots.filter(k => k !== cur).map(k => { const q = at(k), a = (q[0] - c[0]) * v[0] + (q[1] - c[1]) * v[1], o = Math.abs((q[0] - c[0]) * v[1]) + Math.abs((q[1] - c[1]) * v[0]); return [a > 1 ? a + 2 * o : 1e9, k]; }).sort((a, b) => a[0] - b[0])[0];
      if (next[0] < 1e9) set(next[1], true);
    });
    set('0,0');
    // Show the move once, unless the reader has already moved the can.
    if (!location.hash && !matchMedia('(prefers-reduced-motion:reduce)').matches)
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => touched || set('8,0'), 1400); } }, {threshold: .6}).observe(svg);
    const fit = matchMedia('(max-width:820px)'), box = () => svg.setAttribute('viewBox', fit.matches ? '20 215 600 440' : '20 150 950 660'); fit.addEventListener('change', box); box();
  }

  // 2. Fine-tuning
  {
    const layer = $('#tune-spots'), R = 11, C = 2 * Math.PI * R, pies = {};
    for (const k of Object.keys(D.tune.before)) {
      const [x, y] = at(k), std = k === '0,0';
      el('circle', {cx: x, cy: y, r: 23, class: 'pie-bg'}, layer);
      const p = el('circle', {cx: x, cy: y, r: R, class: 'pie', transform: `rotate(-90 ${x} ${y})`}, layer);
      const t = el('text', {x: x + (k === '0,-8' ? 0 : 66), y: y + (k === '0,-8' ? 57 : 9), class: 'tag'}, layer);
      if (std) el('circle', {cx: x, cy: y, r: 31, fill: 'none', stroke: '#14181f', 'stroke-width': 3, 'stroke-dasharray': '7 5'}, layer);
      pies[k] = [p, t];
    }
    seg('#tune-seg', v => { for (const k in pies) { const s = D.tune[v][k]; pies[k][0].style.strokeDasharray = `${C * s / 100} ${C}`; pies[k][1].textContent = Math.round(s) + '%'; } });
  }

  // 3. Words after the instruction (the paper's fixed cycle of twenty adverbs)
  {
    const cyc = 'instead presumably meanwhile perhaps otherwise certainly usually rather somewhat eventually briefly apparently indeed thereby likewise moreover namely hence besides altogether'.split(' ');
    const draw = rows($('#word-rows'), ['molmoact2', 'vlajepa', 'xvla', 'evo1', 'pi05', 'pi0', 'smolvla', 'smolvla_plus'], pick(D.words, '0'));
    seg('#word-seg', v => { $('#extra').textContent = Array.from({length: +v}, (_, i) => cyc[i % 20]).join(' '); draw(pick(D.words, v)); });
  }

  // 4. Actions between observations
  {
    const f = $('#film'), draw = rows($('#hz-rows'), ['pi05', 'evo1', 'xvla', 'smolvla_plus', 'smolvla', 'pi0'], pick(D.horizon, 'default'));
    seg('#hz-seg', v => {
      f.textContent = '';
      const h = v === 'default' ? 50 : +v, n = 100, X = i => 14 + i * 4.72;
      for (let i = 0; i < n; i++) {
        if (i % h === 0) el('rect', {x: X(i) - 3.6, y: 8, width: 3, height: 40, rx: 1.5, fill: '#14181f'}, f);
        el('circle', {cx: X(i) + 1.2, cy: 28, r: 1.6, fill: '#1f77b4'}, f);
      }
      $('#hz-say').textContent = v === 'default' ? 'Default: 50 actions between looks (X‑VLA: 30)' : `${h} actions between looks`;
      draw(pick(D.horizon, v));
    });
  }
})();
