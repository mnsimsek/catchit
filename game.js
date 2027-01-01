(() => {
  const D = JSON.parse(document.getElementById('data').textContent);
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const START = 500;
  let ms = START, best = null, round = 0, order = [], timer = 0;
  const wait = (n) => new Promise((r) => (timer = setTimeout(r, n)));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const face = (n) => [0, 1, 2].forEach((i) => ($('f' + i).hidden = i !== n));
  const secs = (n) => { const s = (n / 1000).toFixed(2); return D.comma ? s.replace('.', ',') : s; };
  const frames = (n) => new Promise((r) => { let t0; const f = (t) => { t0 ??= t; t - t0 >= n - 9 ? r() : requestAnimationFrame(f); }; requestAnimationFrame(f); });

  async function play() {
    clearTimeout(timer);
    if (!order.length) order = shuffle(D.words);
    const group = shuffle(order.pop()).slice(0, 3), answer = group[0];
    $('go').hidden = true; $('opts').innerHTML = ''; tongue(0); face(0);
    $('moon').hidden = false; $('flash').textContent = answer;
    $('msg').textContent = D.look; $('dot').style.visibility = 'visible';
    await wait(900);
    $('dot').style.visibility = 'hidden'; $('flash').style.visibility = 'visible';
    await frames(ms);
    $('flash').style.visibility = 'hidden';
    await wait(130);
    $('moon').hidden = true; $('msg').textContent = D.ask;
    const shown = ms;
    shuffle(group).forEach((w) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = w; b.dataset.w = w;
      b.onclick = () => pick(b, answer, shown);
      $('opts').append(b);
    });
  }
  async function pick(b, answer, shown) {
    const all = [...$('opts').children];
    if (all.some((x) => x.disabled)) return;
    all.forEach((x) => { x.disabled = true; x.style.color = 'var(--ink)'; if (x.dataset.w === answer) x.className = 'ok'; });
    const ok = b.dataset.w === answer;
    $('msg').textContent = ok ? D.yes : D.no;
    face(ok ? 1 : 2);
    if (ok) { best = Math.min(best ?? 9e9, shown); ms = Math.max(100, Math.round(ms * 0.8)); await shoot(b); }
    else { b.className = 'no'; ms = Math.min(700, Math.round(ms * 1.2)); }
    if (best) $('speed').textContent = D.speed.replace('{n}', secs(best));
    round++;
    await wait(ok ? 500 : 1300);
    if (round % 5) return play();
    $('opts').innerHTML = ''; $('moon').hidden = false; $('go').hidden = false; $('go').textContent = D.again; face(0); $('msg').textContent = D.next;
  }
  let path = null;
  function tongue(k) {
    ['tp', 'tq'].forEach((id) => { const p = $(id); if (!path) return p.setAttribute('d', ''); p.setAttribute('d', path.d); const n = p.getTotalLength(); p.style.strokeDasharray = n + ' ' + (n + 60); p.style.strokeDashoffset = n * (1 - k); p.style.visibility = k > 0.02 ? 'visible' : 'hidden'; });
    if (!path || k <= 0.02) return $('tc').setAttribute('r', 0);
    const p = $('tq'), at = p.getPointAtLength(p.getTotalLength() * k);
    $('tc').setAttribute('r', 18); $('tc').setAttribute('cx', at.x); $('tc').setAttribute('cy', at.y);
  }
  async function shoot(b) {
    const g = $('game').getBoundingClientRect(), f = $('f1').getBoundingClientRect(), t = b.getBoundingClientRect();
    const x = f.left - g.left + f.width / 2, y = f.top - g.top + f.height * 0.6, tx = t.left - g.left + t.width / 2, ty = t.bottom - g.top - 14;
    path = { d: 'M' + x + ' ' + y + 'Q' + x + ' ' + ((y + ty) / 2 - 60) + ' ' + tx + ' ' + ty };
    if (calm.matches) { tongue(1); await wait(450); tongue(0); return; }
    const run = (from, to, n) => new Promise((r) => { let t0; const s = (now) => { t0 ??= now; const k = Math.min(1, (now - t0) / n); tongue(from + (to - from) * (1 - (1 - k) ** 3)); k < 1 ? requestAnimationFrame(s) : r(); }; requestAnimationFrame(s); });
    await run(0, 1, 160); await wait(240); await run(1, 0, 170);
  }
  $('go').onclick = play;
})();
