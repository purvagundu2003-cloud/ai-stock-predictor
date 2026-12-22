// Step 1: Stock chatbot skeleton for Cloudflare Workers
// Serves a chat page at "/" and an echo endpoint at "/chat".

const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>AI Stock Predictor</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap">
<style>
  :root { --bg:#0b0b12; --panel:#15151f; --line:#26263a; --text:#ecedf5; --muted:#8b8ca3; --accent:#19d3a2; --violet:#7c5cff; }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body { display: flex; flex-direction: column; height: 100dvh; color: var(--text);
    background: radial-gradient(1000px 420px at 50% -8%, #1c1545 0%, var(--bg) 62%);
    font-family: 'Inter', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
  :root { --serif: 'Newsreader', 'Source Serif 4', Georgia, 'Times New Roman', serif; --sans: 'Inter', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; --yellow: #ffd43b; --ink: #1b1500; }
  header { display: flex; align-items: center; justify-content: center; gap: 12px; padding: calc(12px + env(safe-area-inset-top)) 18px 12px; border-bottom: 1px solid var(--line); }
  .logo { width: 42px; height: 42px; border-radius: 12px; object-fit: cover; display: block; box-shadow: 0 0 0 1px var(--line); }
  .title { font-family: var(--serif); font-weight: 600; font-size: 22px; letter-spacing: .2px; }
  .title span { color: var(--yellow); }
  #chat { flex: 1; overflow-y: auto; width: 100%; padding: 18px 14px; display: flex; flex-direction: column; gap: 12px; }
  .msg { max-width: 88%; padding: 12px 16px; border-radius: 16px; line-height: 1.5; font-size: 15px; word-wrap: break-word; overflow-wrap: anywhere; }
  .bot { font-family: var(--serif); font-size: 17px; line-height: 1.6; align-self: flex-start; background: var(--panel); border: 1px solid var(--line); border-bottom-left-radius: 5px; }
  .user { font-family: var(--serif); font-size: 17px; line-height: 1.6; font-weight: 500; align-self: flex-end; background: var(--yellow); color: var(--ink); border-bottom-right-radius: 5px; }
  .line { min-height: 1.2em; }
  .h { font-family: var(--sans); color: var(--yellow); font-weight: 700; font-size: 13px; letter-spacing: 1px; margin-top: 12px; }
  .h:first-child { margin-top: 0; }
  .typing { color: var(--muted); display: flex; align-items: center; gap: 10px; }
  .dots { display: inline-flex; gap: 4px; }
  .dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); animation: bounce 1.2s infinite ease-in-out; }
  .dots i:nth-child(2) { animation-delay: .15s; }
  .dots i:nth-child(3) { animation-delay: .3s; }
  @keyframes bounce { 0%, 80%, 100% { opacity: .25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-4px); } }
  #bar { width: 100%; padding: 10px 14px calc(14px + env(safe-area-inset-bottom)); }
  .box { display: flex; align-items: center; gap: 10px; background: var(--panel); border: 1px solid var(--line); border-radius: 18px; padding: 8px 8px 8px 16px; }
  .box:focus-within { border-color: var(--violet); }
  #input { flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: var(--text); font-family: var(--serif); font-size: 18px; padding: 8px 0; }
  #input::placeholder { color: var(--muted); }
  #send { width: 44px; height: 44px; flex: none; border: 0; border-radius: 50%; background: var(--accent); color: #04130e; font-size: 18px; cursor: pointer; }
  #send:disabled { opacity: .45; cursor: default; }
  .note { font-size: 12px; color: var(--muted); margin-top: 8px; }
  #main { flex: 1; min-height: 0; display: flex; width: 100%; max-width: 1500px; margin: 0 auto; }
  #left { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  #side { display: none; min-width: 0; overflow-y: auto; padding: 18px 16px; border-left: 1px solid var(--line); }
  #hero { display: none; text-align: center; padding: 0 22px 22px; }
  #hero h1 { margin: 0 0 14px; font-family: var(--serif); font-weight: 500; font-size: 46px; line-height: 1.15; }
  #hero h1 span { color: var(--yellow); }
  #hero p { margin: 0 auto; max-width: 620px; font-size: 18px; line-height: 1.8; color: var(--muted); }
  @media (max-width: 600px) { #hero h1 { font-size: 32px; } #hero p { font-size: 16px; } }
  #main.landing #left { max-width: 760px; margin: 0 auto; justify-content: center; padding-bottom: 8vh; }
  #main.landing #hero { display: block; }
  #main.landing #chat { display: none; }
  #main.landing #side { display: none !important; }
  .stats { margin-bottom: 12px; }
  .cur { margin-left: auto; align-self: flex-start; background: #1b1b2b; border: 1px solid var(--line); color: var(--yellow); border-radius: 999px; padding: 5px 12px; font-family: var(--sans); font-size: 12px; cursor: pointer; }
  .statrow { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 10px; margin-bottom: 10px; }
  .sc { background: #11111b; border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; }
  .sl { font-size: 10px; letter-spacing: 1px; color: var(--muted); }
  .sv { font-size: 17px; font-weight: 700; margin-top: 4px; }
  .pricecard { background: #11111b; border: 1px solid var(--line); border-radius: 14px; padding: 14px; }
  .ptop { display: flex; align-items: center; gap: 10px; }
  .badge { width: 38px; height: 38px; border-radius: 10px; background: #1d2b4f; color: #6ea8ff; display: grid; place-items: center; font-weight: 700; font-size: 18px; }
  .tk { font-size: 18px; font-weight: 700; }
  .cn { font-size: 12px; color: var(--muted); }
  .big { font-size: 34px; font-weight: 700; margin: 10px 0 6px; }
  .chg { display: inline-block; border-radius: 6px; padding: 3px 9px; font-size: 12px; font-weight: 600; white-space: pre; }
  .chg.up { background: #10372d; color: #19d3a2; }
  .chg.down { background: #3a1a22; color: #ff6b6b; }
  .inr { font-size: 12px; color: var(--muted); margin-top: 6px; }
  .mini { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 8px; margin-top: 12px; }
  .stats, .statrow, .sc, .pricecard { font-family: var(--sans); }
  @media (min-width: 900px) {
    #main.chatting #left { flex: 0 0 44%; }
    #main.chatting #side { display: block; flex: 1; }
    #side .tvbox { height: 440px; }
    .bot[data-chart] { cursor: pointer; }
  }
  .newsbox { margin-top: 14px; padding: 12px 14px; background: #0f0f18; border: 1px solid var(--line); border-radius: 14px; }
  .nh { font-size: 13px; font-weight: 700; margin-bottom: 6px; }
  .ni { padding: 9px 0; border-top: 1px solid var(--line); }
  .nt { display: block; color: #7aa7ff; font-size: 14px; font-weight: 600; text-decoration: none; line-height: 1.35; }
  a.nt:hover { text-decoration: underline; }
  .nm { font-size: 11px; color: var(--muted); margin-top: 3px; }
  .lbl.pos { color: var(--accent); }
  .lbl.neg { color: #ff6b6b; }
  .lbl.neu { color: #e0b44c; }
  .ns { font-size: 12px; color: #b9bbd0; margin-top: 4px; line-height: 1.4; }
  .tabs .ext { margin-left: auto; align-self: center; font-size: 12px; color: #7aa7ff; text-decoration: none; }
  .tabs .ext:hover { text-decoration: underline; }
  .wide { width: 100%; max-width: 700px; }
  .tabs { display: flex; gap: 6px; margin: 10px 0 8px; }
  .tabs button { font-family: var(--sans); background: #1b1b2b; border: 1px solid var(--line); color: var(--muted); border-radius: 999px; padding: 5px 13px; font-size: 12px; cursor: pointer; }
  .tabs button.on { background: var(--yellow); border-color: var(--yellow); color: var(--ink); font-weight: 600; }
  .tvbox { height: 420px; width: 100%; margin-top: 8px; }
  .tvbox .tradingview-widget-copyright { font-size: 11px; color: var(--muted); line-height: 24px; text-align: right; }
  .tvbox .tradingview-widget-copyright a { color: var(--muted); }
  @media (max-width: 600px) { .tvbox { height: 360px; } }
  .chart { margin: 10px 0 12px; padding: 12px 12px 6px; background: #0f0f18; border: 1px solid var(--line); border-radius: 14px; }
  .ct { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; color: var(--muted); }
  .ct b { font-size: 14px; }
  .ro { font-size: 15px; font-weight: 600; margin: 6px 0 2px; }
  .chart, .newsbox, .note, .tabs, .ro, .ct { font-family: var(--sans); }
  .chart svg { display: block; width: 100%; height: auto; touch-action: pan-y; }
</style>
</head>
<body>
<header>
  <img class="logo" id="logo" alt="AI Stock Predictor" src="data:image/jpeg;base64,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">
  <div class="title">AI Stock <span>Predictor</span></div>
</header>
<div id="main" class="landing">
  <div id="left">
    <div id="hero"><h1>Ask me about <span>any stock</span></h1><p>I fetch live prices, 90-day history and financial news to give you a data-driven prediction on stocks</p></div>
    <div id="chat"></div>
    <div id="bar">
      <div class="box">
        <input id="input" placeholder="Ask about any stock e.g. TCS, BAJFINANCE, LT" autocomplete="off">
        <button id="send" aria-label="Send">&#10148;</button>
      </div>
    </div>
  </div>
  <aside id="side"></aside>
</div>
<script>
  const chat = document.getElementById('chat');
  const input = document.getElementById('input');
  const send = document.getElementById('send');
  const side = document.getElementById('side');
  const main = document.getElementById('main');
  // use the same picture as the browser-tab icon
  try {
    const fav = document.createElement('link');
    fav.rel = 'icon';
    fav.href = document.getElementById('logo').src;
    if (document.head) document.head.appendChild(fav);
  } catch (e) { /* the icon is optional */ }
  const history = [];

  function scrollDown() { chat.scrollTop = chat.scrollHeight; }

  function addUser(text) {
    const d = document.createElement('div');
    d.className = 'msg user';
    d.textContent = text;
    chat.appendChild(d);
    scrollDown();
  }

  let inrMode = true;
  function useInrFor(cur, rate) { return inrMode && cur === 'USD' && typeof rate === 'number' && isFinite(rate) && rate > 0; }
  const HEADS = ['CURRENT PRICE', 'PRICE DIRECTION', 'TARGET RANGE', 'KEY REASONING', 'RISK FACTORS', 'CONFIDENCE LEVEL', 'DISCLAIMER'];
  const HEAD_RE = /^([1-7][.][ ]*)?(CURRENT PRICE|PRICE DIRECTION|TARGET RANGE|KEY REASONING|RISK FACTORS|CONFIDENCE LEVEL|DISCLAIMER)$/i;
  let chartCount = 0;
  function svgEl(tag, attrs) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function money(n) { return Math.abs(n) >= 1 ? n.toFixed(2) : n.toPrecision(3); }

  // Simple line chart of the last ~3 months (our own drawing, works without any outside service).
  function buildLine(c) {
    const pts = c.points, n = pts.length;
    const chg = (pts[n - 1].c / pts[0].c - 1) * 100;
    const up = chg >= 0;
    const color = up ? '#19d3a2' : '#ff6b6b';
    const cur = c.current && typeof c.current.price === 'number' ? c.current.price : null;
    const unit = c.currency ? ' ' + c.currency : '';
    const box = document.createElement('div');
    const readout = document.createElement('div');
    readout.className = 'ro';
    const rupee = String.fromCharCode(8377);
    const inrTxt = c.current && typeof c.current.inr === 'number' ? ' (about ' + rupee + Math.round(c.current.inr).toLocaleString('en-IN') + ')' : '';
    const rest = cur !== null ? 'Now: ' + priceText(c, cur) + inrTxt : 'Latest: ' + priceText(c, pts[n - 1].c);
    readout.textContent = rest;
    box.appendChild(readout);

    const W = 600, H = 220, L = 62, R = 12, T = 16, B = 28;
    let min = Infinity, max = -Infinity;
    for (const p of pts) { if (p.c < min) min = p.c; if (p.c > max) max = p.c; }
    if (cur !== null) { min = Math.min(min, cur); max = Math.max(max, cur); }
    if (max === min) { max += 1; min -= 1; }
    const X = function (i) { return L + (i / (n - 1)) * (W - L - R); };
    const Y = function (v) { return T + ((max - v) / (max - min)) * (H - T - B); };
    const id = 'g' + (++chartCount);
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%' });
    const defs = svgEl('defs', {});
    const grad = svgEl('linearGradient', { id: id, x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.appendChild(svgEl('stop', { offset: '0', 'stop-color': color, 'stop-opacity': '0.35' }));
    grad.appendChild(svgEl('stop', { offset: '1', 'stop-color': color, 'stop-opacity': '0' }));
    defs.appendChild(grad);
    svg.appendChild(defs);
    [max, (max + min) / 2, min].forEach(function (v) {
      svg.appendChild(svgEl('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#26263a', 'stroke-width': '1' }));
      const t = svgEl('text', { x: L - 8, y: Y(v) + 5, 'text-anchor': 'end', fill: '#8b8ca3', 'font-size': '16' });
      t.textContent = money(v);
      svg.appendChild(t);
    });
    let d = '';
    for (let i = 0; i < n; i++) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(pts[i].c).toFixed(1);
    svg.appendChild(svgEl('path', { d: d + 'L' + X(n - 1).toFixed(1) + ' ' + (H - B) + 'L' + X(0).toFixed(1) + ' ' + (H - B) + 'Z', fill: 'url(#' + id + ')' }));
    svg.appendChild(svgEl('path', { d: d, fill: 'none', stroke: color, 'stroke-width': '2.5', 'stroke-linejoin': 'round' }));
    if (cur !== null) {
      svg.appendChild(svgEl('line', { x1: L, x2: W - R, y1: Y(cur), y2: Y(cur), stroke: color, 'stroke-width': '1.5', 'stroke-dasharray': '6 5' }));
    }
    svg.appendChild(svgEl('circle', { cx: X(n - 1), cy: Y(cur !== null ? cur : pts[n - 1].c), r: '5', fill: color }));
    const d1 = svgEl('text', { x: L, y: H - 7, fill: '#8b8ca3', 'font-size': '16' });
    d1.textContent = pts[0].d;
    const d2 = svgEl('text', { x: W - R, y: H - 7, 'text-anchor': 'end', fill: '#8b8ca3', 'font-size': '16' });
    d2.textContent = pts[n - 1].d;
    svg.appendChild(d1);
    svg.appendChild(d2);
    const dot = svgEl('circle', { r: '5', fill: '#ffffff', cx: '-20', cy: '-20' });
    svg.appendChild(dot);
    function show(ev) {
      const bb = svg.getBoundingClientRect();
      const px = (ev.clientX - bb.left) / bb.width * W;
      let i = Math.round((px - L) / (W - L - R) * (n - 1));
      i = Math.max(0, Math.min(n - 1, i));
      dot.setAttribute('cx', X(i));
      dot.setAttribute('cy', Y(pts[i].c));
      readout.textContent = pts[i].d + ':  ' + priceText(c, pts[i].c);
    }
    svg.addEventListener('pointermove', show);
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', function () {
      dot.setAttribute('cx', '-20');
      readout.textContent = rest;
    });
    box.appendChild(svg);
    return { box: box, chg: chg, up: up, color: color };
  }

  // Live candlestick chart from TradingView's free embeddable widget (time ranges and indicators built in).
  function buildLive(tv) {
    const box = document.createElement('div');
    box.className = 'tvbox';
    const wrap = document.createElement('div');
    wrap.className = 'tradingview-widget-container';
    wrap.style.height = '100%';
    wrap.style.width = '100%';
    const inner = document.createElement('div');
    inner.className = 'tradingview-widget-container__widget';
    inner.style.height = 'calc(100% - 24px)';
    inner.style.width = '100%';
    const copy = document.createElement('div');
    copy.className = 'tradingview-widget-copyright';
    const link = document.createElement('a');
    link.href = 'https://www.tradingview.com/';
    link.target = '_blank';
    link.rel = 'noopener nofollow';
    link.textContent = 'Chart by TradingView';
    copy.appendChild(link);
    const sc = document.createElement('script');
    sc.type = 'text/javascript';
    sc.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    sc.async = true;
    sc.text = JSON.stringify({
      autosize: true, symbol: tv, interval: 'D', timezone: 'Etc/UTC', theme: 'dark', style: '1', locale: 'en',
      backgroundColor: '#0f0f18', gridColor: 'rgba(255, 255, 255, 0.06)',
      range: '3M', allow_symbol_change: false, hide_side_toolbar: !wideScreen(), calendar: false, support_host: 'https://www.tradingview.com'
    });
    wrap.appendChild(inner);
    wrap.appendChild(copy);
    wrap.appendChild(sc);
    box.appendChild(wrap);
    return box;
  }

  // Candlestick chart drawn from our own price history (used where TradingView's free widget cannot show a symbol, e.g. NSE/BSE).
  function buildCandles(c) {
    const pts = c.points, n = pts.length;
    const cur = c.current && typeof c.current.price === 'number' ? c.current.price : null;
    const unit = c.currency ? ' ' + c.currency : '';
    const rupee = String.fromCharCode(8377);
    const inrTxt = c.current && typeof c.current.inr === 'number' ? ' (about ' + rupee + Math.round(c.current.inr).toLocaleString('en-IN') + ')' : '';
    const rest = cur !== null ? 'Now: ' + priceText(c, cur) + inrTxt : 'Latest: ' + priceText(c, pts[n - 1].c);
    const box = document.createElement('div');
    const readout = document.createElement('div');
    readout.className = 'ro';
    readout.textContent = rest;
    box.appendChild(readout);

    const W = 600, H = 270, L = 62, R = 12, T = 14, B = 28;
    let min = Infinity, max = -Infinity, vmax = 0;
    for (const p of pts) {
      if (p.l < min) min = p.l;
      if (p.h > max) max = p.h;
      if (p.v > vmax) vmax = p.v;
    }
    if (cur !== null) { min = Math.min(min, cur); max = Math.max(max, cur); }
    if (max === min) { max += 1; min -= 1; }
    const plotH = H - T - B;
    const volH = vmax > 0 ? plotH * 0.2 : 0;
    const priceH = plotH - volH - (volH ? 8 : 0);
    const step = (W - L - R) / n;
    const bw = Math.max(1.5, step * 0.6);
    const X = function (i) { return L + step * (i + 0.5); };
    const Y = function (v) { return T + ((max - v) / (max - min)) * priceH; };
    const GREEN = '#19d3a2', RED = '#ff6b6b';
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%' });
    [max, (max + min) / 2, min].forEach(function (v) {
      svg.appendChild(svgEl('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#26263a', 'stroke-width': '1' }));
      const t = svgEl('text', { x: L - 8, y: Y(v) + 5, 'text-anchor': 'end', fill: '#8b8ca3', 'font-size': '16' });
      t.textContent = money(v);
      svg.appendChild(t);
    });
    pts.forEach(function (p, i) {
      const col = p.c >= p.o ? GREEN : RED;
      const x = X(i);
      svg.appendChild(svgEl('line', { x1: x, x2: x, y1: Y(p.h), y2: Y(p.l), stroke: col, 'stroke-width': '1.2' }));
      svg.appendChild(svgEl('rect', { x: x - bw / 2, y: Y(Math.max(p.o, p.c)), width: bw, height: Math.max(1.2, Math.abs(Y(p.o) - Y(p.c))), fill: col }));
      if (volH && p.v > 0) {
        const vh = (p.v / vmax) * volH;
        svg.appendChild(svgEl('rect', { x: x - bw / 2, y: T + plotH - vh, width: bw, height: vh, fill: col, 'fill-opacity': '0.35' }));
      }
    });
    if (cur !== null) {
      svg.appendChild(svgEl('line', { x1: L, x2: W - R, y1: Y(cur), y2: Y(cur), stroke: '#ffd43b', 'stroke-width': '1.2', 'stroke-dasharray': '6 5' }));
    }
    const d1 = svgEl('text', { x: L, y: H - 7, fill: '#8b8ca3', 'font-size': '16' });
    d1.textContent = pts[0].d;
    const d2 = svgEl('text', { x: W - R, y: H - 7, 'text-anchor': 'end', fill: '#8b8ca3', 'font-size': '16' });
    d2.textContent = pts[n - 1].d;
    svg.appendChild(d1);
    svg.appendChild(d2);
    const cross = svgEl('line', { x1: '-20', x2: '-20', y1: T, y2: T + plotH, stroke: '#ffffff', 'stroke-opacity': '0.5', 'stroke-width': '1' });
    svg.appendChild(cross);
    function show(ev) {
      const bb = svg.getBoundingClientRect();
      const px = (ev.clientX - bb.left) / bb.width * W;
      let i = Math.floor((px - L) / step);
      i = Math.max(0, Math.min(n - 1, i));
      cross.setAttribute('x1', X(i));
      cross.setAttribute('x2', X(i));
      const p = pts[i];
      readout.textContent = p.d + '   O ' + money(p.o) + '  H ' + money(p.h) + '  L ' + money(p.l) + '  C ' + money(p.c);
    }
    svg.addEventListener('pointermove', show);
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', function () {
      cross.setAttribute('x1', '-20');
      cross.setAttribute('x2', '-20');
      readout.textContent = rest;
    });
    box.appendChild(svg);
    return { box: box };
  }

  function watchLive(box, onFail) {
    setTimeout(function () {
      if (box.querySelector && !box.querySelector('iframe')) onFail();
    }, 8000);
  }

  function buildChart(c0) {
    const inrView = useInrFor(c0.currency, c0.rate);
    const c = inrView ? scaleChart(c0) : c0;
    const line = c.points && c.points.length >= 5 ? buildLine(c) : null;
    const card = document.createElement('div');
    card.className = 'chart';
    const head = document.createElement('div');
    head.className = 'ct';
    const name = document.createElement('span');
    name.textContent = c.title + (c.symbol && c.symbol !== c.title ? ' (' + c.symbol + ')' : '') + (line ? ' - last 90 days' : '');
    head.appendChild(name);
    if (line) {
      const pct = document.createElement('b');
      pct.style.color = line.color;
      pct.textContent = (line.up ? '+' : '') + line.chg.toFixed(1) + '%';
      head.appendChild(pct);
    }
    card.appendChild(head);
    const candles = c.points && c.points.length >= 5 && c.points.every(function (p) { return typeof p.h === 'number'; }) ? buildCandles(c) : null;
    const note = document.createElement('div');
    note.className = 'note';
    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    const views = [];
    if (c.tv && c.live !== 'no') views.push({ name: 'Live chart', box: document.createElement('div'), live: true });
    if (candles) views.push({ name: 'Candles', box: candles.box });
    if (line) views.push({ name: 'Simple line', box: line.box });
    const liveFirst = views.length > 0 && views[0].live && c.live === 'yes' && !inrView;
    if (liveFirst && views.length > 1) note.textContent = 'Chart shows an error message? Click Candles.';
    let current = -1;
    function pick(i) {
      current = i;
      views.forEach(function (v, k) {
        v.box.style.display = k === i ? 'block' : 'none';
        v.btn.className = k === i ? 'on' : '';
        // the live widget is only created when it is first shown, so it gets a proper size
        if (k === i && v.live && !v.started) { v.started = true; v.box.appendChild(buildLive(c.tv)); }
      });
    }
    views.forEach(function (v, k) {
      v.btn = document.createElement('button');
      v.btn.textContent = v.name;
      v.btn.addEventListener('click', function () { pick(k); });
      if (views.length > 1) tabs.appendChild(v.btn);
    });
    if (c.tv) {
      const ext = document.createElement('a');
      ext.className = 'ext';
      ext.href = 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(c.tv);
      ext.target = '_blank';
      ext.rel = 'noopener nofollow';
      ext.textContent = 'Open full live chart';
      tabs.appendChild(ext);
    }
    card.appendChild(tabs);
    card.appendChild(note);
    views.forEach(function (v) { card.appendChild(v.box); });
    if (views.length) pick(liveFirst ? 0 : (views[0].live ? Math.min(1, views.length - 1) : 0));
    if (liveFirst) {
      // if TradingView has not drawn anything after a few seconds, say so and show our own chart
      watchLive(views[0].box, function () {
        if (current !== 0) return;
        note.textContent = 'The live chart is not loading here (TradingView may be blocked by your network or an ad blocker).' + (views.length > 1 ? ' Showing our own chart instead; you can still try the Live chart tab.' : '');
        if (views.length > 1) pick(1); else views[0].box.style.display = 'none';
      });
    }
    return card;
  }

  const RUPEE = String.fromCharCode(8377);
  function curSym(cur) { return cur === 'USD' ? '$' : cur === 'INR' ? RUPEE : (cur ? cur + ' ' : ''); }
  function moneyFmt(v, cur) {
    return curSym(cur) + v.toLocaleString(cur === 'INR' ? 'en-IN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function bigFmt(v, cur) {
    const s = curSym(cur);
    if (v >= 1e12) return s + (v / 1e12).toFixed(2) + 'T';
    if (v >= 1e9) return s + (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return s + (v / 1e6).toFixed(2) + 'M';
    return s + v.toLocaleString('en-US');
  }
  function statCard(label, value) {
    const c = document.createElement('div');
    c.className = 'sc';
    const l = document.createElement('div');
    l.className = 'sl';
    l.textContent = label;
    const v = document.createElement('div');
    v.className = 'sv';
    v.textContent = value;
    c.appendChild(l);
    c.appendChild(v);
    return c;
  }
  const isNum = function (x) { return typeof x === 'number' && isFinite(x); };

  // Stat tabs: 52-week high/low, P/E, market cap, beta, then the price card with open / previous close / day high / day low.
  function bigInr(v) {
    if (v >= 1e12) return RUPEE + (v / 1e12).toFixed(2) + ' Lakh Cr';
    if (v >= 1e7) return RUPEE + Math.round(v / 1e7).toLocaleString('en-IN') + ' Cr';
    return RUPEE + Math.round(v).toLocaleString('en-IN');
  }

  // Stat tabs: 52-week high/low, P/E, market cap, beta, then the price card with open / previous close / day high / day low.
  // US-dollar assets are shown in rupees (using the live USD/INR rate); a button switches to dollars.
  function buildStats(st, withToggle) {
    const wrap = document.createElement('div');
    wrap.className = 'stats';
    const inr = useInrFor(st.currency, st.rate);
    const cur = inr ? 'INR' : (st.currency || '');
    const k = inr ? st.rate : 1;
    const m = function (v) { return moneyFmt(v * k, cur); };
    const top = document.createElement('div');
    top.className = 'statrow';
    const items = [
      ['52W HIGH', isNum(st.wk_high) ? m(st.wk_high) : null],
      ['52W LOW', isNum(st.wk_low) ? m(st.wk_low) : null],
      ['P/E RATIO', isNum(st.pe) ? st.pe.toFixed(1) + 'x' : null],
      ['MARKET CAP', isNum(st.market_cap) ? (st.currency === 'INR' ? bigInr(st.market_cap) : (inr ? bigInr(st.market_cap * k) : bigFmt(st.market_cap, st.currency || 'USD'))) : null],
      ['BETA', isNum(st.beta) ? st.beta.toFixed(2) : null]
    ];
    items.forEach(function (it) {
      if (it[1] !== null) top.appendChild(statCard(it[0], it[1]));
      else if (st.equity) top.appendChild(statCard(it[0], 'N/A'));
    });
    if (top.children.length) wrap.appendChild(top);
    if (st.equity && st.metrics_note && (!isNum(st.pe) || !isNum(st.market_cap) || !isNum(st.beta))) {
      const why = document.createElement('div');
      why.className = 'note';
      why.textContent = 'P/E, market cap or beta not available right now: ' + String(st.metrics_note).slice(0, 220);
      wrap.appendChild(why);
    }

    const card = document.createElement('div');
    card.className = 'pricecard';
    const head = document.createElement('div');
    head.className = 'ptop';
    const badge = document.createElement('div');
    badge.className = 'badge';
    badge.textContent = String(st.symbol || '?').charAt(0).toUpperCase();
    const who = document.createElement('div');
    const tk = document.createElement('div');
    tk.className = 'tk';
    tk.textContent = st.symbol || '';
    const cn = document.createElement('div');
    cn.className = 'cn';
    cn.textContent = st.name || '';
    who.appendChild(tk);
    who.appendChild(cn);
    head.appendChild(badge);
    head.appendChild(who);
    if (withToggle && st.currency === 'USD' && isNum(st.rate)) {
      const sw = document.createElement('button');
      sw.className = 'cur';
      sw.textContent = inr ? 'Show in $ USD' : 'Show in ' + RUPEE + ' INR';
      sw.addEventListener('click', function () {
        inrMode = !inrMode;
        if (side.curCharts) showSide(side.showingFor, side.curCharts, side.curNews);
      });
      head.appendChild(sw);
    }
    card.appendChild(head);
    const big = document.createElement('div');
    big.className = 'big';
    big.textContent = isNum(st.price) ? m(st.price) : '';
    card.appendChild(big);
    if (isNum(st.change) || isNum(st.change_pct)) {
      const up = (isNum(st.change) ? st.change : st.change_pct) >= 0;
      const chg = document.createElement('span');
      chg.className = 'chg ' + (up ? 'up' : 'down');
      chg.textContent = (isNum(st.change) ? (up ? '+' : '') + (st.change * k).toFixed(2) + '   ' : '') + (isNum(st.change_pct) ? (st.change_pct >= 0 ? '+' : '') + st.change_pct.toFixed(2) + '%' : '');
      card.appendChild(chg);
    }
    if (inr && isNum(st.price)) {
      const usd = document.createElement('div');
      usd.className = 'inr';
      usd.textContent = moneyFmt(st.price, 'USD') + '   |   1 USD = ' + RUPEE + st.rate.toFixed(2);
      card.appendChild(usd);
    } else if (isNum(st.inr)) {
      const note = document.createElement('div');
      note.className = 'inr';
      note.textContent = 'about ' + RUPEE + Math.round(st.inr).toLocaleString('en-IN');
      card.appendChild(note);
    }
    const mini = document.createElement('div');
    mini.className = 'mini';
    [['OPEN', st.open], ['PREV CLOSE', st.prev_close], ['DAY HIGH', st.day_high], ['DAY LOW', st.day_low]].forEach(function (it) {
      if (isNum(it[1])) mini.appendChild(statCard(it[0], m(it[1])));
    });
    if (mini.children.length) card.appendChild(mini);
    wrap.appendChild(card);
    return wrap;
  }

  // Same chart data, but every price multiplied by the USD/INR rate.
  function scaleChart(c) {
    const k = c.rate;
    const sc = function (x) { return typeof x === 'number' ? x * k : undefined; };
    return Object.assign({}, c, {
      currency: 'INR',
      points: (c.points || []).map(function (p) { return { d: p.d, o: sc(p.o), h: sc(p.h), l: sc(p.l), c: sc(p.c), v: p.v }; }),
      current: c.current ? { price: c.current.price * k, date: c.current.date, inr: null } : null
    });
  }

  function priceText(c, v) {
    return c.currency === 'INR' ? moneyFmt(v, 'INR') : money(v) + (c.currency ? ' ' + c.currency : '');
  }

  function addCharts(el, charts) {
    for (const c of charts) {
      try { if (c.stats) el.appendChild(buildStats(c.stats, el === side)); } catch (e) { /* stats are optional */ }
      try { el.appendChild(buildChart(c)); } catch (e) { /* a chart problem must never hide the answer */ }
    }
  }

  function safeUrl(u) { return typeof u === 'string' && /^https?:[/][/]/.test(u) ? u : null; }

  // "Market news" list under the chart: headline link, source, sentiment, short summary.
  function buildNews(groups) {
    const wrap = document.createElement('div');
    wrap.className = 'newsbox';
    groups.forEach(function (g) {
      const h = document.createElement('div');
      h.className = 'nh';
      h.textContent = 'Market news: ' + g.title;
      wrap.appendChild(h);
      g.items.forEach(function (it) {
        const row = document.createElement('div');
        row.className = 'ni';
        const url = safeUrl(it.url);
        const t = document.createElement(url ? 'a' : 'div');
        t.className = 'nt';
        t.textContent = it.title;
        if (url) { t.href = url; t.target = '_blank'; t.rel = 'noopener nofollow'; }
        row.appendChild(t);
        const m = document.createElement('div');
        m.className = 'nm';
        const parts = [it.source, it.date].filter(Boolean);
        const lbl = document.createElement('span');
        lbl.className = 'lbl ' + (it.label === 'Positive' ? 'pos' : it.label === 'Negative' ? 'neg' : 'neu');
        lbl.textContent = 'Sentiment: ' + it.label;
        m.appendChild(lbl);
        const rest = document.createElement('span');
        rest.textContent = parts.length ? '   |   ' + parts.join('   |   ') : '';
        m.appendChild(rest);
        row.appendChild(m);
        if (it.summary) {
          const sm = document.createElement('div');
          sm.className = 'ns';
          sm.textContent = it.summary;
          row.appendChild(sm);
        }
        wrap.appendChild(row);
      });
    });
    return wrap;
  }

  function wideScreen() {
    return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(min-width: 900px)').matches;
  }

  // Wide screens: chart and news sit in the right-hand panel. Phones: they sit inside the answer.
  function showSide(el, charts, news) {
    side.textContent = '';
    side.curCharts = charts;
    side.curNews = news;
    addCharts(side, charts || []);
    if (news && news.length) side.appendChild(buildNews(news));
    if (!(charts && charts.length) && !(news && news.length)) {
      const empty = document.createElement('div');
      empty.className = 'note';
      empty.textContent = 'No chart for this answer.';
      side.appendChild(empty);
    }
    side.scrollTop = 0;
    side.showingFor = el;
  }

  // Shows text line by line; lines like "1. CURRENT PRICE" become coloured headings.
  function fillBot(el, text, charts, news) {
    el.textContent = '';
    el.className = 'msg bot';
    const lines = text.split(String.fromCharCode(10));
    const hasCharts = Array.isArray(charts) && charts.length > 0;
    const hasNews = Array.isArray(news) && news.length > 0;
    const sideMode = Array.isArray(charts) && wideScreen();
    let at = lines.indexOf('');
    if (at < 1 || at > 3) at = 0;
    if (hasCharts && !sideMode) el.classList.add('wide');
    let placed = false;
    for (let i = 0; i < lines.length; i++) {
      if (hasCharts && !sideMode && !placed && i === at) { addCharts(el, charts); placed = true; }
      const row = document.createElement('div');
      const hm = lines[i].trim().match(HEAD_RE);
      row.className = hm ? 'h' : 'line';
      row.textContent = hm ? (HEADS.indexOf(hm[2].toUpperCase()) + 1) + '. ' + hm[2].toUpperCase() : lines[i];
      el.appendChild(row);
    }
    if (hasCharts && !sideMode && !placed) addCharts(el, charts);
    if (hasNews && !sideMode) el.appendChild(buildNews(news));
    if (sideMode) {
      el.setAttribute('data-chart', '1');
      showSide(el, charts, news);
      // clicking an older answer brings its chart and news back
      el.addEventListener('click', function () {
        if (wideScreen() && side.showingFor !== el) showSide(el, charts, news);
      });
    }
    scrollDown();
  }

  function addLoading() {
    const d = document.createElement('div');
    d.className = 'msg bot typing';
    const dots = document.createElement('span');
    dots.className = 'dots';
    dots.innerHTML = '<i></i><i></i><i></i>';
    const label = document.createElement('span');
    label.textContent = 'Fetching live data and thinking...';
    d.appendChild(dots);
    d.appendChild(label);
    chat.appendChild(d);
    scrollDown();
    return d;
  }

  async function ask() {
    const text = input.value.trim();
    if (!text || send.disabled) return;
    input.value = '';
    if (main.classList.contains('landing')) { main.classList.remove('landing'); main.classList.add('chatting'); }
    addUser(text);
    send.disabled = true;
    const wait = addLoading();
    try {
      const res = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: history.slice(-6) })
      });
      const data = await res.json();
      fillBot(wait, data.reply || data.error || 'No reply', data.charts, data.news);
      if (data.chart_note) {
        const note = document.createElement('div');
        note.className = 'note';
        note.textContent = data.chart_note;
        wait.appendChild(note);
      }
      if (data.reply) {
        history.push({ role: 'user', content: text });
        history.push({ role: 'assistant', content: data.reply });
      }
    } catch (e) {
      fillBot(wait, 'Network error: ' + e.message);
    }
    send.disabled = false;
    input.focus();
  }

  send.addEventListener('click', ask);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(); });
</script>
</body>
</html>`;

// =====================================================================
// STEP 2: DATA SOURCES (prices + news). Keys come from Cloudflare secrets.
// =====================================================================

const enc = encodeURIComponent;
const numOrNull = (x) => { const v = typeof x === 'string' ? parseFloat(x) : x; return typeof v === 'number' && isFinite(v) ? v : null; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Calls a web address, measures time, never throws.
async function timedFetch(url, opts = {}, timeoutMs = 10000) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
    const ms = Date.now() - t0;
    let body = null;
    try { body = JSON.parse(await res.text()); } catch (e) { body = null; }
    return { httpStatus: res.status, ms, body };
  } catch (e) {
    return { httpStatus: 0, ms: Date.now() - t0, body: null, netError: e.message };
  }
}

// Turns a raw reply into a tidy result: { source, ok, status, ms, error, summary, data }
function finish(source, r, check, extract) {
  const out = { source, ok: false, status: r.httpStatus, ms: r.ms, error: null, summary: '', data: null };
  if (r.netError) { out.error = 'Network error: ' + r.netError; return out; }
  const err = check(r);
  if (err) { out.error = err; return out; }
  try {
    const [data, summary] = extract(r.body);
    out.data = data; out.summary = summary; out.ok = true;
  } catch (e) {
    out.error = 'Unexpected response format: ' + e.message;
  }
  return out;
}

function missing(source, secretName) {
  return { source, ok: false, status: 0, ms: 0, error: 'Missing secret ' + secretName + ' in Cloudflare', summary: '', data: null };
}

// "RELIANCE:NSE", "RELIANCE.NS", "AAPL" -> { symbol, exchange }
function parseSymbol(input) {
  let s = input.trim().toUpperCase();
  let exchange = null;
  const m = s.match(/^(.+)\.(NS|NSE|BO|BSE)$/);
  if (s.includes(':')) { const parts = s.split(':'); s = parts[0]; exchange = parts[1] || null; }
  else if (m) { s = m[1]; exchange = m[2].startsWith('N') ? 'NSE' : 'BSE'; }
  return { symbol: s, exchange };
}
function finnhubSymbol(p) {
  const suffix = { NSE: '.NS', BSE: '.BO', LSE: '.L', HKEX: '.HK' }[p.exchange];
  return suffix ? p.symbol + suffix : p.symbol;
}
const tdErr = (r) => (r.httpStatus !== 200 || !r.body || r.body.status === 'error')
  ? (r.body && r.body.message) || ('HTTP ' + r.httpStatus) : null;

// ---------- PRICES ----------
async function tdQuote(env, p) {
  const name = 'Twelve Data: current price';
  if (!env.TWELVE_DATA_KEY) return missing(name, 'TWELVE_DATA_KEY');
  let u = `https://api.twelvedata.com/quote?symbol=${enc(p.symbol)}&apikey=${env.TWELVE_DATA_KEY}`;
  if (p.exchange) u += `&exchange=${enc(p.exchange)}`;
  const r = await timedFetch(u);
  return finish(name, r, (r) => tdErr(r) || (r.body.close ? null : 'No price in response'), (b) => {
    const w = b.fifty_two_week || {};
    const d = { symbol: b.symbol, name: b.name, price: Number(b.close), currency: b.currency, date: b.datetime, change_percent: b.percent_change, exchange: b.exchange,
      open: numOrNull(b.open), high: numOrNull(b.high), low: numOrNull(b.low), prev_close: numOrNull(b.previous_close), change: numOrNull(b.change), change_pct: numOrNull(b.percent_change), wk_high: numOrNull(w.high), wk_low: numOrNull(w.low) };
    return [d, `${d.name || d.symbol}: ${d.price} ${d.currency || ''} (${d.date})`];
  });
}

async function fhQuote(env, p) {
  const name = 'Finnhub: current price';
  if (!env.FINNHUB_KEY) return missing(name, 'FINNHUB_KEY');
  const r = await timedFetch(`https://finnhub.io/api/v1/quote?symbol=${enc(finnhubSymbol(p))}&token=${env.FINNHUB_KEY}`);
  return finish(name, r,
    (r) => r.httpStatus !== 200 ? ((r.body && r.body.error) || 'HTTP ' + r.httpStatus)
      : (!r.body || !r.body.c ? 'No data for this symbol (free Finnhub mostly covers US stocks)' : null),
    (b) => {
      const d = { symbol: p.symbol, price: b.c, change_percent: b.dp, high: b.h, low: b.l, open: b.o, previous_close: b.pc, prev_close: numOrNull(b.pc), change: numOrNull(b.d), change_pct: numOrNull(b.dp), date: new Date(b.t * 1000).toISOString().slice(0, 10) };
      return [d, `${p.symbol}: ${d.price} (${d.date})`];
    });
}

async function tdHistory(env, p) {
  const name = 'Twelve Data: 90-day history';
  if (!env.TWELVE_DATA_KEY) return missing(name, 'TWELVE_DATA_KEY');
  let u = `https://api.twelvedata.com/time_series?symbol=${enc(p.symbol)}&interval=1day&outputsize=90&apikey=${env.TWELVE_DATA_KEY}`;
  if (p.exchange) u += `&exchange=${enc(p.exchange)}`;
  const r = await timedFetch(u);
  return finish(name, r, (r) => tdErr(r) || (Array.isArray(r.body.values) && r.body.values.length ? null : 'No history returned'), (b) => {
    const values = last90(b.values.map((v) => ({ date: v.datetime, open: +v.open, high: +v.high, low: +v.low, close: +v.close, volume: +v.volume })));
    return [{ count: values.length, values }, `${values.length} days, latest ${values[0].date}, close ${values[0].close}`];
  });
}

// Tries the main price source, then the backup.
async function runChain(fns, env, p, cache) {
  const attempts = [];
  for (const fn of fns) {
    const r = await fn(env, p, cache);
    attempts.push(r);
    if (r.ok) return { result: r, attempts };
  }
  return { result: null, attempts };
}

// US stocks: Twelve Data -> Finnhub -> Yahoo. Gold/crypto/currencies: Twelve Data -> Yahoo. India, futures, indices, yields: Yahoo.
function fetchPrice(env, p, cache) {
  if (goesToYahooFirst(p)) return runChain([yfPrice], env, p, cache);
  if (p.symbol.includes('/')) return runChain([tdQuote, yfPrice], env, p, cache);
  return runChain([tdQuote, fhQuote, yfPrice], env, p, cache);
}
function fetchHistory(env, p, cache) {
  if (goesToYahooFirst(p)) return runChain([yfHistory], env, p, cache);
  return runChain([tdHistory, yfHistory], env, p, cache);
}

// Looks up a company name (e.g. "Apple") and returns a likely symbol.
async function tdSearch(env, text) {
  if (!env.TWELVE_DATA_KEY) return null;
  const r = await timedFetch(`https://api.twelvedata.com/symbol_search?symbol=${enc(text)}&outputsize=10&apikey=${env.TWELVE_DATA_KEY}`);
  const list = r.body && Array.isArray(r.body.data) ? r.body.data : [];
  const best = list.find((x) => x.country === 'United States') || list[0];
  return best ? { symbol: best.symbol, exchange: best.country === 'United States' ? null : best.exchange, name: best.instrument_name } : null;
}

// ---------- YAHOO FINANCE (free, no key, UNOFFICIAL): India NSE/BSE, metals, crypto, ETFs, indices, bond yields ----------
const YF_HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; StockChatbot/1.0)', Accept: 'application/json' };
const METAL_PAIRS = { 'XAU/USD': 'GC=F', 'XAG/USD': 'SI=F', 'XPT/USD': 'PL=F', 'XPD/USD': 'PA=F' };
const CRYPTO_BASES = ['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'ADA', 'BNB', 'LTC', 'DOT', 'AVAX', 'MATIC', 'SHIB', 'TRX', 'LINK', 'USDT', 'USDC'];

// Symbols that Twelve Data's free plan cannot do, so we go straight to Yahoo.
function goesToYahooFirst(p) { return !!p.exchange || /[=^]/.test(p.symbol) || /^[A-Z0-9]{2,10}-[A-Z]{3,4}$/.test(p.symbol); }

// Converts our symbol style to Yahoo's style (SUZLON:NSE -> SUZLON.NS, XAU/USD -> GC=F, BTC/USD -> BTC-USD).
function yahooSymbol(p) {
  const s = p.symbol;
  if (s.includes('/')) {
    if (METAL_PAIRS[s]) return METAL_PAIRS[s];
    const parts = s.split('/');
    return CRYPTO_BASES.includes(parts[0]) ? parts[0] + '-' + parts[1] : parts[0] + parts[1] + '=X';
  }
  const suffix = { NSE: '.NS', BSE: '.BO' }[p.exchange];
  return suffix ? s + suffix : s;
}

async function yfChart(p, cache) {
  const ys = yahooSymbol(p);
  if (cache && cache[ys]) return { ...cache[ys], ms: 0 };      // already fetched during this request
  const r = await timedFetch(`https://query1.finance.yahoo.com/v8/finance/chart/${enc(ys)}?range=3mo&interval=1d`, { headers: YF_HEADERS });
  if (cache && r.httpStatus === 200) cache[ys] = r;
  return r;
}
function yfErr(r) {
  if (r.httpStatus !== 200) {
    const e = r.body && r.body.chart && r.body.chart.error;
    return (e && e.description) || ('HTTP ' + r.httpStatus + (r.httpStatus === 429 || r.httpStatus === 403 ? ' (Yahoo is rate-limiting or blocking this request)' : ''));
  }
  const res = r.body && r.body.chart && r.body.chart.result && r.body.chart.result[0];
  return res && res.meta && typeof res.meta.regularMarketPrice === 'number' ? null : 'No data for this symbol';
}

async function yfPrice(env, p, cache) {
  const r = await yfChart(p, cache);
  return finish('Yahoo Finance: current price', r, yfErr, (b) => {
    const res = b.chart.result[0], m = res.meta;
    const q0 = ((res.indicators || {}).quote || [{}])[0];
    const cl = q0.close || [];
    let last = -1, before = -1;
    for (let i = cl.length - 1; i >= 0; i--) { if (typeof cl[i] === 'number') { if (last < 0) last = i; else { before = i; break; } } }
    const prev = before >= 0 ? cl[before] : null;
    const chg = prev ? +(((m.regularMarketPrice / prev) - 1) * 100).toFixed(2) : null;
    const d = { symbol: m.symbol, name: m.longName || m.shortName || m.symbol, price: m.regularMarketPrice, currency: m.currency, date: new Date(m.regularMarketTime * 1000).toISOString().slice(0, 10), change_percent: chg, exchange: m.fullExchangeName || m.exchangeName,
      open: last >= 0 ? numOrNull((q0.open || [])[last]) : null, high: numOrNull(m.regularMarketDayHigh), low: numOrNull(m.regularMarketDayLow), prev_close: prev, change: prev ? +(m.regularMarketPrice - prev).toFixed(2) : null, change_pct: chg,
      wk_high: numOrNull(m.fiftyTwoWeekHigh), wk_low: numOrNull(m.fiftyTwoWeekLow) };
    return [d, `${d.name}: ${d.price} ${d.currency || ''} (${d.date})`];
  });
}

async function yfHistory(env, p, cache) {
  const r = await yfChart(p, cache);
  return finish('Yahoo Finance: 90-day history', r, (r) => yfErr(r), (b) => {
    const res = b.chart.result[0];
    const ts = res.timestamp || [];
    const q = ((res.indicators || {}).quote || [{}])[0];
    const values = [];
    for (let i = 0; i < ts.length; i++) {
      if (typeof (q.close || [])[i] === 'number') values.push({ date: new Date(ts[i] * 1000).toISOString().slice(0, 10), open: q.open[i], high: q.high[i], low: q.low[i], close: q.close[i], volume: q.volume ? q.volume[i] : null });
    }
    if (values.length < 5) throw new Error('only ' + values.length + ' days of history');
    values.reverse();                                            // newest first, like Twelve Data
    const v90 = last90(values);
    return [{ count: v90.length, values: v90 }, `${v90.length} days, latest ${v90[0].date}, close ${v90[0].close}`];
  });
}

// Finds symbols from a name: "Suzlon" -> SUZLON.NS, "copper" -> HG=F ...
async function yfSearch(text) {
  const r = await timedFetch(`https://query1.finance.yahoo.com/v1/finance/search?q=${enc(text)}&quotesCount=6&newsCount=0`, { headers: YF_HEADERS });
  const list = r.body && Array.isArray(r.body.quotes) ? r.body.quotes : [];
  return {
    ms: r.ms, status: r.httpStatus,
    error: r.netError || (r.httpStatus !== 200 ? 'HTTP ' + r.httpStatus : null),
    matches: list.filter((x) => x.symbol).slice(0, 6).map((x) => ({ symbol: x.symbol, name: x.shortname || x.longname || x.symbol, exchange: x.exchDisp || x.exchange, type: x.quoteType })),
  };
}

// ---- Yahoo "key statistics" (P/E, market cap, beta) for Indian stocks, and a backup for US stocks ----
// Yahoo needs a session cookie + "crumb" for this data; we fetch both once and reuse them for a while.
let yfAuth = null;
async function yfGetAuth(force) {
  if (!force && yfAuth && Date.now() - yfAuth.at < 25 * 60000) return yfAuth;
  const ua = YF_HEADERS['User-Agent'];
  const r1 = await fetch('https://fc.yahoo.com', { headers: { 'User-Agent': ua }, redirect: 'manual', signal: AbortSignal.timeout(8000) });
  const raw = typeof r1.headers.getSetCookie === 'function' ? r1.headers.getSetCookie() : [r1.headers.get('set-cookie') || ''];
  const cookie = raw.map((c) => String(c).split(';')[0]).filter(Boolean).join('; ');
  if (!cookie) throw new Error('Yahoo did not give a session cookie');
  const r2 = await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', { headers: { 'User-Agent': ua, Cookie: cookie }, signal: AbortSignal.timeout(8000) });
  const crumb = (await r2.text()).trim();
  if (!r2.ok || !crumb || crumb.length > 40 || /[<{ ]/.test(crumb)) throw new Error('Yahoo refused the session key (HTTP ' + r2.status + ')');
  yfAuth = { crumb, cookie, at: Date.now() };
  return yfAuth;
}

async function yfFundamentals(env, p) {
  const name = 'Yahoo Finance: key metrics';
  const t0 = Date.now();
  try {
    const ys = yahooSymbol(p);
    let auth = await yfGetAuth(false);
    const call = (a) => timedFetch(`https://query1.finance.yahoo.com/v10/finance/quoteSummary/${enc(ys)}?modules=summaryDetail,defaultKeyStatistics&crumb=${enc(a.crumb)}`, { headers: { ...YF_HEADERS, Cookie: a.cookie } });
    let r = await call(auth);
    if (r.httpStatus === 401 || r.httpStatus === 403) { auth = await yfGetAuth(true); r = await call(auth); }   // session expired: get a new one once
    return finish(name, r,
      (r) => r.httpStatus !== 200 ? ((r.body && r.body.finance && r.body.finance.error && r.body.finance.error.description) || 'HTTP ' + r.httpStatus)
        : (r.body && r.body.quoteSummary && r.body.quoteSummary.result && r.body.quoteSummary.result[0] ? null : 'No data for this symbol'),
      (b) => {
        const res = b.quoteSummary.result[0];
        const sd = res.summaryDetail || {}, ks = res.defaultKeyStatistics || {};
        const raw = (x) => (x && typeof x === 'object' ? x.raw : x);
        const beta = numOrNull(raw(sd.beta)) ?? numOrNull(raw(ks.beta));
        const d = { pe: numOrNull(raw(sd.trailingPE)), market_cap: numOrNull(raw(sd.marketCap)), beta, wk_high: numOrNull(raw(sd.fiftyTwoWeekHigh)), wk_low: numOrNull(raw(sd.fiftyTwoWeekLow)) };
        return [d, `P/E ${d.pe}, market cap ${d.market_cap}, beta ${d.beta}`];
      });
  } catch (e) {
    return { source: name, ok: false, status: 0, ms: Date.now() - t0, error: e.message, summary: '', data: null };
  }
}

// Starts the P/E / market cap / beta lookup in the background: Finnhub first for US stocks, Yahoo for Indian stocks and as a backup.
function loadMetrics(env, p, key, steps, state) {
  if (state.pendingMetrics[key]) return;
  const isIndia = p.exchange === 'NSE' || p.exchange === 'BSE';
  const isUS = !p.exchange && !goesToYahooFirst(p) && !p.symbol.includes('/');
  if (!isIndia && !isUS) return;
  state.pendingMetrics[key] = (async () => {
    const errs = [];
    if (isUS) {
      const mr = await fhMetrics(env, p);
      logResult(steps, mr);
      if (mr.ok) {
        const d = mr.data;
        state.metrics[key] = { pe: d.pe, beta: d.beta, wk_high: d.wk_high, wk_low: d.wk_low, market_cap: d.market_cap_musd != null ? d.market_cap_musd * 1e6 : null };
        return;
      }
      errs.push(`${mr.source}: ${mr.error}`);
    }
    const yr = await yfFundamentals(env, p);
    logResult(steps, yr);
    if (yr.ok) { state.metrics[key] = yr.data; return; }
    errs.push(`${yr.source}: ${yr.error}`);
    state.metricsErr[key] = errs.join(' | ');
  })().catch((e) => { state.metricsErr[key] = e.message; });
}

// P/E, market cap and beta (Finnhub free "basic financials", US stocks).
async function fhMetrics(env, p) {
  const name = 'Finnhub: key metrics';
  if (!env.FINNHUB_KEY) return missing(name, 'FINNHUB_KEY');
  const r = await timedFetch(`https://finnhub.io/api/v1/stock/metric?symbol=${enc(p.symbol)}&metric=all&token=${env.FINNHUB_KEY}`);
  return finish(name, r,
    (r) => r.httpStatus !== 200 ? ((r.body && r.body.error) || 'HTTP ' + r.httpStatus) : (r.body && r.body.metric && Object.keys(r.body.metric).length ? null : 'No metrics for this symbol'),
    (b) => {
      const m = b.metric;
      const d = { pe: numOrNull(m.peTTM ?? m.peBasicExclExtraTTM ?? m.peNormalizedAnnual), market_cap_musd: numOrNull(m.marketCapitalization), beta: numOrNull(m.beta), wk_high: numOrNull(m['52WeekHigh']), wk_low: numOrNull(m['52WeekLow']) };
      return [d, `P/E ${d.pe}, market cap ${d.market_cap_musd}M USD, beta ${d.beta}`];
    });
}

// Upcoming US IPOs (Finnhub). Indian IPOs are not covered by any free price feed.
async function fhIpos(env) {
  const name = 'Finnhub: IPO calendar';
  if (!env.FINNHUB_KEY) return missing(name, 'FINNHUB_KEY');
  const day = (d) => d.toISOString().slice(0, 10);
  const r = await timedFetch(`https://finnhub.io/api/v1/calendar/ipo?from=${day(new Date())}&to=${day(new Date(Date.now() + 60 * 86400000))}&token=${env.FINNHUB_KEY}`);
  return finish(name, r,
    (r) => r.httpStatus !== 200 ? ((r.body && r.body.error) || 'HTTP ' + r.httpStatus) : (r.body && Array.isArray(r.body.ipoCalendar) ? null : 'Unexpected response'),
    (b) => {
      const items = b.ipoCalendar.slice(0, 15).map((i) => ({ name: i.name, symbol: i.symbol, date: i.date, exchange: i.exchange, price_range: i.price, shares: i.numberOfShares, status: i.status }));
      return [items, `${items.length} upcoming IPOs in the next 60 days`];
    });
}

// ---------- NEWS ----------
async function avNews(env, p) {
  const name = 'Alpha Vantage: news + sentiment';
  if (!env.ALPHA_VANTAGE_KEY) return missing(name, 'ALPHA_VANTAGE_KEY');
  const r = await timedFetch(`https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=${enc(p.symbol)}&limit=10&apikey=${env.ALPHA_VANTAGE_KEY}`);
  return finish(name, r,
    (r) => (r.body && Array.isArray(r.body.feed) && r.body.feed.length) ? null
      : ((r.body && (r.body.Information || r.body.Note || r.body['Error Message'])) || (r.httpStatus === 200 ? 'No articles found' : 'HTTP ' + r.httpStatus)),
    (b) => {
      const items = b.feed.slice(0, 10).map((a) => {
        const t = (a.ticker_sentiment || []).find((x) => x.ticker === p.symbol);
        return { title: a.title, source: a.source, published: a.time_published, sentiment_label: t ? t.ticker_sentiment_label : a.overall_sentiment_label, sentiment_score: t ? Number(t.ticker_sentiment_score) : a.overall_sentiment_score };
      });
      return [items, `${items.length} articles; first: ${items[0].title} (${items[0].sentiment_label})`];
    });
}

async function mxNews(env, p, query) {
  const name = 'Marketaux: news + sentiment';
  if (!env.MARKETAUX_KEY) return missing(name, 'MARKETAUX_KEY');
  const r = await timedFetch(`https://api.marketaux.com/v1/news/all?${query ? 'search=' + enc(query) : 'symbols=' + enc(p.symbol)}&filter_entities=true&language=en&limit=10&published_after=${enc(new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 19))}&api_token=${env.MARKETAUX_KEY}`);
  return finish(name, r,
    (r) => (r.body && Array.isArray(r.body.data) && r.body.data.length) ? null
      : ((r.body && r.body.error && r.body.error.message) || (r.httpStatus === 200 ? 'No articles found' : 'HTTP ' + r.httpStatus)),
    (b) => {
      const items = b.data.slice(0, 10).map((a) => {
        const ents = a.entities || [];
        const e = ents.find((x) => x.symbol === p.symbol);
        const nums = ents.filter((x) => typeof x.sentiment_score === 'number');
        const score = e ? e.sentiment_score : (nums.length ? +(nums.reduce((t, x) => t + x.sentiment_score, 0) / nums.length).toFixed(2) : null);
        return { title: a.title, source: a.source, published: a.published_at, sentiment_score: score, url: a.url, summary: String(a.description || a.snippet || '').slice(0, 220) };
      });
      return [items, `${items.length} articles; first: ${items[0].title}`];
    });
}

async function fhNews(env, p) {
  const name = 'Finnhub: company news (no sentiment)';
  if (!env.FINNHUB_KEY) return missing(name, 'FINNHUB_KEY');
  const to = new Date(); const from = new Date(Date.now() - 7 * 86400000);
  const day = (d) => d.toISOString().slice(0, 10);
  const r = await timedFetch(`https://finnhub.io/api/v1/company-news?symbol=${enc(finnhubSymbol(p))}&from=${day(from)}&to=${day(to)}&token=${env.FINNHUB_KEY}`);
  return finish(name, r,
    (r) => Array.isArray(r.body) && r.body.length ? null : ((r.body && r.body.error) || (r.httpStatus === 200 ? 'No articles found' : 'HTTP ' + r.httpStatus)),
    (b) => {
      const items = b.slice(0, 10).map((a) => ({ title: a.headline, source: a.source, published: new Date(a.datetime * 1000).toISOString(), summary: (a.summary || '').slice(0, 200), url: a.url }));
      return [items, `${items.length} headlines; first: ${items[0].title}`];
    });
}

// Tries Alpha Vantage, then Marketaux, then Finnhub news.
async function fetchNews(env, p) {
  const attempts = [];
  for (const fn of [avNews, mxNews, fhNews]) {
    const r = await fn(env, p);
    attempts.push(r);
    if (r.ok) return { result: r, attempts };
  }
  return { result: null, attempts };
}

// ---------- /test PAGE (temporary: shows each source so you can confirm it works) ----------
function renderTest(input, p, rows, note) {
  const tr = rows.map((r) => `<tr><td>${esc(r.source)}</td><td class="${r.ok ? 'ok' : 'err'}">${r.ok ? 'OK' : 'ERROR'}</td><td>${r.status}</td><td>${r.ms}</td><td>${esc(r.ok ? r.summary : r.error)}</td></tr>`).join('');
  const sample = rows.map((r) => {
    let d = r.data;
    if (d && Array.isArray(d.values)) d = { count: d.count, values: d.values.slice(0, 3) };
    return { source: r.source, data: d };
  });
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Data test</title>
<style>body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;margin:0;padding:14px;background:#f4f6f8;color:#111}
h1{font-size:20px}form{display:flex;gap:8px;margin-bottom:12px}input{flex:1;font-size:16px;padding:8px;border:1px solid #cbd5e1;border-radius:8px}
button{font-size:16px;padding:8px 14px;border:0;border-radius:8px;background:#2563eb;color:#fff}
.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;background:#fff;font-size:14px}
td,th{border:1px solid #e2e8f0;padding:8px;text-align:left;vertical-align:top}th{background:#0f172a;color:#fff}
.ok{color:#15803d;font-weight:700}.err{color:#b91c1c;font-weight:700}.note{background:#fef3c7;padding:8px;border-radius:8px;margin-bottom:10px}
pre{background:#fff;border:1px solid #e2e8f0;padding:10px;overflow-x:auto;font-size:12px}</style></head><body>
<h1>Data source test: ${esc(input)}</h1>
<form method="get" action="/test"><input name="ticker" value="${esc(input)}" placeholder="AAPL, TSLA, RELIANCE:NSE or a company name"><button>Test</button></form>
${note ? `<div class="note">${esc(note)}</div>` : ''}
<div class="wrap"><table><tr><th>Source</th><th>Result</th><th>HTTP</th><th>ms</th><th>Details / error</th></tr>${tr}</table></div>
<h3>Sample data</h3><pre>${esc(JSON.stringify(sample, null, 2))}</pre>
<p><a href="/">Back to chat</a></p></body></html>`;
}

async function handleTest(url, env) {
  const input = (url.searchParams.get('ticker') || 'AAPL').trim();
  if (!/^[A-Za-z0-9.:\- &]{1,40}$/.test(input)) {
    return new Response('Please enter a ticker or company name (letters and numbers only).', { status: 400 });
  }
  let p = parseSymbol(input);
  let note = '';
  const runAll = (pp) => Promise.all([tdQuote(env, pp), fhQuote(env, pp), tdHistory(env, pp), mxNews(env, pp), fhNews(env, pp)]);
  let rows = await runAll(p);

  // If neither price source knows this symbol, treat the input as a company name and look it up.
  if (!rows[0].ok && !rows[1].ok) {
    const found = await tdSearch(env, input);
    if (found && (found.symbol !== p.symbol || found.exchange !== p.exchange)) {
      p = { symbol: found.symbol, exchange: found.exchange };
      note = `"${input}" was not found as a symbol, so I looked it up and used ${found.symbol}${found.exchange ? ' (' + found.exchange + ')' : ''} - ${found.name}.`;
      rows = await runAll(p);
    }
  }
  return new Response(renderTest(input, p, rows, note), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// =====================================================================
// STEP 3: GROQ AI (tool calling) + the 7-part prediction answer
// =====================================================================

const PRIMARY_MODEL = 'openai/gpt-oss-120b';   // Groq's current recommended model (Llama 3.3 70B was retired Aug 2026)
const FALLBACK_MODEL = 'openai/gpt-oss-20b';

const SYMBOL_HELP = 'US stocks/ETFs: AAPL, SPY. India: SUZLON.NS (NSE) or SUZLON.BO (BSE). Gold XAU/USD, silver XAG/USD, platinum XPT/USD, palladium XPD/USD. Other commodities: HG=F copper, ALI=F aluminium, HRC=F steel, CL=F crude oil. Crypto: BTC/USD. Currencies: USD/INR. Indices: ^NSEI Nifty, ^BSESN Sensex, ^GSPC S&P 500. US Treasury yields: ^IRX 13-week, ^FVX 5-year, ^TNX 10-year, ^TYX 30-year.';
const TOOLS = [
  { type: 'function', function: { name: 'search_symbol', description: 'Find the ticker symbol for any company, ETF, commodity, crypto or index from its name, e.g. "Suzlon" -> SUZLON.NS, "copper" -> HG=F. Returns several matches; pick the best one.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Name to look up' } }, required: ['query'] } } },
  { type: 'function', function: { name: 'get_current_price', description: 'Get the live (or latest) price of a stock, ETF, commodity, crypto, currency, index or bond yield. Always call this first for any price question.', parameters: { type: 'object', properties: { symbol: { type: 'string', description: SYMBOL_HELP } }, required: ['symbol'] } } },
  { type: 'function', function: { name: 'get_price_history', description: 'Get the last 90 days of daily prices, summarised: history_90d has the start and end price, change, highest and lowest close with dates, average and weekly closes.', parameters: { type: 'object', properties: { symbol: { type: 'string', description: 'Same symbol rules as get_current_price' } }, required: ['symbol'] } } },
  { type: 'function', function: { name: 'get_news', description: 'Get recent news headlines about a stock or asset, with sentiment scores where available (-1 very negative to +1 very positive).', parameters: { type: 'object', properties: { symbol: { type: 'string' }, query: { type: 'string', description: 'Company or asset name, e.g. "Reliance Industries" or "copper". Always give it for non-US assets.' } }, required: ['symbol'] } } },
  { type: 'function', function: { name: 'get_upcoming_ipos', description: 'List upcoming US IPOs for the next 60 days. Indian IPOs are not covered.', parameters: { type: 'object', properties: {} } } },
];

function systemPrompt() {
  const today = new Date().toISOString().slice(0, 10);
  return `You are a friendly assistant for people with ZERO stock market knowledge. You cover stocks (US, India NSE/BSE and others), ETFs, gold, silver, steel, aluminium, copper and other metals, crypto, IPOs, government bond yields and general investing. Today is ${today}.

Write plain text only in every answer: no markdown, no asterisks, no # symbols.

Decide the question type:
A) PREDICTION (the user asks whether something will go up or down, or asks for a forecast, target or future price, e.g. "Will X go up?", "What will X cost in 2 weeks?"): call tools, then use the 7-part format below.
B) LIVE FACT (a price, news, how X did this week, upcoming IPOs): call tools and answer in 2-5 short sentences with the live number and its date. A question that only asks for a current price or news is ALWAYS type B, even when it is short: never use the 7-part format for it. End with a one-line offer of a prediction.
HISTORY (e.g. "show the 90-day history of TCS", "how has Infosys done in the last 3 months"): call get_current_price and get_price_history, then answer in a few plain sentences from history_90d: the date range, the starting and ending price, the percentage change, the highest and lowest closing prices with their dates, the average, and a one-line summary of the trend. Say that the chart on the page shows the full 90 days up to today. No 7-part format.
A message that is only a company name or ticker (e.g. "TCS") means: show its current price (type B).

C) ANYTHING ELSE (general questions that do not name or refer to any specific stock or asset, e.g. "What is a dividend?", "How do I start investing?"): answer helpfully in simple words, kept short, no tools.

For A and B begin with ONE friendly line such as "Sure! Here's the current price for gold." or "Sure! Here's the prediction for Apple (AAPL).", then a blank line.
For two or more assets give a separate 7-part answer for each, with one or two short lines per part.
CHART RULE (strict): the page draws a price chart and a news panel automatically, but ONLY for assets whose price you fetched. So whenever the user's message names or refers to a specific stock, company, ETF, metal, crypto or index, in ANY kind of question (price, prediction, news, comparison, or a follow-up like "will it rise next week?" about the asset we were just discussing), you MUST call get_current_price AND get_price_history for it before answering. Never skip these calls, and never answer such a question from memory. If the user names two or more assets, fetch every one of them. Reuse the symbol from earlier messages for follow-ups, but fetch the data again. Never mention or draw the chart yourself, but do use the news in your reasoning.

DATA RULES
- Tools: search_symbol, get_current_price, get_price_history, get_news, get_upcoming_ipos. Call several at once. If unsure of a symbol, call search_symbol first. For non-US assets pass a news query with the name.
- Indian short forms are NSE symbols: TCS, INFY, RELIANCE, HDFCBANK, ICICIBANK, SBIN, ITC, WIPRO, MARUTI, SUNPHARMA, TATAMOTORS, BAJFINANCE (Bajaj Finance), LT (Larsen & Toubro, "L&T"). Use SYMBOL.NS, for example TCS.NS, BAJFINANCE.NS, LT.NS. When the user names an Indian company or an NSE short form and does not say US, NYSE or NASDAQ, use the NSE listing. If unsure of the symbol, call search_symbol.
- Gold and silver are in US dollars per troy ounce, copper in US dollars per pound. ALWAYS show prices in Indian rupees first, with the US dollar amount in brackets. The price tool gives price_inr and usd_inr_rate, so write for example "₹33,100 ($373.82)", and convert the target range with the same rate, for example "₹32,000 to ₹34,500 ($360 to $385)". Write rupee amounts with the symbol first and commas. Assets already priced in rupees (NSE/BSE stocks) are shown in rupees only. If the rate is missing, give the US dollar price and say the rupee conversion is unavailable.
- Indian government securities and Indian IPOs have no live data here: say so honestly and explain simply. For US Treasury yield symbols the number is the yield in percent.
- NEVER state a live price, a percentage move or recent news from memory. Use only this request's tool results. Earlier messages are only context for follow-ups; always fetch fresh data.
- If get_current_price fails: no prediction and no 7-part format. Say simply that you could not get live data and why (maybe outside the free data coverage, or misspelled). If only history or news fails, answer with what you have and lower your confidence.

7-PART FORMAT. Plain text only: no markdown, asterisks, # symbols or tables. Put each heading alone on its own line, exactly as written, then the content on the next line(s):
1. CURRENT PRICE
(live price in US dollars and Indian rupees, with its date)
2. PRICE DIRECTION
(exactly UP, DOWN or SAME for the timeframe asked)
3. TARGET RANGE
(a low to high price for the timeframe asked, default next 5-10 trading days. Use one_sigma_move_pct for the closest day count: 1 week = 5, 2 weeks = 10, 1 month = 21, 3 months = 63. Apply it around the current price, nudged toward your direction, and calculate carefully. The range must have real width, low below high; if price history is missing, say a range cannot be calculated and lower your confidence)
4. KEY REASONING
(exactly 3 short plain-English reasons from the real data: price trend, news mood, how much the price swings)
5. RISK FACTORS
(exactly 2 simple things that could make this wrong)
6. CONFIDENCE LEVEL
(LOW, MEDIUM or HIGH plus a one-line reason from the data you actually retrieved)
7. DISCLAIMER
(AI-generated, may be inaccurate, not financial advice)

Use very simple words and no jargon (no moving average, volatility or sentiment score). Keep it short for a phone.`;
}

// ---- turns 90 days of prices into a few easy numbers for the AI ----
// Keeps only the last 90 calendar days, up to today (values are newest first).
function last90(values) {
  const cutoff = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
  const kept = values.filter((v) => String(v.date).slice(0, 10) >= cutoff);
  return kept.length >= 5 ? kept : values.slice(0, 64);
}

function historyStats(values) {            // values are newest first
  const closes = values.map((v) => v.close).reverse();   // oldest first
  const n = closes.length;
  const last = closes[n - 1];
  const pct = (d) => (n > d ? +(((last / closes[n - 1 - d]) - 1) * 100).toFixed(2) : null);
  const rets = [];
  for (let i = 1; i < n; i++) rets.push(closes[i] / closes[i - 1] - 1);
  const mean = rets.reduce((a, b) => a + b, 0) / (rets.length || 1);
  const sd = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length || 1));
  const vol = sd * 100;
  const avg = (k) => +(closes.slice(-k).reduce((a, b) => a + b, 0) / Math.min(k, n)).toFixed(2);
  const sig = (d) => +(vol * Math.sqrt(d)).toFixed(2);
  const dates = values.map((v) => v.date).reverse();     // oldest first
  let hiI = 0, loI = 0;
  closes.forEach((c, i) => { if (c > closes[hiI]) hiI = i; if (c < closes[loI]) loI = i; });
  const weekly = [];
  for (let i = n - 1; i >= 0; i -= 5) weekly.push({ date: dates[i], close: closes[i] });
  weekly.reverse();
  return {
    history_90d: {
      from_date: dates[0], to_date: dates[n - 1], trading_days: n,
      start_close: closes[0], end_close: last, change_percent: pct(n - 1),
      highest_close: { price: closes[hiI], date: dates[hiI] }, lowest_close: { price: closes[loI], date: dates[loI] },
      average_close: +(closes.reduce((a, b) => a + b, 0) / n).toFixed(2),
      weekly_closes: weekly,
    },
    latest_close: last,
    change_percent: { last_5_days: pct(5), last_20_days: pct(20), last_60_days: pct(60) },
    average_last_10_days: avg(10), average_last_30_days: avg(30),
    typical_daily_swing_percent: +vol.toFixed(2),
    one_sigma_move_pct: { days_5: sig(5), days_10: sig(10), days_21: sig(21), days_63: sig(63) },
    last_5_closes_oldest_first: closes.slice(-5),
  };
}

const symKey = (p) => p.symbol + '|' + (p.exchange || '');
const cleanSym = (s) => String(s || '').trim().slice(0, 25);
const validSym = (s) => /^[A-Za-z0-9.:\-^ &\/=]{1,25}$/.test(s);

function logResult(steps, r) {
  steps.push({ step: r.source, ok: r.ok, detail: r.ok ? r.summary : r.error, ms: r.ms });
}

// ---- news (fetched once per asset per request, shared by the AI tool and the news panel) ----
function sentimentLabel(score) {
  if (typeof score !== 'number') return 'Not scored';
  return score >= 0.15 ? 'Positive' : score <= -0.15 ? 'Negative' : 'Neutral';
}

function loadNews(env, p, q, steps, state) {
  const key = symKey(p);
  if (state.newsP[key]) return state.newsP[key];
  state.newsP[key] = (async () => {
    const isUS = !goesToYahooFirst(p) && !p.symbol.includes('/');
    const topic = q || (isUS ? '' : p.symbol.split('/')[0].replace(/[=^]/g, ''));
    const [mx, fh] = await Promise.all([
      mxNews(env, p, topic),
      isUS ? fhNews(env, p) : Promise.resolve({ source: 'Finnhub: company news (skipped, not a US stock)', ok: false, error: 'Skipped for non-US assets', ms: 0, data: null }),
    ]);
    logResult(steps, mx);
    if (isUS) logResult(steps, fh);
    const articles = [];
    const seen = new Set();
    const add = (a, score) => {
      const title = String(a.title || '').slice(0, 160);
      if (!title || seen.has(title)) return;
      seen.add(title);
      articles.push({ title, source: a.source, published: a.published, sentiment_score: score, url: a.url, summary: String(a.summary || '').slice(0, 220) });
    };
    if (mx.ok) mx.data.slice(0, 6).forEach((a) => add(a, a.sentiment_score));
    if (fh.ok) fh.data.slice(0, 5).forEach((a) => add(a, null));
    const cutoff = Date.now() - 120 * 86400000;
    const recent = articles.filter((a) => !a.published || !(Date.parse(a.published) < cutoff));
    recent.sort((x, y) => (Date.parse(y.published) || 0) - (Date.parse(x.published) || 0));
    return { articles: recent, error: recent.length ? null : (articles.length ? 'Only old articles (over 4 months) were found' : [mx, fh].map((a) => `${a.source}: ${a.error}`).join(' | ')) };
  })().catch((e) => ({ articles: [], error: e.message }));
  return state.newsP[key];
}

async function buildNewsPayload(state) {
  const out = [];
  for (const key of Object.keys(state.newsP)) {
    const nb = await state.newsP[key];
    if (!nb || !nb.articles.length) continue;
    const pr = state.prices[key];
    out.push({
      title: (pr && pr.name) || key.split('|')[0],
      items: nb.articles.slice(0, 8).map((a) => ({ title: a.title, source: a.source || '', label: sentimentLabel(a.sentiment_score), date: String(a.published || '').slice(0, 10), url: a.url || '', summary: a.summary || '' })),
    });
  }
  return out;
}

// ---- US dollar -> Indian rupee rate (fetched once per request) ----
function getUsdInr(env, state, steps) {
  if (!state.fxP) {
    state.fxP = (async () => {
      const { result, attempts } = await fetchPrice(env, { symbol: 'USD/INR', exchange: null }, state.cache);
      attempts.forEach((a) => logResult(steps, Object.assign({}, a, { source: String(a.source).replace('current price', 'USD/INR rate') })));   // label the exchange-rate step clearly in the request log
      return result ? result.data.price : null;
    })().catch(() => null);
  }
  return state.fxP;
}

// ---- runs one tool the AI asked for; never throws ----
async function runTool(name, args, env, steps, state) {
  try {
    if (name === 'search_symbol') {
      const text = String(args.query || '').slice(0, 60);
      const y = await yfSearch(text);
      if (y.matches.length) {
        steps.push({ step: 'Yahoo Finance: symbol search', ok: true, detail: `${text} -> ${y.matches.map((m) => m.symbol).join(', ')}`, ms: y.ms });
        return { matches: y.matches };
      }
      steps.push({ step: 'Yahoo Finance: symbol search', ok: false, detail: y.error || `No match for "${text}"`, ms: y.ms });
      const t0 = Date.now();
      const found = await tdSearch(env, text);
      steps.push({ step: 'Twelve Data: symbol search', ok: !!found, detail: found ? `${text} -> ${found.symbol}${found.exchange ? ':' + found.exchange : ''} (${found.name})` : `No symbol found for "${text}"`, ms: Date.now() - t0 });
      return found ? { matches: [{ symbol: found.exchange ? `${found.symbol}:${found.exchange}` : found.symbol, name: found.name }] } : { error: 'No matching symbol found' };
    }

    if (name === 'get_upcoming_ipos') {
      const r = await fhIpos(env);
      logResult(steps, r);
      return r.ok ? { upcoming_us_ipos: r.data, note: 'US IPO calendar only' } : { error: 'Could not get the IPO calendar. ' + r.error };
    }

    const raw = cleanSym(args.symbol);
    if (!validSym(raw)) { steps.push({ step: name, ok: false, detail: 'Invalid symbol: ' + raw, ms: 0 }); return { error: 'Invalid symbol' }; }
    const p = parseSymbol(raw);

    if (name === 'get_current_price') {
      const needFx = !p.exchange && p.symbol !== 'USD/INR';
      const [{ result, attempts }, rate] = await Promise.all([
        fetchPrice(env, p, state.cache),
        needFx ? getUsdInr(env, state, steps) : Promise.resolve(null),
      ]);
      attempts.forEach((a) => logResult(steps, a));
      if (!result) {
        const why = attempts.map((a) => `${a.source}: ${a.error}`).join(' | ');
        state.priceError = why;
        return { error: 'Could not get a live price. ' + why };
      }
      state.gotPrice = true;
      const d = result.data;
      const key = symKey(p);
      const isUsd = needFx && (d.currency === 'USD' || !d.currency);
      const inr = isUsd && rate ? Math.round(d.price * rate) : null;
      const inrExact = isUsd && rate ? d.price * rate : null;
      state.prices[key] = { name: d.name, symbol: d.symbol || p.symbol, currency: d.currency || (isUsd ? 'USD' : ''), price: d.price, date: d.date, exchange: d.exchange, inr, rate: isUsd && rate ? rate : null,
        q: { open: d.open, high: d.high, low: d.low, prev_close: d.prev_close != null ? d.prev_close : numOrNull(d.previous_close), change: d.change, change_pct: d.change_pct != null ? d.change_pct : numOrNull(d.change_percent), wk_high: d.wk_high, wk_low: d.wk_low } };
      loadMetrics(env, p, key, steps, state);
      if (!state.histories[key] && !state.pendingHist[key]) {
        state.pendingHist[key] = fetchHistory(env, p, state.cache).then(({ result: hr, attempts: ha }) => {
          ha.forEach((a) => logResult(steps, a));
          if (hr) state.histories[key] = hr.data.values;
          else state.histErr[key] = ha.map((a) => `${a.source}: ${a.error}`).join(' | ');
        }).catch((e) => { state.histErr[key] = e.message; });
      }
      // start the news now so the news panel is ready when the answer is
      loadNews(env, p, (goesToYahooFirst(p) || p.symbol.includes('/')) ? (d.name || '') : '', steps, state);
      const out = { symbol: d.symbol || p.symbol, name: d.name || null, price: d.price, currency: d.currency || 'USD (assumed)', as_of_date: d.date, change_percent_today: d.change_percent, source: result.source };
      if (isUsd) {
        if (rate) { out.price_inr = inrExact >= 100 ? Math.round(inrExact) : +inrExact.toFixed(2); out.usd_inr_rate = +rate.toFixed(2); }
        else out.inr_note = 'USD/INR rate unavailable';
      }
      return out;
    }

    if (name === 'get_price_history') {
      const key = symKey(p);
      if (state.pendingHist[key]) await state.pendingHist[key];
      if (state.histories[key]) return historyStats(state.histories[key]);
      if (state.histErr[key]) return { error: 'Could not get price history. ' + state.histErr[key] };
      const { result, attempts } = await fetchHistory(env, p, state.cache);
      attempts.forEach((a) => logResult(steps, a));
      if (!result) {
        state.histErr[key] = attempts.map((a) => `${a.source}: ${a.error}`).join(' | ');
        return { error: 'Could not get price history. ' + state.histErr[key] };
      }
      state.histories[key] = result.data.values;
      return historyStats(result.data.values);
    }

    if (name === 'get_news') {
      const q = args.query ? String(args.query).replace(/[^A-Za-z0-9 .&-]/g, '').slice(0, 60) : '';
      const nb = await loadNews(env, p, q, steps, state);
      if (!nb.articles.length) return { error: 'No news found. ' + nb.error };
      const scored = nb.articles.filter((a) => typeof a.sentiment_score === 'number');
      return {
        article_count: nb.articles.length,
        scored_article_count: scored.length,
        average_sentiment_score: scored.length ? +(scored.reduce((a, b) => a + b.sentiment_score, 0) / scored.length).toFixed(2) : null,
        note: 'Articles with sentiment_score null have no score; judge their mood from the headline.',
        articles: nb.articles.slice(0, 6).map((a) => ({ title: a.title.slice(0, 110), source: a.source, published: a.published, sentiment_score: a.sentiment_score })),
      };
    }
    return { error: 'Unknown tool ' + name };
  } catch (e) {
    steps.push({ step: 'Tool ' + name, ok: false, detail: 'Unexpected error: ' + e.message, ms: 0 });
    return { error: 'Tool failed: ' + e.message };
  }
}

async function callGroq(env, messages, model) {
  const body = { model, messages, tools: TOOLS, tool_choice: 'auto', temperature: 0.3, max_tokens: 2200 };
  if (model.startsWith('openai/gpt-oss')) body.reasoning_effort = 'low';
  const r = await timedFetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.GROQ_KEY },
    body: JSON.stringify(body),
  }, 45000);
  r.errorText = r.netError || (r.httpStatus !== 200 ? ((r.body && r.body.error && r.body.error.message) || 'HTTP ' + r.httpStatus) : (r.body && r.body.choices && r.body.choices[0] ? null : 'Empty response from AI'));
  return r;
}
const modelGone = (r) => r.httpStatus === 404 || /decommission|does not exist|model_not_found/i.test(r.errorText || '');

const ASSET_HINT = /\b(price|rise|rises|fall|falls|go up|go down|predict|prediction|forecast|target|worth|trading|nse|bse|nifty|sensex|gold|silver|copper|aluminium|aluminum|steel|crypto|bitcoin|etf|ipo)\b/i;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let primaryBlockedUntil = 0;   // remembers for a few seconds that the main model hit its free-plan limit

// Groq says things like "Please try again in 779.999999ms" or "in 2.5s"
function retryAfterMs(text) {
  const m = String(text || '').match(/try again in ([0-9.]+)\s*(ms|s)\b/i);
  if (!m) return null;
  return m[2].toLowerCase() === 'ms' ? parseFloat(m[1]) : parseFloat(m[1]) * 1000;
}

// Calls Groq. If the free-plan token limit is hit, switches to the smaller model (it has its own limit), then waits briefly and retries.
async function askGroq(env, messages, ctx, steps) {
  if (!env.GROQ_MODEL && ctx.model === PRIMARY_MODEL && Date.now() < primaryBlockedUntil) ctx.model = FALLBACK_MODEL;
  const go = () => callGroq(env, messages, ctx.model);
  let r = await go();
  if (r.errorText && modelGone(r) && ctx.model !== FALLBACK_MODEL) {
    steps.push({ step: `Calling LLM (${ctx.model})`, ok: false, detail: r.errorText, ms: r.ms });
    ctx.model = FALLBACK_MODEL;
    r = await go();
  }
  if (r.httpStatus === 429) {
    steps.push({ step: `Calling LLM (${ctx.model})`, ok: false, detail: 'Rate limit: ' + String(r.errorText).slice(0, 200), ms: r.ms });
    if (ctx.model !== FALLBACK_MODEL) {
      primaryBlockedUntil = Date.now() + 15000;
      ctx.model = FALLBACK_MODEL;
      r = await go();
    }
    if (r.httpStatus === 429) {
      const w = retryAfterMs(r.errorText);
      if (w !== null && w <= 8000) { await sleep(w + 250); r = await go(); }
    }
  }
  return r;
}

// TradingView's free widget cannot show NSE/BSE ("only available on TradingView"); CME futures are uncertain.
function tvMode(tv) {
  if (/^(NSE|BSE|COMEX|NYMEX|CBOT|CME):/.test(tv)) return 'no';
  return 'yes';
}

// Converts our symbol into TradingView's "EXCHANGE:SYMBOL" style for the live chart widget.
function tvSymbol(p, exch) {
  const s = p.symbol;
  const ex = String(exch || '').toUpperCase();
  const MAP = {
    'XAU/USD': 'TVC:GOLD', 'XAG/USD': 'TVC:SILVER', 'XPT/USD': 'TVC:PLATINUM', 'XPD/USD': 'TVC:PALLADIUM',
    'GC=F': 'TVC:GOLD', 'SI=F': 'TVC:SILVER', 'HG=F': 'COMEX:HG1!', 'PL=F': 'NYMEX:PL1!', 'PA=F': 'NYMEX:PA1!',
    'CL=F': 'NYMEX:CL1!', 'ALI=F': 'COMEX:ALI1!', 'HRC=F': 'COMEX:HRC1!',
    '^NSEI': 'NSE:NIFTY', '^BSESN': 'BSE:SENSEX', '^GSPC': 'SP:SPX', '^IXIC': 'NASDAQ:IXIC', '^DJI': 'DJ:DJI',
    '^TNX': 'TVC:US10Y', '^FVX': 'TVC:US05Y', '^TYX': 'TVC:US30Y', '^IRX': 'TVC:US03MY',
  };
  if (MAP[s]) return MAP[s];
  if (s.includes('/')) {
    const parts = s.split('/');
    if (CRYPTO_BASES.includes(parts[0])) return 'BINANCE:' + parts[0] + (parts[1] === 'USD' ? 'USDT' : parts[1]);
    return 'FX:' + parts[0] + parts[1];
  }
  const dash = s.match(/^([A-Z0-9]{2,10})-([A-Z]{3,4})$/);
  if (dash) return 'BINANCE:' + dash[1] + (dash[2] === 'USD' ? 'USDT' : dash[2]);
  if (p.exchange === 'NSE' || ex === 'NSE') return 'NSE:' + s;
  if (p.exchange === 'BSE' || ex === 'BSE') return 'BSE:' + s;
  if (ex.includes('NASDAQ')) return 'NASDAQ:' + s;
  if (ex.includes('ARCA') || ex.includes('AMERICAN') || ex.includes('AMEX')) return 'AMEX:' + s;
  if (ex.includes('NYSE')) return 'NYSE:' + s;
  return s;   // let TradingView work it out
}

// Turns the price history the AI fetched into small chart data for the page.
function buildStats(state, key, p, pr) {
  const q = pr.q || {};
  const m = state.metrics[key] || {};
  const equity = !/[\/=^]/.test(p.symbol) && !/^[A-Z0-9]{2,10}-[A-Z]{3,4}$/.test(p.symbol);
  const prev = q.prev_close != null ? q.prev_close : null;
  return {
    equity, symbol: pr.symbol || p.symbol, name: pr.name || '', currency: pr.currency || '', price: pr.price,
    change: q.change != null ? q.change : (prev ? +(pr.price - prev).toFixed(2) : null),
    change_pct: q.change_pct != null ? q.change_pct : (prev ? +(((pr.price / prev) - 1) * 100).toFixed(2) : null),
    open: q.open != null ? q.open : null, prev_close: prev, day_high: q.high != null ? q.high : null, day_low: q.low != null ? q.low : null,
    wk_high: q.wk_high != null ? q.wk_high : (m.wk_high != null ? m.wk_high : null), wk_low: q.wk_low != null ? q.wk_low : (m.wk_low != null ? m.wk_low : null),
    pe: m.pe != null ? m.pe : null, market_cap: m.market_cap != null ? m.market_cap : null, beta: m.beta != null ? m.beta : null,
    metrics_note: equity ? (state.metricsErr[key] || null) : null,
    inr: pr.inr || null, rate: pr.rate || null,
  };
}

function buildCharts(state) {
  const out = [];
  const keys = Object.keys(Object.assign({}, state.prices, state.histories));
  for (const key of keys) {
    const vals = state.histories[key] || [];             // newest first
    const pr = state.prices[key] || null;
    const parts = key.split('|');
    const p = { symbol: parts[0], exchange: parts[1] || null };
    const num = (x) => Number(Number(x).toPrecision(6));
    let points = vals.slice(0, 90).reverse().map((v) => {
      const cl = num(v.close);
      const f = (x) => { const y = num(x); return isFinite(y) && y > 0 ? y : cl; };   // empty values become the close
      const o = f(v.open);
      const top = Math.max(o, cl), bot = Math.min(o, cl);
      let hi = Math.max(f(v.high), top), lo = Math.min(f(v.low), bot);
      if (hi > top * 1.25) hi = top;       // ignore obvious data spikes
      if (lo < bot * 0.8) lo = bot;
      return { d: v.date, o, h: hi, l: lo, c: cl, v: Math.round(Number(v.volume)) || 0 };
    });
    if (points.length < 5 || points.some((q) => !isFinite(q.c))) points = [];
    out.push({
      title: (pr && pr.name) || p.symbol,
      symbol: (pr && pr.symbol) || p.symbol,
      currency: (pr && pr.currency) || '',
      rate: (pr && pr.rate) || null,
      current: pr && typeof pr.price === 'number' ? { price: pr.price, date: pr.date, inr: pr.inr || null } : null,
      stats: pr ? buildStats(state, key, p, pr) : null,
      tv: tvSymbol(p, pr && pr.exchange),
      live: tvMode(tvSymbol(p, pr && pr.exchange)),
      points,
    });
  }
  return out;
}

// =====================================================================
// DEBUG SYSTEM: request log (last 20 questions) + live service health checks, shown at /debug
// =====================================================================
const BUILD = 'debug-v20';
const LOG_LIMIT = 20;
let MEM_LOGS = [];          // copy kept in memory (always); also saved to Cloudflare KV when a binding named LOGS exists

async function saveLog(env, entry) {
  MEM_LOGS.unshift(entry);
  MEM_LOGS = MEM_LOGS.slice(0, LOG_LIMIT);
  if (!env.LOGS) return;
  try {
    let list = [];
    try { const raw = await env.LOGS.get('recent_requests'); if (raw) list = JSON.parse(raw); } catch (e) { list = []; }
    list.unshift(entry);
    await env.LOGS.put('recent_requests', JSON.stringify(list.slice(0, LOG_LIMIT)));
  } catch (e) { /* the memory copy above still has it */ }
}

async function readLogs(env) {
  let kvList = [];
  if (env.LOGS) {
    try { const raw = await env.LOGS.get('recent_requests'); if (raw) kvList = JSON.parse(raw); } catch (e) { kvList = []; }
  }
  const seen = new Set();
  return kvList.concat(MEM_LOGS)
    .filter((e) => e && e.id && !seen.has(e.id) && seen.add(e.id))
    .sort((a, b) => String(b.time).localeCompare(String(a.time)))
    .slice(0, LOG_LIMIT);
}

// ---------- health checks ----------
async function checkGroq(env) {
  if (!env.GROQ_KEY) return missing('Groq', 'GROQ_KEY');
  const r = await timedFetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + (env.GROQ_KEY || '') } });
  const model = env.GROQ_MODEL || PRIMARY_MODEL;
  return finish('Groq', r,
    (r) => {
      if (r.httpStatus !== 200) return (r.body && r.body.error && r.body.error.message) || 'HTTP ' + r.httpStatus;
      if (!r.body || !Array.isArray(r.body.data)) return 'Unexpected response from Groq';
      const ids = r.body.data.map((m) => m.id);
      return ids.includes(model) || ids.includes(FALLBACK_MODEL) ? null : `Neither ${model} nor ${FALLBACK_MODEL} is in Groq's model list (they may have been retired). Set a GROQ_MODEL variable.`;
    },
    (b) => {
      const ids = b.data.map((m) => m.id);
      const note = ids.includes(model) ? `using ${model}` : `${model} is missing, so the app uses ${FALLBACK_MODEL}`;
      return [{ models: ids.length }, `Key works, ${ids.length} models available, ${note}`];
    });
}

async function checkSecrets(env) {
  const need = ['GROQ_KEY', 'TWELVE_DATA_KEY', 'FINNHUB_KEY', 'MARKETAUX_KEY'];
  const miss = need.filter((k) => !env[k]);
  return { ok: miss.length === 0, status: 0, ms: 0, error: 'Missing secrets: ' + miss.join(', '), summary: 'All ' + need.length + ' secrets are set (' + need.join(', ') + ')' };
}

async function checkStorage(env) {
  if (env.LOGS) return { ok: true, status: 0, ms: 0, error: '', summary: 'KV binding LOGS is connected: the request log is saved permanently' };
  return { ok: true, level: 'warn', status: 0, ms: 0, error: '', summary: 'No KV binding named LOGS: the request log is kept in memory only and may disappear when the Worker restarts' };
}

const HC_US = { symbol: 'AAPL', exchange: null };
const HC_IN = { symbol: 'TCS', exchange: 'NSE' };
// ttl = seconds between automatic re-tests while OK; errTtl = while failing (so recovery shows up quickly).
// Slow checks protect the free daily limits of Twelve Data and Marketaux.
const HEALTH_CHECKS = [
  { name: 'Secrets configured', ttl: 0, errTtl: 0, run: checkSecrets },
  { name: 'Request log storage', ttl: 0, errTtl: 0, run: checkStorage },
  { name: 'Groq (AI model)', ttl: 60, errTtl: 15, run: checkGroq },
  { name: 'Twelve Data: current price', ttl: 600, errTtl: 20, run: (env) => tdQuote(env, HC_US) },
  { name: 'Twelve Data: price history', ttl: 600, errTtl: 20, run: (env) => tdHistory(env, HC_US) },
  { name: 'Finnhub: current price', ttl: 180, errTtl: 20, run: (env) => fhQuote(env, HC_US) },
  { name: 'Finnhub: key metrics', ttl: 300, errTtl: 20, run: (env) => fhMetrics(env, HC_US) },
  { name: 'Finnhub: company news', ttl: 300, errTtl: 20, run: (env) => fhNews(env, HC_US) },
  { name: 'Marketaux: news + sentiment', ttl: 1800, errTtl: 90, run: (env) => mxNews(env, HC_US, '') },
  { name: 'Yahoo Finance: price (India)', ttl: 180, errTtl: 20, run: (env) => yfPrice(env, HC_IN, null) },
  { name: 'Yahoo Finance: symbol search', ttl: 300, errTtl: 20, run: async () => {
    const y = await yfSearch('Tata Consultancy');
    const ok = !y.error && y.matches.length > 0;
    return { ok, status: y.status, ms: y.ms, error: y.error || 'Search returned no matches', summary: ok ? y.matches.slice(0, 3).map((m) => m.symbol).join(', ') : '' };
  } },
  { name: 'Yahoo Finance: key metrics', ttl: 600, errTtl: 60, run: (env) => yfFundamentals(env, HC_IN) },
];

const HEALTH = {};       // latest result of each check
const INFLIGHT = {};     // checks running right now (so two open tabs do not double the calls)

async function runOneCheck(env, c) {
  const t0 = Date.now();
  let r;
  try { r = await c.run(env); } catch (e) { r = { ok: false, status: 0, ms: Date.now() - t0, error: 'The check itself crashed: ' + e.message, summary: '' }; }
  const row = {
    name: c.name, ok: !!r.ok, level: r.level || (r.ok ? 'ok' : 'error'),
    status: r.status || 0, ms: r.ms || 0,
    error: r.ok ? '' : String(r.error || 'Unknown error').slice(0, 300),
    summary: String(r.summary || '').slice(0, 220),
  };
  HEALTH[c.name] = { at: Date.now(), row };
  return HEALTH[c.name];
}

async function healthSnapshot(env, force) {
  const now = Date.now();
  await Promise.all(HEALTH_CHECKS.map((c) => {
    const cur = HEALTH[c.name];
    const ttl = cur && !cur.row.ok ? c.errTtl : c.ttl;
    const due = force === 'all' || force === c.name || !cur || now - cur.at >= ttl * 1000;
    if (!due) return null;
    if (!INFLIGHT[c.name]) INFLIGHT[c.name] = runOneCheck(env, c).finally(() => { delete INFLIGHT[c.name]; });
    return INFLIGHT[c.name];
  }));
  const t = Date.now();
  return HEALTH_CHECKS.map((c) => {
    const cur = HEALTH[c.name];
    const ttl = !cur.row.ok ? c.errTtl : c.ttl;
    return { ...cur.row, age_s: Math.round((t - cur.at) / 1000), ttl_s: ttl };
  });
}

function debugBlocked(url, env) {
  if (env.DEBUG_KEY && url.searchParams.get('key') !== env.DEBUG_KEY) {
    return new Response('The debug page is protected. Add ?key=YOUR_DEBUG_KEY to the address.', { status: 401 });
  }
  return null;
}

async function debugApi(url, env) {
  const force = url.searchParams.get('force') || '';
  const [health, logs] = await Promise.all([healthSnapshot(env, force), readLogs(env)]);
  return Response.json({ time: new Date().toISOString(), build: BUILD, storage: env.LOGS ? 'kv' : 'memory', health, logs }, { headers: { 'Cache-Control': 'no-store' } });
}

const DEBUG_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Debug - AI Stock Predictor</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:wght@400;500;600&display=swap">
<style>
  :root { --bg:#0b0b12; --panel:#15151f; --line:#26263a; --text:#ecedf5; --muted:#8b8ca3; --yellow:#ffd43b; --green:#19d3a2; --red:#ff6b6b; --sans:'Inter',-apple-system,'Segoe UI',Roboto,Arial,sans-serif; --serif:'Newsreader',Georgia,serif; }
  * { box-sizing: border-box; }
  body { margin: 0; background: radial-gradient(900px 360px at 50% -8%, #1c1545 0%, var(--bg) 62%); color: var(--text); font-family: var(--sans); min-height: 100vh; }
  header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; padding: 16px 22px; border-bottom: 1px solid var(--line); }
  h1 { font-family: var(--serif); font-weight: 600; font-size: 26px; margin: 0; }
  h1 span { color: var(--yellow); }
  h2 { font-size: 13px; letter-spacing: 1.2px; text-transform: uppercase; color: var(--yellow); margin: 0 0 10px; }
  a { color: #7aa7ff; text-decoration: none; }
  .ctl { margin-left: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; font-size: 13px; color: var(--muted); }
  button { font-family: var(--sans); background: #1b1b2b; color: var(--text); border: 1px solid var(--line); border-radius: 999px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
  button:hover { border-color: var(--yellow); }
  button:disabled { opacity: .5; cursor: default; }
  button.on { background: var(--yellow); border-color: var(--yellow); color: #1b1500; font-weight: 600; }
  main { max-width: 1200px; margin: 0 auto; padding: 18px 22px 40px; }
  section { margin-bottom: 28px; }
  .hint { color: var(--muted); font-size: 13px; margin: 0 0 10px; line-height: 1.5; }
  .pill { display: inline-block; border-radius: 999px; padding: 4px 12px; font-size: 13px; font-weight: 600; background: #1b1b2b; border: 1px solid var(--line); }
  .pill.good { color: var(--green); border-color: #1d5a4c; }
  .pill.bad { color: var(--red); border-color: #6a2a34; }
  .wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 14px; background: var(--panel); }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th { text-align: left; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); padding: 10px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; }
  td { padding: 10px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
  tr:last-child td { border-bottom: 0; }
  .b { display: inline-block; min-width: 64px; text-align: center; border-radius: 6px; padding: 3px 9px; font-size: 12px; font-weight: 700; }
  .b.ok { background: #10372d; color: var(--green); }
  .b.err { background: #3a1a22; color: var(--red); }
  .b.warn { background: #3d3410; color: var(--yellow); }
  .num { white-space: nowrap; font-variant-numeric: tabular-nums; }
  .muted { color: var(--muted); font-size: 12px; }
  .errtext { color: var(--red); }
  details { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; margin-bottom: 10px; }
  summary { cursor: pointer; padding: 12px 14px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 14px; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  .q { font-family: var(--serif); font-size: 17px; flex: 1 1 260px; }
  .inner { padding: 0 14px 14px; }
  .reply { font-size: 13px; color: var(--muted); margin: 0 0 10px; line-height: 1.5; }
  .row-err td { background: rgba(255,107,107,.06); }
  .foot { color: var(--muted); font-size: 12px; line-height: 1.6; }
  @media (max-width: 600px) { header { padding: 12px 14px; } main { padding: 14px; } h1 { font-size: 22px; } }
</style>
</head>
<body>
<header>
  <h1>Debug <span>dashboard</span></h1>
  <span id="sum" class="pill">checking...</span>
  <div class="ctl">
    <a href="/">Back to chat</a>
    <label><input type="checkbox" id="auto" checked> Auto-refresh (every 5 s)</label>
    <button id="now">Test all now</button>
    <span id="upd"></span>
  </div>
</header>
<main>
  <section>
    <h2>Service health</h2>
    <p class="hint">Each service is tested live with a small real request. Slow services are re-tested less often to protect your free daily limits; a service that is failing is re-tested every 15-90 seconds so you can watch it recover. Use "Test" or "Test all now" to check right away.</p>
    <div class="wrap"><table>
      <thead><tr><th>Service</th><th>Status</th><th>HTTP</th><th>Time</th><th>Checked</th><th>Details / error</th><th></th></tr></thead>
      <tbody id="hbody"></tbody>
    </table></div>
  </section>
  <section>
    <h2>Last 20 requests</h2>
    <p class="hint">Every question goes through several steps (calling the AI, fetching prices, history, news). Open a request to see each step, whether it worked, what happened and how long it took. Open a failed request and a successful one to compare them.</p>
    <p><button id="fAll" class="on">All</button> <button id="fFail">Not fully OK</button> <button id="expand">Expand all</button></p>
    <div id="logs"></div>
  </section>
  <p class="foot" id="store"></p>
</main>
<script>
  const KEY = new URLSearchParams(window.location.search).get('key') || '';
  const $ = function (id) { return document.getElementById(id); };
  const auto = $('auto'), nowBtn = $('now'), upd = $('upd'), sum = $('sum'), hbody = $('hbody'), logsBox = $('logs'), store = $('store');
  let timer = null, loading = false, lastSig = '', filterFailed = false, expandAll = false, browserRow = null, browserAt = 0, lastLogs = [];
  const openIds = new Set();
  const BROWSER_NAME = 'TradingView chart script (your browser)';

  function mk(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function badge(level, label) {
    return mk('span', 'b ' + (level === 'ok' ? 'ok' : level === 'warn' ? 'warn' : 'err'), label || (level === 'ok' ? 'OK' : level === 'warn' ? 'WARN' : 'ERROR'));
  }

  async function browserCheck() {
    const t0 = performance.now();
    try {
      await fetch('https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js', { mode: 'no-cors', cache: 'no-store' });
      browserRow = { name: BROWSER_NAME, ok: true, level: 'ok', status: 0, ms: Math.round(performance.now() - t0), error: '', summary: 'Reachable from this browser (needed for the live chart)', ttl_s: 60 };
    } catch (e) {
      browserRow = { name: BROWSER_NAME, ok: false, level: 'error', status: 0, ms: Math.round(performance.now() - t0), error: 'Could not reach TradingView from this browser: blocked network or ad blocker? The live chart will not load.', summary: '', ttl_s: 60 };
    }
    browserAt = Date.now();
  }

  function renderHealth(rows) {
    const all = rows.slice();
    if (browserRow) all.push(Object.assign({}, browserRow, { age_s: Math.round((Date.now() - browserAt) / 1000), browser: true }));
    hbody.textContent = '';
    let good = 0, bad = 0, warn = 0;
    all.forEach(function (r) {
      if (r.level === 'ok') good++; else if (r.level === 'warn') warn++; else bad++;
      const tr = mk('tr', r.level === 'error' ? 'row-err' : '');
      tr.appendChild(mk('td', '', r.name));
      const st = mk('td'); st.appendChild(badge(r.level)); tr.appendChild(st);
      tr.appendChild(mk('td', 'num', r.status ? String(r.status) : '-'));
      tr.appendChild(mk('td', 'num', r.ms ? r.ms + ' ms' : '-'));
      const age = r.age_s < 5 ? 'just now' : r.age_s + ' s ago';
      const nxt = r.ttl_s ? ' | re-test in ' + Math.max(0, r.ttl_s - r.age_s) + ' s' : '';
      tr.appendChild(mk('td', 'muted', age + nxt));
      tr.appendChild(mk('td', r.level === 'error' ? 'errtext' : '', r.level === 'error' ? r.error : r.summary));
      const act = mk('td');
      const b = mk('button', '', 'Test');
      b.addEventListener('click', function () { if (r.browser) browserAt = 0; load(r.browser ? '' : r.name); });
      act.appendChild(b);
      tr.appendChild(act);
      hbody.appendChild(tr);
    });
    sum.textContent = good + ' OK' + (warn ? '  |  ' + warn + ' warning' : '') + (bad ? '  |  ' + bad + ' ERROR' : '');
    sum.className = 'pill ' + (bad ? 'bad' : 'good');
  }

  function statusBadge(s) {
    return s === 'ok' ? badge('ok', 'OK') : s === 'warn' ? badge('warn', 'OK, WITH WARNINGS') : badge('error', 'FAILED');
  }

  function renderLogs(list) {
    lastLogs = list;
    const sig = list.map(function (e) { return e.id; }).join(',') + '|' + filterFailed + '|' + expandAll;
    if (sig === lastSig) return;
    lastSig = sig;
    logsBox.textContent = '';
    const shown = list.filter(function (e) { return !filterFailed || e.status !== 'ok'; });
    if (!shown.length) {
      logsBox.appendChild(mk('p', 'hint', list.length ? 'Every request was fully OK.' : 'No requests yet. Ask a question in the chat, then come back here.'));
      return;
    }
    shown.forEach(function (e) {
      const d = document.createElement('details');
      if (expandAll || openIds.has(e.id)) d.open = true;
      d.addEventListener('toggle', function () { if (d.open) openIds.add(e.id); else openIds.delete(e.id); });
      const s = document.createElement('summary');
      s.appendChild(mk('span', 'muted', new Date(e.time).toLocaleString()));
      s.appendChild(statusBadge(e.status));
      s.appendChild(mk('span', 'q', e.question));
      s.appendChild(mk('span', 'muted', e.total_ms + ' ms  |  ' + e.steps.length + ' steps' + (e.model ? '  |  ' + e.model : '')));
      d.appendChild(s);
      const inner = mk('div', 'inner');
      if (e.reply_preview) inner.appendChild(mk('p', 'reply', 'Answer shown: ' + e.reply_preview));
      const wrap = mk('div', 'wrap');
      const t = document.createElement('table');
      const head = mk('tr');
      ['Step', 'Result', 'What happened', 'Time'].forEach(function (h) { head.appendChild(mk('th', '', h)); });
      const th = document.createElement('thead'); th.appendChild(head); t.appendChild(th);
      const tb = document.createElement('tbody');
      e.steps.forEach(function (p) {
        const tr = mk('tr', p.ok ? '' : 'row-err');
        tr.appendChild(mk('td', '', p.step));
        const c = mk('td'); c.appendChild(badge(p.ok ? 'ok' : 'error')); tr.appendChild(c);
        tr.appendChild(mk('td', p.ok ? '' : 'errtext', p.detail));
        tr.appendChild(mk('td', 'num', (p.ms || 0) + ' ms'));
        tb.appendChild(tr);
      });
      t.appendChild(tb); wrap.appendChild(t); inner.appendChild(wrap); d.appendChild(inner);
      logsBox.appendChild(d);
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (auto.checked) timer = setTimeout(function () { load(''); }, 5000);
  }

  async function load(force) {
    if (loading) return;
    loading = true; nowBtn.disabled = true; upd.textContent = 'checking...';
    try {
      if (force === 'all' || Date.now() - browserAt > 60000) await browserCheck();
      const res = await fetch('/debug/api?force=' + encodeURIComponent(force || '') + (KEY ? '&key=' + encodeURIComponent(KEY) : ''), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      renderHealth(data.health);
      renderLogs(data.logs);
      store.textContent = (data.storage === 'kv'
        ? 'The request log is saved permanently in Cloudflare KV (binding LOGS). '
        : 'The request log is kept in memory only, so it can disappear when the Worker restarts. To keep it, add a KV namespace binding named LOGS. ') + 'Build: ' + data.build;
      upd.textContent = 'Updated ' + new Date().toLocaleTimeString();
    } catch (e) {
      upd.textContent = 'Could not load the debug data: ' + e.message;
    }
    loading = false; nowBtn.disabled = false; schedule();
  }

  nowBtn.addEventListener('click', function () { load('all'); });
  auto.addEventListener('change', function () { if (auto.checked) load(''); else clearTimeout(timer); });
  $('fAll').addEventListener('click', function () { filterFailed = false; $('fAll').className = 'on'; $('fFail').className = ''; renderLogs(lastLogs); });
  $('fFail').addEventListener('click', function () { filterFailed = true; $('fFail').className = 'on'; $('fAll').className = ''; renderLogs(lastLogs); });
  $('expand').addEventListener('click', function () { expandAll = !expandAll; $('expand').textContent = expandAll ? 'Collapse all' : 'Expand all'; renderLogs(lastLogs); });
  load('all');
</script>
</body>
</html>`;

// Logs every question: the steps taken, whether each worked, what happened and how long it took.
async function handleChat(request, env, execCtx) {
  const steps = [];
  const meta = { question: '', status: null, reply: '', ctx: null };
  const started = Date.now();
  let response;
  try {
    response = await chatCore(request, env, steps, meta);
  } catch (e) {
    steps.push({ step: 'Unexpected error in the Worker', ok: false, detail: e.message, ms: Date.now() - started });
    meta.status = 'failed';
    response = Response.json({ error: 'Unexpected error: ' + e.message }, { status: 500 });
  }
  if (meta.question) {
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      time: new Date().toISOString(),
      question: meta.question.slice(0, 200),
      status: meta.status || 'failed',
      total_ms: Date.now() - started,
      model: meta.ctx ? meta.ctx.model : '',
      reply_preview: String(meta.reply || '').replace(/\s+/g, ' ').slice(0, 160),
      steps: steps.map((p) => ({ step: String(p.step).slice(0, 90), ok: !!p.ok, detail: String(p.detail == null ? '' : p.detail).slice(0, 400), ms: p.ms || 0 })),
    };
    const saving = saveLog(env, entry);
    if (execCtx && execCtx.waitUntil) execCtx.waitUntil(saving); else await saving;
  }
  return response;
}

async function chatCore(request, env, steps, meta) {
  const started = Date.now();
  const done = (reply, extra = {}, status) => {
    meta.reply = reply;
    meta.status = status || (steps.some((p) => !p.ok) ? 'warn' : 'ok');
    return Response.json({ reply, steps, total_ms: Date.now() - started, ...extra });
  };

  let body;
  try { body = await request.json(); } catch (e) { return Response.json({ error: 'Bad request: ' + e.message }, { status: 400 }); }
  const question = String(body.message || '').trim().slice(0, 500);
  if (!question) return Response.json({ error: 'Please type a question.' }, { status: 400 });
  meta.question = question;

  if (!env.GROQ_KEY) {
    steps.push({ step: 'Checking secrets', ok: false, detail: 'Missing secret GROQ_KEY in Cloudflare', ms: 0 });
    return done('Sorry, the AI is not set up yet (the GROQ_KEY secret is missing).', {}, 'failed');
  }

  const state = { gotPrice: false, toolCalls: 0, cache: {}, prices: {}, histories: {}, pendingHist: {}, histErr: {}, newsP: {}, fxP: null, metrics: {}, pendingMetrics: {}, metricsErr: {} };
  const hist = (Array.isArray(body.history) ? body.history : []).slice(-4)
    .filter((h) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string')
    .map((h) => ({ role: h.role, content: h.content.slice(0, 600) }));
  const messages = [{ role: 'system', content: systemPrompt() }, ...hist, { role: 'user', content: question }];
  const ctx = { model: env.GROQ_MODEL || PRIMARY_MODEL };
  meta.ctx = ctx;

  for (let round = 1; round <= 6; round++) {
    const r = await askGroq(env, messages, ctx, steps);
    if (r.errorText) {
      steps.push({ step: `Calling LLM (round ${round})`, ok: false, detail: `HTTP ${r.httpStatus}: ${String(r.errorText).slice(0, 300)}`, ms: r.ms });
      if (r.httpStatus === 429) {
        const w = retryAfterMs(r.errorText);
        const secs = w ? Math.max(10, Math.ceil(w / 1000)) : 60;
        return done(`The AI service is busy right now (free-plan limit). Please wait about ${secs} seconds and try again.`, {}, 'failed');
      }
      return done('Sorry, the AI service had a problem.\n\nTechnical detail: ' + String(r.errorText).slice(0, 200), {}, 'failed');
    }

    const msg = r.body.choices[0].message || {};
    const calls = msg.tool_calls || [];
    if (!calls.length && !state.gotPrice && state.toolCalls === 0 && !state.nudged && ASSET_HINT.test(question)) {
      state.nudged = true;
      steps.push({ step: 'Chart check', ok: false, detail: 'The AI answered without fetching any data; asking it to fetch the price and history so a chart can be shown', ms: 0 });
      messages.push({ role: 'assistant', content: msg.content || '' });
      messages.push({ role: 'user', content: 'Reminder: if my question is about a specific stock, company, ETF, metal, crypto or index (including a follow-up about the asset we were just discussing), you must call get_current_price and get_price_history for it before answering, so a price chart can be shown. If it is only a general question with no specific asset, simply repeat your answer.' });
      continue;
    }
    if (!calls.length) {
      steps.push({ step: `Calling LLM (round ${round}, ${ctx.model})`, ok: true, detail: 'Wrote the final answer', ms: r.ms });
      let reply = (msg.content || '').replace(/\*\*/g, '').replace(/^#+\s*/gm, '').replace(/`/g, '').trim();
      if (!reply) return done('Sorry, the AI returned an empty answer. Please try again.', {}, 'failed');
      // Safety check: never show a prediction that is not based on a live price.
      if (!state.gotPrice && /^\s*(?:1\.\s*)?CURRENT PRICE\s*$/im.test(reply)) {
        steps.push({ step: 'Safety check', ok: false, detail: 'Answer looked like a prediction but no live price was fetched, so it was blocked', ms: 0 });
        reply = 'Sorry, I could not get a live price for that, so I will not guess.' +
          (state.priceError ? '\n\nWhat went wrong: ' + state.priceError : '') +
          '\n\nThe free data plans mostly cover US stocks, gold, crypto and major currencies, so other markets may not be available. Please check the spelling or try another name.';
        return done(reply, {}, 'failed');
      }
      await Promise.all(Object.values(state.pendingHist).concat(Object.values(state.newsP), Object.values(state.pendingMetrics)));
      const charts = buildCharts(state);
      const why = Object.values(state.histErr)[0];
      const news = state.gotPrice || Object.keys(state.newsP).length ? await buildNewsPayload(state) : [];
      return done(reply, { charts, news, chart_note: state.gotPrice && !charts.length ? 'Chart unavailable: ' + (why || 'no price history was returned') : (state.gotPrice && charts.every((c) => !c.points.length) && why ? 'Simple line chart unavailable: ' + why : null) });
    }

    steps.push({ step: `Calling LLM (round ${round})`, ok: true, detail: 'Asked for data: ' + calls.map((c) => c.function.name).join(', '), ms: r.ms });
    messages.push({ role: 'assistant', content: msg.content || '', tool_calls: calls });
    for (const c of calls) {
      let args = {};
      try { args = JSON.parse(c.function.arguments || '{}'); } catch (e) { args = {}; }
      state.toolCalls++;
      const result = await runTool(c.function.name, args, env, steps, state);
      messages.push({ role: 'tool', tool_call_id: c.id, name: c.function.name, content: JSON.stringify(result).slice(0, 4000) });
    }
  }
  steps.push({ step: 'Finishing', ok: false, detail: 'AI kept asking for data (6 rounds) without answering', ms: 0 });
  return done('Sorry, I could not finish this prediction. Please try again.', {}, 'failed');
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/' && request.method === 'GET') {
      return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    if (url.pathname === '/version') {
      return new Response('stock-chatbot build: ' + BUILD + '\n', { headers: { 'Content-Type': 'text/plain' } });
    }
    if (url.pathname === '/debug' && request.method === 'GET') {
      return debugBlocked(url, env) || new Response(DEBUG_PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    if (url.pathname === '/debug/api' && request.method === 'GET') {
      return debugBlocked(url, env) || debugApi(url, env);
    }
    
    if (url.pathname === '/chat' && request.method === 'POST') {
      try { return await handleChat(request, env, ctx); }
      catch (e) { return Response.json({ error: 'Unexpected error: ' + e.message }, { status: 500 }); }
    }
    return new Response('Not found', { status: 404 });
  }
};
