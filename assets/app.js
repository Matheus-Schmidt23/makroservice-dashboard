(function () {
  'use strict';
  /* paleta Makro: vermelho (marca), navy, teal (positivo), azul (Google), dourado (destaque) */
  var C = { red: '#E4483F', navy: '#12203D', teal: '#22B8A8', blue: '#2F6FE0', gold: '#F2A65A', gray: '#B9C4E0', slate: '#4C6491' };
  var nf = function (d) { return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var N = function (v, d) { return nf(d).format(v); };
  var R = function (v) { return 'R$ ' + N(v, 2); };
  var RK = function (v) { return v >= 1e6 ? 'R$ ' + N(v / 1e6, 2) + ' mi' : v >= 1e4 ? 'R$ ' + N(v / 1e3, 1) + ' mil' : R(v); };
  var P = function (v, d) { return N(v, d == null ? 1 : d) + '%'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var sum = function (a, f) { return a.reduce(function (t, x) { return t + (f(x) || 0); }, 0); };
  var $ = function (id) { return document.getElementById(id); };
  var MS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  var ML = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var shortOf = function (id) { return MS[+id.slice(5) - 1] + '/' + id.slice(2, 4); };
  var labelOf = function (id) { return ML[+id.slice(5) - 1] + ' ' + id.slice(0, 4); };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.DASHBOARD && window.SALES && window.LIBRARY) render(window.DASHBOARD, window.SALES, window.LIBRARY);
    else $('app').innerHTML = '<p class="err">Não foi possível carregar os dados. Verifique se <b>data/dashboard.js</b>, <b>data/sales.js</b> e <b>data/library.js</b> estão na pasta <b>data/</b>.</p>';
  });

  function chg(cur, prev, inverse) {
    if (prev == null || cur == null || !prev) return '';
    var v = (cur - prev) / prev * 100, cls = Math.abs(v) < 0.5 ? 'flat' : ((v > 0) !== !!inverse ? 'up' : 'down');
    return '<span class="chg ' + cls + '">' + (v > 0 ? '▲ ' : v < 0 ? '▼ ' : '') + P(Math.abs(v), 1) + '</span>';
  }

  /* ---------- gráficos (SVG inline, sem dependências) ---------- */
  var tip;
  function showTip(e, html) { tip.innerHTML = html; tip.style.opacity = 1; moveTip(e); }
  function moveTip(e) {
    var x = e.clientX + 14, y = e.clientY + 14, w = tip.offsetWidth, h = tip.offsetHeight;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    if (y + h > innerHeight - 8) y = e.clientY - h - 14;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { tip.style.opacity = 0; }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 1.2 ? 1.2 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function rect(x, y, w, h, r) {
    r = Math.min(r, h, w / 2);
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }
  function chart(el, o) {
    var W = 560, H = 250, pl = 52, pr = 8, pt = 12, pb = 30, iw = W - pl - pr, ih = H - pt - pb;
    var n = o.labels.length, bw = iw / n;
    var tot = o.labels.map(function (_, i) { return o.line ? Math.max.apply(null, o.series.map(function (s) { return s.values[i] || 0; })) : sum(o.series, function (s) { return s.values[i] || 0; }); });
    var max = niceMax(Math.max.apply(null, tot) || 1), y = function (v) { return pt + ih - v / max * ih; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title) + '">';
    for (var k = 0; k <= 4; k++) {
      var gv = max / 4 * k;
      s += '<line class="grid" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(gv) + '" y2="' + y(gv) + '"/>' +
        '<text class="axis" x="' + (pl - 6) + '" y="' + (y(gv) + 3) + '" text-anchor="end">' + o.axis(gv) + '</text>';
    }
    var step = n > 16 ? 3 : n > 10 ? 2 : 1;
    o.labels.forEach(function (l, i) {
      if ((n - 1 - i) % step) return;
      s += '<text class="axis" x="' + (pl + bw * i + bw / 2) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(l) + '</text>';
    });
    if (o.line) {
      o.series.forEach(function (se) {
        var pts = se.values.map(function (v, i) { return v == null ? null : [pl + bw * i + bw / 2, y(v)]; }).filter(Boolean);
        s += '<polyline fill="none" stroke="' + se.color + '" stroke-width="2" stroke-linejoin="round" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>';
        pts.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="' + se.color + '" stroke="#fff" stroke-width="2"/>'; });
      });
    }
    o.labels.forEach(function (_, i) {
      var x = pl + bw * i, g = '<g class="col" data-i="' + i + '">';
      if (!o.line) {
        var acc = 0, w = Math.max(5, bw * 0.6), bx = x + (bw - w) / 2;
        o.series.forEach(function (se, si) {
          var v = se.values[i] || 0; if (!v) return;
          var y0 = y(acc), y1 = y(acc + v), hgt = Math.max(1, y0 - y1 - (acc ? 2 : 0));
          var top = si === o.series.length - 1 || !o.series.slice(si + 1).some(function (z) { return z.values[i]; });
          var c = o.hi && o.hi(i) ? o.hi(i) : se.color;
          g += '<path class="bar" fill="' + c + '" opacity="' + (o.partial === i ? 0.45 : 1) + '" d="' + rect(bx, y0 - (acc ? 2 : 0) - hgt, w, hgt, top ? 4 : 0) + '"/>';
          acc += v;
        });
      }
      g += '<rect x="' + x + '" y="' + pt + '" width="' + bw + '" height="' + ih + '" fill="transparent"/></g>';
      s += g;
    });
    el.innerHTML = s + '</svg>';
    [].forEach.call(el.querySelectorAll('.col'), function (c) {
      var i = +c.dataset.i;
      c.addEventListener('mouseenter', function (e) {
        var h = '<b>' + esc(o.full[i]) + (o.partial === i ? ' (' + esc(o.partialNote || 'parcial') + ')' : '') + '</b>';
        o.series.forEach(function (se) { if (se.values[i] != null) h += '<div class="r"><span><i style="background:' + se.color + '"></i>' + esc(se.name) + '</span><span>' + o.fmt(se.values[i]) + '</span></div>'; });
        if (o.extra) h += o.extra(i);
        showTip(e, h);
      });
      c.addEventListener('mousemove', moveTip);
      c.addEventListener('mouseleave', hideTip);
      if (o.click) { c.style.cursor = 'pointer'; c.addEventListener('click', function () { hideTip(); o.click(i); }); }
    });
  }
  function legend(items) { return '<div class="legend">' + items.map(function (it) { return '<span><i style="background:' + it[1] + '"></i>' + esc(it[0]) + '</span>'; }).join('') + '</div>'; }
  function card(id, title, sub, leg) {
    return '<div class="chart-card hbox reveal"><div class="chart-head"><div><p class="table-title">' + title + '</p><p class="chart-sub">' + sub + '</p></div>' + (leg || '') + '</div><div class="chart" id="' + id + '"></div></div>';
  }

  /* ---------- helpers de layout ---------- */
  var href = function (p) { return encodeURI(p); };
  function stat(v, l, c) { return '<div class="stat-item hbox reveal"><div class="stat-num">' + v + '</div><div class="stat-lbl">' + l + '</div>' + (c ? '<div class="stat-chg">' + c + '</div>' : '') + '</div>'; }
  function kpi(l, v, c) { return '<div class="kpi-tile hbox reveal"><span class="lbl">' + l + '</span><span class="val">' + v + '</span>' + (c || '') + '</div>'; }
  function head(eb, t, sub, cls) { return '<p class="eyebrow-lbl reveal ' + (cls || '') + '">' + eb + '</p><h2 class="sec-title reveal">' + t + '</h2>' + (sub ? '<p class="sec-sub reveal">' + sub + '</p>' : ''); }
  function fold(cls, inner, id) { return '<section class="fold ' + cls + (cls === 'dark' ? ' dark-section' : '') + '"' + (id ? ' id="' + id + '"' : '') + '><div class="wrap">' + inner + '</div></section>'; }
  var IMG = function (n) { return 'assets/img/' + n + '.jpg'; };
  function phero(eb, t, sub, nums, cue, logo, img) {
    return '<header class="phero' + (img ? ' has-img' : '') + '"' + (img ? ' style="background-image:linear-gradient(100deg,rgba(11,20,40,.95) 0%,rgba(18,32,61,.82) 42%,rgba(18,32,61,.35) 100%),url(\'' + IMG(img) + '\')"' : '') + '><div class="wrap">' + (logo ? '<div class="phero-logo"><img src="assets/logo-makro.png" alt="Makro Service — Materiais Elétricos de Confiança"></div>' : '') +
      '<p class="phero-eb">' + eb + '</p><h1 class="phero-h1">' + t + '</h1><p class="phero-sub">' + sub + '</p>' +
      (nums ? '<div class="phero-nums">' + nums.map(function (n) { return '<div><b>' + n[0] + '</b><span>' + n[1] + '</span></div>'; }).join('') + '</div>' : '') +
      '</div>' + (cue ? '<a href="#" data-scroll="' + cue + '" class="scroll-cue">Rolar para ver mais<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></a>' : '') + '</header>';
  }
  function band(eb, quote, src, img) {
    return '<section class="band"' + (img ? ' style="background-image:linear-gradient(90deg,rgba(11,20,40,.94),rgba(18,32,61,.8)),url(\'' + IMG(img) + '\')"' : '') + '><div class="wrap reveal"><p class="band-eb">' + eb + '</p><p class="band-q">' + quote + '</p>' + (src ? '<p class="band-src">' + src + '</p>' : '') + '</div></section>';
  }
  /* caixa vazia sinalizada "Aguardando relatórios" */
  function wait(title, sub, cls, style) {
    return '<div class="await hbox reveal ' + (cls || '') + '"' + (style ? ' style="' + style + '"' : '') + '><span class="aw-ic">⏳</span><b>Aguardando relatórios</b>' + (title ? '<p>' + title + '</p>' : '') + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
  }
  function waitStat(l) { return '<div class="await await-stat hbox reveal"><span class="aw-v">— —</span><p>' + l + '</p><b>Aguardando relatórios</b></div>'; }
  function pdfBtns(path, title, light) {
    if (!path) return '<div class="btn-row"><span class="btn wait">⏳ Relatório: aguardando arquivo</span></div>';
    return '<div class="btn-row"><button class="btn" data-pdf="' + esc(path) + '" data-title="' + esc(title) + '">▣ Ver documento completo</button>' +
      '<a class="btn ' + (light ? 'light' : 'ghost') + '" target="_blank" rel="noopener" href="' + href(path) + '">↗ Abrir em nova aba</a></div>';
  }
  function hbars(rows, fmt, color) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.v; })) || 1;
    return '<div class="hbars">' + rows.map(function (r) {
      return '<div class="hb reveal"><div class="hb-l">' + r.l + '</div><div class="hb-t"><i style="width:' + (r.v / max * 100) + '%;background:' + (r.c || color || C.red) + '"></i></div><div class="hb-v">' + fmt(r.v) + '</div></div>';
    }).join('') + '</div>';
  }
  function donut(parts, center, sub) {
    var tot = sum(parts, function (p) { return p.v; }), c = 2 * Math.PI * 80, off = 0;
    var s = '<svg class="donut-svg" viewBox="0 0 200 200" style="width:170px;height:170px"><g transform="rotate(-90 100 100)">';
    parts.forEach(function (p) { var len = p.v / tot * c; s += '<circle cx="100" cy="100" r="80" fill="none" stroke="' + p.c + '" stroke-width="26" stroke-dasharray="' + Math.max(0, len - 2) + ' ' + c + '" stroke-dashoffset="' + (-off) + '"/>'; off += len; });
    return s + '</g><text x="100" y="96" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="800" font-size="28" fill="#12203D">' + center + '</text><text x="100" y="118" text-anchor="middle" font-size="11" fill="#5C6578">' + sub + '</text></svg>';
  }
  var cmpL = ['', ''];  /* rótulos dos dois períodos comparados (definidos no render) */
  function cmp(label, a, b, fmt, inverse, note) {
    var max = Math.max(a, b) || 1, v = a ? (b - a) / a * 100 : 0, good = (v > 0) !== !!inverse;
    return '<div class="cmp card hbox reveal"><div class="cmp-h"><span class="lbl">' + label + '</span><span class="chg ' + (good ? 'up' : 'down') + '">' + (v > 0 ? '▲ ' : '▼ ') + P(Math.abs(v), 0) + '</span></div>' +
      '<div class="cmp-r"><span>' + cmpL[0] + '</span><div class="hb-t"><i style="width:' + (a / max * 100) + '%;background:#B9C4E0"></i></div><b>' + fmt(a) + '</b></div>' +
      '<div class="cmp-r"><span>' + cmpL[1] + '</span><div class="hb-t"><i style="width:' + (b / max * 100) + '%;background:' + C.red + '"></i></div><b>' + fmt(b) + '</b></div>' +
      (note ? '<p class="note" style="margin-top:8px">' + note + '</p>' : '') + '</div>';
  }
  var reveal = function (ids) { ids.forEach(function (id) { [].forEach.call($(id).querySelectorAll('.reveal'), function (e) { e.classList.add('in'); }); }); };

  /* canais de entrada da planilha → grupos legíveis */
  var CH = [['Meta (Instagram/Facebook)', C.red], ['Google', C.blue], ['Site e landing pages', C.navy], ['Orgânico', C.teal], ['Indicação', C.gold], ['E-mail', '#8D99AE'], ['RD Station', '#C9D1E2'], ['Outros canais', '#E3E7F0']];
  function chGroup(n) {
    n = String(n || '').toUpperCase();
    if (/INSTAGRAM|FACEBOOK|META/.test(n)) return CH[0][0];
    if (/GOOGLE/.test(n)) return CH[1][0];
    if (/SITE|LANDING/.test(n)) return CH[2][0];
    if (/ORG/.test(n)) return CH[3][0];
    if (/INDICA/.test(n)) return CH[4][0];
    if (/MAIL/.test(n)) return CH[5][0];
    if (/^RD/.test(n)) return CH[6][0];
    return CH[7][0];
  }
  function groupCh(canais) { var g = {}; Object.keys(canais || {}).forEach(function (k) { var x = chGroup(k); g[x] = (g[x] || 0) + canais[k]; }); return g; }

  /* ---------- render ---------- */
  function render(D, SALES, LIB) {
    tip = $('tip');
    var FROM = D.info.from, TO = D.info.to, inP = function (id) { return id >= FROM && id <= TO; };
    var M = SALES.filter(function (s) { return inP(s.id); }).map(function (s) {
      var md = (D.media || {})[s.id] || null;
      if (md) { md.inv = md.google.cost + md.meta.spend; md.res = md.google.conv + md.meta.conv; md.cpr = md.inv / md.res; }
      return { id: s.id, label: labelOf(s.id), short: shortOf(s.id), s: s, ch: groupCh(s.canais), md: md };
    });
    var last = M[M.length - 1], pi = null;
    /* comparação interna do ano: 1º semestre x 2º semestre (até o último mês carregado) */
    var h1 = M.filter(function (m) { return +m.id.slice(5) <= 6; }), h2 = M.filter(function (m) { return +m.id.slice(5) > 6; });
    var rng = function (a) { return MS[+a[0].id.slice(5) - 1].toLowerCase() + '–' + MS[+a[a.length - 1].id.slice(5) - 1].toLowerCase(); };
    var rngL = function (a) { return ML[+a[0].id.slice(5) - 1].toLowerCase() + ' a ' + ML[+a[a.length - 1].id.slice(5) - 1].toLowerCase(); };
    var YR = TO.slice(0, 4), PER = rng(M), P1 = rngL(h1), P2 = rngL(h2);
    /* comercial: só meses fechados da planilha entram em totais e médias (info.salesTo); o mês parcial aparece sinalizado */
    var ST = D.info.salesTo || TO, PN = D.info.salesPartial || '', MC = M.filter(function (m) { return m.id <= ST; }), h2c = h2.filter(function (m) { return m.id <= ST; });
    var PERc = rng(MC), P2c = rngL(h2c), pc = MC.length < M.length ? MC.length : null;
    var setL = function (a, b) { cmpL = [rng(a), rng(b)]; return ''; };
    var tot = function (a) { return { leads: sum(a, function (m) { return m.s.leads; }), qualif: sum(a, function (m) { return m.s.qualif; }), orc: sum(a, function (m) { return m.s.orc; }), vOrc: sum(a, function (m) { return m.s.vOrc; }), vendas: sum(a, function (m) { return m.s.vendas; }), vVendas: sum(a, function (m) { return m.s.vVendas; }), novos: sum(a, function (m) { return m.s.novos; }) }; };
    var mtot = function (a) {
      a = a.filter(function (m) { return m.md; });
      var t = { gs: sum(a, function (m) { return m.md.google.cost; }), ms: sum(a, function (m) { return m.md.meta.spend; }), gconv: sum(a, function (m) { return m.md.google.conv; }), mconv: sum(a, function (m) { return m.md.meta.conv; }),
        gimp: sum(a, function (m) { return m.md.google.imp; }), gcl: sum(a, function (m) { return m.md.google.clicks; }), mimp: sum(a, function (m) { return m.md.meta.imp; }), mcl: sum(a, function (m) { return m.md.meta.clicks; }),
        reach: sum(a, function (m) { return m.md.meta.reach; }), engage: sum(a, function (m) { return m.md.meta.engage; }), video: sum(a, function (m) { return m.md.meta.video; }), n: a.length };
      t.inv = t.gs + t.ms; t.res = t.gconv + t.mconv; t.cpr = t.inv / t.res; return t;
    };
    /* leads podem estar completos num mês em que orçamentos e vendas ainda são parciais (info.leadsTo) */
    var LT = D.info.leadsTo || ST, MLd = M.filter(function (m) { return m.id <= LT; }), h2l = h2.filter(function (m) { return m.id <= LT; });
    var ld = function (a) { return sum(a, function (m) { return m.s.leads; }); }, LDt = ld(MLd), LDa = LDt / MLd.length, LD1 = ld(h1) / h1.length, LD2 = ld(h2l) / h2l.length;
    var PERl = rng(MLd), P2l = rngL(h2l), pl = MLd.length < M.length ? MLd.length : null, comL = PERl === PERc ? PERc : 'leads ' + PERl + ' · demais ' + PERc;
    var T = tot(MC), T1 = tot(h1), T2 = tot(h2c), A = tot(MC), A1 = tot(h1), A2 = tot(h2c);
    ['leads', 'orc', 'vOrc', 'vendas', 'vVendas', 'qualif'].forEach(function (k) { A[k] /= MC.length; A1[k] /= h1.length; A2[k] /= h2c.length; });
    var TMc = mtot(MC), TM = mtot(M), TM1 = mtot(h1), TM2 = mtot(h2);
    var pm = function (t, k) { return t[k] / t.n; };
    var labels = M.map(function (m) { return m.short; }), fulls = M.map(function (m) { return m.label; });
    var best = function (a, f) { return a.reduce(function (x, y) { return f(y) > f(x) ? y : x; }); };
    var MD = M.filter(function (m) { return m.md; });
    var bFat = best(MC, function (m) { return m.s.vVendas; }), bLeads = best(MLd, function (m) { return m.s.leads; }), bOrc = best(MC, function (m) { return m.s.orc; });
    var bCpr = best(MD, function (m) { return -m.md.cpr; }), bConv = best(MD, function (m) { return m.md.meta.conv; }), bReach = best(MD, function (m) { return m.md.meta.reach; }), bRes = best(MD, function (m) { return m.md.res; });
    var LB = LIB.filter(function (x) { return inP(x.m) && x.f !== 's'; }), cnt = function (f) { return LB.filter(function (x) { return x.f === f; }).length; };
    var nE = cnt('e'), nR = cnt('r'), nC = cnt('c');
    var plans = Object.keys(D.plans).filter(inP);
    var gs = function (k) { return (A2[k] / A1[k] - 1) * 100; };
    var sg = function (v) { return (v > 0 ? '+' : '') + N(v, 0) + '%'; };
    var roas = T.vVendas / TMc.inv, CS = D.consolidated.filter(function (c) { return c.from >= FROM; });
    var h = '';

    /* ===================== PÁGINA 01 · ANÁLISE ===================== */
    h += '<main class="page" data-page="analise">';
    h += phero('01 · Análise consolidada · ' + esc(D.info.periodLabel), 'Painel de <span class="hl">Marketing&nbsp;' + YR + '</span>',
      'Mídia paga (Google Ads e Meta Ads), resultados comerciais e planejamento editorial da Makro Service, preparados por ' + esc(D.info.agency) + '.',
      [[RK(TM.inv), 'investidos em mídia paga'], [N(TM.res, 0), 'conversões e conversas'], [N(LDt), 'leads recebidos' + (pl == null ? '' : ' (' + PERl + ')')], [RK(T.vVendas), 'em vendas fechadas' + (pc == null ? '' : ' (' + PERc + ')')]], 'resumo', true, 'loja');

    h += fold('white', head('Resumo executivo', 'O que ' + M.length + ' meses de operação entregaram', 'Google Ads + Meta Ads e acompanhamento comercial · ' + esc(D.info.periodLabel) + '.') +
      '<p class="plat reveal"><i class="g"></i>Mídia paga</p><div class="bignums">' +
      stat(RK(TM.inv), 'Investimento em mídia paga', RK(TM.gs) + ' Google · ' + RK(TM.ms) + ' Meta') +
      stat(N(TM.gconv, 0), 'Conversões no Google Ads', R(TM.gs / TM.gconv) + ' por conversão') +
      stat(N(TM.mconv), 'Conversas iniciadas no Meta', R(TM.ms / TM.mconv) + ' por conversa') +
      stat(R(TM.cpr), 'Custo médio por resultado', N(TM.res, 0) + ' resultados no período') + '</div>' +
      '<p class="plat reveal" style="margin-top:30px"><i class="s"></i>Comercial · ' + comL + '</p><div class="bignums">' +
      stat(N(LDt), 'Leads recebidos', N(LDa, 0) + ' por mês, em média') +
      stat(N(T.orc), 'Orçamentos enviados', RK(T.vOrc) + ' orçados') +
      stat(N(T.vendas), 'Vendas fechadas', P(T.vendas / T.orc * 100) + ' dos orçamentos') +
      stat(RK(T.vVendas), 'Faturamento das vendas', 'Ticket médio ' + R(T.vVendas / T.vendas)) + '</div>' +
      '<div class="sumcards three q4" style="margin-top:22px">' + [
        { tag: 'Meta Ads', big: N(pm(TM, 'mconv'), 0), unit: 'conversas por mês', text: N(TM.mconv) + ' conversas no WhatsApp no período, a ' + R(TM.ms / TM.mconv) + ' cada, com ' + RK(pm(TM, 'ms')) + '/mês investidos.' },
        { tag: 'Google Ads', big: N(pm(TM, 'gconv'), 0), unit: 'conversões por mês', text: R(TM.gs / TM.gconv) + ' por conversão, com ' + RK(pm(TM, 'gs')) + '/mês investidos; CTR de ' + P(TM.gcl / TM.gimp * 100, 2) + '.' },
        { tag: 'Comercial', big: sg(gs('vVendas')), unit: 'faturamento por mês no 2º semestre', text: RK(A2.vVendas) + '/mês de ' + P2c + ', contra ' + RK(A1.vVendas) + '/mês de ' + P1 + '. Leads: ' + sg((LD2 / LD1 - 1) * 100) + '.' },
        { tag: 'Conteúdo · total', big: N(LB.length), unit: 'posts planejados', text: N(nE) + ' estáticos, ' + N(nR) + ' reels e ' + N(nC) + ' carrosséis em ' + plans.length + ' planos mensais.' }
      ].map(function (s) { return '<div class="sumcard hbox reveal"><span class="tag g">' + esc(s.tag) + '</span><b>' + esc(s.big) + '</b><span class="u">' + esc(s.unit) + '</span><p>' + esc(s.text) + '</p></div>'; }).join('') + '</div>' +
      '<p class="note reveal">' + esc(D.info.mediaNote) + ' ' + esc(D.info.salesNote) + ' Comparações entre semestres usam médias mensais: ' + P1 + ' e ' + P2 + (pc == null ? '' : ' (em orçamentos e vendas, até ' + P2c.split(' ').pop() + ')') + '.</p>', 'resumo');

    h += fold('light', head('Investimento', 'Para onde foi a verba e o que ela trouxe', 'Investimento e resultados de mídia paga mês a mês, por plataforma.') +
      '<div class="inv-grid"><div class="chart-card hbox reveal"><p class="table-title">Divisão do investimento</p><div class="donut-wrap">' +
      donut([{ v: TM.gs, c: C.blue }, { v: TM.ms, c: C.teal }], P(TM.gs / TM.inv * 100, 0), 'Google Ads') +
      '<div class="donut-legend"><div class="row"><span class="sw" style="background:' + C.blue + '"></span><span>Google Ads</span><b>' + R(TM.gs) + '</b></div><div class="row"><span class="sw" style="background:' + C.teal + '"></span><span>Meta Ads</span><b>' + R(TM.ms) + '</b></div>' +
      '<div class="row"><span class="sw" style="background:#D7DEE8"></span><span>Média mensal</span><b>' + R(TM.inv / TM.n) + '</b></div></div></div></div>' +
      card('chInv', 'Investimento mensal', 'R$ por plataforma', legend([['Google Ads', C.blue], ['Meta Ads', C.teal]])) + '</div>' +
      '<div class="chart-grid" style="margin-top:22px">' + card('chRes', 'Resultados de mídia por mês', 'Conversões Google + conversas Meta · passe o mouse para ver o custo', legend([['Conversões Google', C.blue], ['Conversas Meta', C.teal]])) +
      card('chCpr', 'Custo por resultado', 'R$ por conversão (Google) e por conversa (Meta)', legend([['Google Ads', C.blue], ['Meta Ads', C.teal]])) + '</div>' +
      '<div class="cmp-grid" style="margin-top:22px">' + setL(h1, h2) + cmp('Investimento por mês', pm(TM1, 'inv'), pm(TM2, 'inv'), RK) + cmp('Resultados por mês', pm(TM1, 'res'), pm(TM2, 'res'), function (v) { return N(v); }) +
      cmp('Custo por resultado', TM1.cpr, TM2.cpr, R, true) + cmp('Alcance Meta por mês', pm(TM1, 'reach'), pm(TM2, 'reach'), function (v) { return N(v); }) + '</div>');

    h += band('Destaque de ' + YR, 'Em média, o Google Ads trouxe <b>' + N(pm(TM, 'gconv'), 0) + ' conversões por mês</b>, a <b>' + R(TM.gs / TM.gconv).replace(' ', '&nbsp;') + '</b> cada, e o Meta Ads, <b>' + N(pm(TM, 'mconv'), 0) + ' conversas por mês</b> no WhatsApp, a <b>' + R(TM.ms / TM.mconv).replace(' ', '&nbsp;') + '</b> cada.', 'Médias de ' + YR + ' (' + PER + '), com investimento de ' + R(pm(TM, 'inv')) + ' por mês nos dois canais · relatórios de tráfego pago', 'cabos');

    var C26 = CS[0];
    var KK = function (v) { return v >= 1000 ? 'R$ ' + N(v / 1000, 1) + ' mil' : 'R$ ' + N(v, 0); };
    var campCard = function (c, kind) {
      return '<div class="card hbox reveal camp"><p class="table-title">' + esc(c.nome) + '</p><div class="camp-n">' +
        (kind === 'm' ? '<div><b>' + N(c.imp) + '</b><span>impressões</span></div><div><b>' + N(c.conv) + '</b><span>conversas</span></div><div><b>' + KK(c.spend) + '</b><span>investido</span></div>'
          : '<div><b>' + N(c.clicks) + '</b><span>cliques</span></div><div><b>' + N(c.conv, 0) + '</b><span>conversões</span></div><div><b>' + KK(c.cost) + '</b><span>investido</span></div>') +
        '</div><p class="note">' + (kind === 'm' ? (c.conv >= 10 ? R(c.spend / c.conv) + ' por conversa' : 'Campanha de alcance/divulgação') : (c.conv ? R(c.cost / c.conv) + ' por conversão · ' : '') + 'CTR de ' + P(c.clicks / c.imp * 100, 2)) + '</p></div>';
    };
    h += fold('dark', head('Meta Ads · Facebook & Instagram', 'Conversas no WhatsApp com custo baixo', 'Campanhas de ' + esc(C26.periodo) + ', somando os relatórios do período.', 'ondark') +
      '<div class="camp-grid three">' + C26.metaCampaigns.slice(0, 6).map(function (c) { return campCard(c, 'm'); }).join('') + '</div>' +
      '<p class="note reveal">As demais campanhas do período (MakroWeek e Semana do Cliente) somam ' + N(TM.mconv - sum(C26.metaCampaigns.slice(0, 6), function (c) { return c.conv; })) + ' conversas e ' + R(TM.ms - sum(C26.metaCampaigns.slice(0, 6), function (c) { return c.spend; })) + ' investidos.</p>' +
      '<div class="chart-grid" style="margin-top:22px">' + card('chMconv', 'Conversas iniciadas por mês', 'Meta Ads · conversas por mensagem (WhatsApp)', legend([['Conversas', C.teal]])) +
      card('chReach', 'Alcance mensal', 'Pessoas alcançadas pelos anúncios do Meta', legend([['Alcance', C.gold]])) + '</div>' +
      '<div class="btn-row" style="margin-top:22px"><button class="btn" data-pdf="' + esc(C26.file) + '" data-title="' + esc(C26.label) + '">▣ Ver relatório consolidado ' + esc(C26.fileLabel || '2026') + '</button></div>');

    h += fold('white', head('Google Ads · Pesquisa', 'Verba concentrada em quem já está buscando', 'A campanha de produtos concentrou quase toda a verba do ano e trouxe entre ' + N(Math.min.apply(null, MD.map(function (m) { return m.md.google.conv; })), 0) + ' e ' + N(Math.max.apply(null, MD.map(function (m) { return m.md.google.conv; })), 0) + ' conversões por mês.') +
      '<div class="camp-grid two">' + C26.googleCampaigns.map(function (c) { return campCard(c, 'g'); }).join('') + '</div>' +
      '<div class="chart-grid" style="margin-top:22px">' + card('chCtr', 'Taxa de cliques (CTR)', '% por plataforma', legend([['Google Ads', C.blue], ['Meta Ads', C.teal]])) +
      card('chLost', 'Impressões perdidas por orçamento', '% da Pesquisa do Google perdida por falta de verba', legend([['Perdidas por orçamento', C.red]])) + '</div>' +
      '<p class="note reveal">Em 2026, a parcela de impressões perdidas por orçamento ficou entre ' + P(Math.min.apply(null, M.map(function (m) { return m.md.google.lostBudget; })), 0) + ' e ' + P(Math.max.apply(null, M.map(function (m) { return m.md.google.lostBudget; })), 0) + ': há demanda de busca não atendida — tema central da recomendação (página 04).</p>');

    h += fold('light', head('Resultados comerciais', 'Leads, orçamentos e vendas mês a mês', 'Passe o mouse sobre as barras para ver os valores de cada mês.' + (pc == null ? '' : ' ' + (pl == null ? 'Vendas de ' + esc(last.label.toLowerCase().replace(' ', ' de ')) : esc(last.label)) + ' em tom claro: ' + esc(PN) + ', fora dos totais e médias.')) +
      '<div class="chart-grid">' + card('chLeads', 'Leads recebidos', 'Por mês de contato · novos clientes e base', legend([['Clientes novos', C.red], ['Base / outros', C.gray]].concat(M.some(function (m) { return m.s.semTipo; }) ? [['Em classificação', '#F3B9B4']] : []))) +
      card('chFat', 'Faturamento das vendas', 'R$ fechados por mês de contato do lead', legend([['Faturamento', C.teal]])) + '</div>' +
      '<div class="cmp-grid" style="margin-top:22px">' + setL(h1, h2l) + cmp('Leads por mês', LD1, LD2, function (v) { return N(v); }) + setL(h1, h2c) + cmp('Orçamentos por mês', A1.orc, A2.orc, function (v) { return N(v); }) +
      cmp('Vendas por mês', A1.vendas, A2.vendas, function (v) { return N(v, 1); }) + cmp('Faturamento por mês', A1.vVendas, A2.vVendas, RK) + '</div>');

    var fun = [[T.leads, 'Leads recebidos', 'todos os canais', R(TMc.inv / T.leads) + '<br>de mídia por lead'], [T.qualif, 'Leads qualificados', P(T.qualif / T.leads * 100) + ' dos leads'], [T.orc, 'Orçamentos enviados', RK(T.vOrc) + ' orçados'], [T.vendas, 'Vendas fechadas', RK(T.vVendas) + ' faturados', R(TMc.inv / T.vendas) + '<br>de mídia por venda']];
    h += fold('dark', head('Funil', 'Do investimento à venda', 'Meses com mídia e comercial fechados: ' + rngL(MC) + ' de ' + YR + '. O custo de mídia por lead e por venda considera todo o investimento dividido por todos os leads e vendas da planilha.', 'ondark') +
      '<div class="sfunnel"><div class="sf invest reveal"><div class="sf-l"><b>Investimento em mídia</b><small>Google ' + RK(TMc.gs) + ' · Meta ' + RK(TMc.ms) + '</small></div><div class="sf-bar"><i style="width:100%">' + R(TMc.inv) + '</i></div><div class="sf-r"><b>' + N(TMc.res, 0) + '</b>resultados de mídia</div></div>' +
      fun.map(function (f, i) {
        var w = Math.max(8, Math.sqrt(f[0] / T.leads) * 100), rate = i ? P(f[0] / fun[i - 1][0] * 100) : '';
        return '<div class="sf reveal"><div class="sf-l"><b>' + f[1] + '</b><small>' + f[2] + '</small></div><div class="sf-bar"><i style="width:' + w + '%">' + N(f[0]) + '</i></div><div class="sf-r">' + (f[3] ? '<b>' + f[3].split('<br>')[0] + '</b>' + f[3].split('<br>')[1] : rate ? '<b>' + rate + '</b>da etapa anterior' : '') + '</div></div>';
      }).join('') + '</div>' +
      '<p class="note reveal">Largura das barras em escala de raiz quadrada. Vendas fechadas somam ' + RK(T.vVendas) + ', ou ' + R(roas) + ' para cada R$ 1 investido em mídia — as vendas incluem todos os canais, por isso a relação é indicativa, não um retorno atribuído.</p>');

    var chTot = {}; MLd.forEach(function (m) { Object.keys(m.ch).forEach(function (k) { chTot[k] = (chTot[k] || 0) + m.ch[k]; }); });
    var chRows = CH.filter(function (c) { return chTot[c[0]]; }).map(function (c) { return { l: c[0], v: chTot[c[0]], c: c[1] }; }).sort(function (a, b) { return b.v - a.v; });
    h += fold('white', head('Canais de entrada', 'De onde vêm os leads', 'Distribuição dos leads pelo canal de entrada registrado na planilha comercial.') +
      '<div class="inv-grid"><div class="chart-card hbox reveal"><p class="table-title">Leads por canal · ' + PERl + '</p>' + hbars(chRows, function (v) { var p = v / LDt * 100; return N(v) + ' · ' + (p < 0.5 ? 'menos de 1%' : P(p, 0)); }).replace('class="hbars"', 'class="hbars compact"') + '</div>' +
      card('chCh', 'Canal de entrada por mês', 'Leads por grupo de canal', legend(CH.slice(0, 7).map(function (c) { return [c[0], c[1]]; }))) + '</div>');

    var ach = [
      { tag: 'Meta Ads', big: N(bConv.md.meta.conv), title: 'Recorde de conversas no Meta', text: '<b>' + esc(bConv.label) + '</b>, a ' + R(bConv.md.meta.spend / bConv.md.meta.conv) + ' por conversa.' },
      { tag: 'Meta Ads', big: '290', title: 'Conversas do novo anúncio campeão', text: '“Vai iniciar uma nova instalação?” trouxe 290 das 345 conversas de <b>novembro</b>, a R$ 2,69 cada.' },
      { tag: 'Mídia paga', big: R(bCpr.md.cpr), title: 'Menor custo por resultado', text: '<b>' + esc(bCpr.label) + '</b>: ' + N(bCpr.md.res, 0) + ' conversões e conversas com ' + R(bCpr.md.inv) + ' investidos.' },
      { tag: 'Meta Ads', big: N(bReach.md.meta.reach), title: 'Maior alcance mensal', text: '<b>' + esc(bReach.label) + '</b>, com as campanhas de Awareness, do Dia do Eletricista (5ª edição) e do Clube do Eletricista.' },
      { tag: 'Vendas', big: RK(bFat.s.vVendas), title: 'Maior faturamento mensal', text: '<b>' + esc(bFat.label) + '</b>: ' + N(bFat.s.vendas) + ' vendas de leads do mês, ticket médio de ' + R(bFat.s.vVendas / bFat.s.vendas) + '.' },
      { tag: 'Demanda', big: N(bLeads.s.leads), title: 'Recorde de leads em um mês', text: '<b>' + esc(bLeads.label) + '</b>, contra ' + N(LDa, 0) + ' leads/mês na média do ano.' },
      { tag: 'Vendas', big: N(bOrc.s.orc), title: 'Mais orçamentos em um mês', text: '<b>' + esc(bOrc.label) + '</b>, somando ' + RK(bOrc.s.vOrc) + ' orçados.' },
      { tag: 'Conteúdo', big: N(LB.length), title: 'Posts planejados', text: plans.length + ' planos mensais com <b>' + N(nR) + ' reels</b>, ' + N(nE) + ' estáticos e ' + N(nC) + ' carrosséis.' }
    ];
    h += fold('dark', head('Principais conquistas', 'O que vale celebrar', '', 'ondark') + '<div class="ach-grid">' +
      ach.map(function (a) { return '<div class="ach hbox reveal"><span class="tag ' + (a.tag === 'Google Ads' ? 'g' : a.tag === 'Meta Ads' ? '' : 'y') + '">' + esc(a.tag) + '</span><div class="big" style="margin-top:10px">' + esc(a.big) + '</div><h4>' + esc(a.title) + '</h4><p>' + a.text + '</p></div>'; }).join('') + '</div>');

    h += fold('light', head('Linha do tempo', 'Um destaque por mês', 'Selecione um mês para ver os números de mídia e comerciais.') +
      '<div class="tlsel reveal"><div class="tl-track" id="tlTrack" style="grid-template-columns:repeat(' + M.length + ',1fr)">' + M.map(function (m) { return '<button data-tl="' + m.id + '"><i></i><span>' + esc(m.short) + '</span></button>'; }).join('') + '</div><div id="tlCard"></div></div>');
    h += pager(0) + '</main>';

    /* ===================== PÁGINA 02 · RELATÓRIOS ===================== */
    h += '<main class="page" data-page="relatorios">';
    h += phero('02 · Relatórios', 'Resultados <span class="hl">mês a&nbsp;mês</span>', 'Os ' + MD.length + ' relatórios mensais de tráfego pago e o consolidado de ' + YR + ', com o acompanhamento comercial de cada mês e acesso ao documento original.',
      [[MD.length, 'relatórios mensais'], [CS.length, 'consolidado'], [R(last.md.inv), 'investidos em ' + esc(last.short)], [N(last.md.res, 0), 'resultados em ' + esc(last.short)]], 'mapa', false, 'escritorio');


    var mapCard = function (id, title, f, fmt, leg, set) { set = set || M; var b = best(set, f), a = sum(set, f) / set.length; return '<div class="chart-card hbox reveal mapc"><div class="chart-head"><div><p class="table-title">' + title + '</p><p class="mapc-best"><b>' + fmt(a) + '</b><span>média mensal · maior: ' + esc(b.short) + ' (' + fmt(f(b)) + ')</span></p></div>' + (leg || '') + '</div><div class="chart" id="' + id + '"></div></div>'; };
    h += fold('light', head('Mapa do período', 'Os ' + M.length + ' meses em quatro indicadores', 'Passe o mouse para ver os valores. Clique em uma barra para abrir o mês.') +
      '<div class="chart-grid">' +
      mapCard('mapInv', 'Investimento em mídia', function (m) { return m.md.inv; }, RK, legend([['Google', C.blue], ['Meta', C.teal]])) +
      mapCard('mapRes', 'Resultados de mídia', function (m) { return m.md.res; }, function (v) { return N(v, 0); }, legend([['Google', C.blue], ['Meta', C.teal]])) +
      mapCard('mapLeads', 'Leads recebidos', function (m) { return m.s.leads; }, function (v) { return N(v); }, '', MLd) +
      mapCard('mapFat', 'Faturamento das vendas', function (m) { return m.s.vVendas; }, RK, '', MC) + '</div>', 'mapa');

    h += band('Como ler os relatórios', 'Cada relatório traz a visão geral de <b>Google Ads</b> e <b>Meta Ads</b>, as campanhas, palavras-chave, cidades e os principais anúncios do mês. O acompanhamento comercial mostra o que aconteceu depois do contato.', 'Resultado = conversões do Google Ads + conversas por mensagem iniciadas no Meta Ads', 'balcao');

    var consPanels = CS.map(function (c) {
      var set = M.filter(function (m) { return m.id >= c.from && m.id <= c.to; }), t = tot(set.filter(function (m) { return m.id <= ST; })), mt = mtot(set);
      var tile = function (l, val) { return '<div class="ct hbox"><span>' + l + '</span><b>' + val + '</b></div>'; };
      return '<article class="cons hbox reveal"><div class="cons-h"><div><span class="tag y">' + esc(c.periodo) + '</span><h3>' + esc(c.label) + '</h3><p>' + esc(c.intro) + '</p></div>' +
        '<div class="cons-tot"><b>' + R(mt.inv) + '</b><span>investimento em mídia · ' + set.length + ' meses</span></div></div>' +
        '<div class="cons-cols"><div><p class="plat"><i class="g"></i>Google Ads</p><div class="cons-grid">' +
        tile('Impressões', N(mt.gimp)) + tile('Cliques', N(mt.gcl)) + tile('CTR', P(mt.gcl / mt.gimp * 100, 2)) + tile('Investimento', R(mt.gs)) + tile('Conversões', N(mt.gconv, 0)) + tile('Custo/conversão', R(mt.gs / mt.gconv)) + '</div></div>' +
        '<div><p class="plat"><i class="m"></i>Meta Ads</p><div class="cons-grid">' +
        tile('Impressões', N(mt.mimp)) + tile('Cliques', N(mt.mcl)) + tile('CTR', P(mt.mcl / mt.mimp * 100, 2)) + tile('Investimento', R(mt.ms)) + tile('Conversas', N(mt.mconv)) + tile('Custo/conversa', R(mt.ms / mt.mconv)) + '</div></div></div>' +
        '<p class="plat" style="margin-top:22px"><i class="s"></i>Comercial · ' + comL + '</p><div class="cons-grid" style="grid-template-columns:repeat(6,1fr)">' +
        tile('Leads', N(ld(set.filter(function (m) { return m.id <= LT; })))) + tile('Qualificados', N(t.qualif)) + tile('Orçamentos', N(t.orc)) + tile('Valor orçado', RK(t.vOrc)) + tile('Vendas', N(t.vendas)) + tile('Faturamento', RK(t.vVendas)) + '</div>' +
        '<p class="plat" style="margin-top:26px">Destaques do período</p><div class="cons-hl">' + c.destaques.map(function (d) { return '<div><b>' + esc(d.big) + '</b><span>' + esc(d.t) + '</span><small>' + esc(d.p) + '</small></div>'; }).join('') + '</div>' +
        (c.fileNote ? '<p class="note">' + esc(c.fileNote) + '</p>' : '') + pdfBtns(c.file, c.label) + '</article>';
    });
    h += fold('dark', head('Consolidado', 'O ano em um só quadro', 'Indicadores de Google Ads, Meta Ads e do comercial somados no período.', 'ondark') +
      '<div class="chips cons-chips reveal" id="consChips"' + (CS.length < 2 ? ' style="display:none"' : '') + '>' + CS.map(function (c, i) { return '<button data-cons="' + i + '">' + esc(c.short) + '</button>'; }).join('') + '</div><div id="consDetail"></div>' +
      '<p class="note reveal">Indicadores somados dos relatórios mensais.</p>');
    h += fold('light', head('Explorar mês', 'Detalhe do mês', 'Escolha um mês para ver todos os indicadores, a variação contra o mês anterior e o relatório original.') +
      '<div class="chips reveal" id="repChips">' + M.map(function (m) { return '<button data-m="' + m.id + '">' + esc(m.short) + '</button>'; }).join('') + '</div><div id="repDetail"></div>', 'explorar');
    h += pager(1) + '</main>';

    /* ===================== PÁGINA 03 · CONTEÚDOS ===================== */
    var LF = [['', 'Todos'], ['e', 'Estáticos'], ['c', 'Carrosséis']]; // formatos da galeria
    h += '<main class="page" data-page="conteudos">';
    h += phero('03 · Conteúdos', 'Biblioteca de <span class="hl">conteúdo</span>', 'Estáticos, reels e carrosséis dos ' + plans.length + ' planos mensais de conteúdo, filtráveis por mês e por formato.',
      [[N(nE), 'estáticos'], [N(nR), 'reels'], [N(nC), 'carrosséis'], [plans.length, 'planos mensais']], 'cvisao', false, 'gravacao');
    var themes = (D.themes || []).map(function (t) { return { l: t.l, v: LB.filter(function (x) { var s = x.t.toLowerCase(); return t.k.some(function (k) { return s.indexOf(k) > -1; }); }).length }; }).sort(function (a, b) { return b.v - a.v; });
    h += fold('white', head('Visão geral', 'Cadência e formatos', 'Quantidade de posts planejados por formato em cada mês e os temas mais presentes nas legendas.') +
      '<div class="chart-grid">' + card('chFmt', 'Posts planejados por mês', 'Estáticos, reels e carrosséis', legend([['Estáticos', C.red], ['Reels', C.blue], ['Carrosséis', C.teal]])) +
      '<div class="chart-card hbox reveal"><p class="table-title">Temas em pauta</p><p class="chart-sub" style="margin-bottom:14px">Posts cuja legenda menciona cada tema (um post pode ter mais de um)</p>' + hbars(themes, function (v) { return v + ' posts'; }).replace('class="hbars"', 'class="hbars compact"') + '</div></div>' +
      '<div class="disclaimer reveal" style="margin-top:22px"><span>ⓘ</span><span>' + esc(D.info.contentNote) + '</span></div>', 'cvisao');
    h += fold('light', head('Biblioteca', 'Estáticos e carrosséis', 'Posts planejados para o feed, em ordem de data. Escolha o mês e o formato; clique em um post para ampliar ou passar as telas do carrossel.') +
      '<div class="chips lib-chips" id="libMonths">' + plans.map(function (id) { return '<button data-lm="' + id + '">' + esc(shortOf(id)) + '</button>'; }).join('') + '</div>' +
      '<div class="chips lib-fmts" id="libFmts" role="group" aria-label="Filtrar por formato">' + LF.map(function (f) { return '<button data-lf="' + f[0] + '">' + f[1] + ' <i></i></button>'; }).join('') + '</div>' +
      '<div class="lib-grid" id="libGrid"></div><div class="lib-more" id="libMore"></div>', 'biblioteca');
    h += pager(2) + '</main>';

    /* ===================== PÁGINA 04 · RECOMENDAÇÃO ===================== */
    var RC = D.recommendation;
    var cr = T.vendas / T.orc * 100, cr1 = T1.vendas / T1.orc * 100, cr2 = T2.vendas / T2.orc * 100;
    var lost26 = sum(M, function (m) { return m.md.google.lostBudget; }) / M.length;
    h += '<main class="page" data-page="recomendacao">';
    h += phero('04 · Recomendação estratégica', 'Os próximos passos da&nbsp;<span class="hl">Makro&nbsp;Service</span>', esc(RC.intro), null, 'diag', false, 'torres');
    var diag = [
      [P(lost26, 0), 'impressões perdidas por orçamento (média 2026)', 'O Google tem demanda sem verba', 'Com investimento estável em ~' + RK(pm(TM, 'gs')) + '/mês, a maior parte das buscas que poderiam exibir os anúncios ficou sem anúncio. ' + last.short + ': ' + P(last.md.google.lostBudget, 2) + '.', 'warn'],
      [R(TM.ms / TM.mconv), 'por conversa no Meta em 2026', 'Meta é o canal de conversas', N(TM.mconv) + ' conversas em 2026 (' + N(pm(TM, 'mconv'), 0) + '/mês), 96% delas na Campanha de Leads J9.' + ' ' + last.label.split(' ')[0] + ' fechou com ' + N(last.md.meta.conv) + ', a ' + R(last.md.meta.spend / last.md.meta.conv) + ' cada.', ''],
      ['84%', 'das conversas de novembro vieram de um anúncio', 'Um anúncio por vez puxa o resultado', '“Vai iniciar uma nova instalação?” trouxe 290 das 345 conversas do mês, a R$ 2,69. Até outubro esse papel foi do “CNPJ e atacado” (1.590 conversas).', 'warn'],
      [R(TM.cpr), 'por resultado de mídia em 2026', 'Custo por resultado', 'Média de ' + R(TM1.cpr) + ' de ' + P1 + ' e de ' + R(TM2.cpr) + ' de ' + P2 + ', somando conversões do Google e conversas do Meta.', TM2.cpr > TM1.cpr * 1.1 ? 'warn' : ''],
      [sg((LD2 / LD1 - 1) * 100), 'leads por mês no 2º semestre', 'A demanda comercial cresceu no ano', 'Média de ' + N(LD2, 0) + ' leads/mês de ' + P2l + ', contra ' + N(LD1, 0) + ' de ' + P1 + '.', ''],
      [P(cr), 'dos orçamentos viram venda (2026)', 'Conversão de orçamento em venda', 'A taxa foi de ' + P(cr1) + ' de ' + P1 + ' e de ' + P(cr2) + ' de ' + P2c + '. ' + (cr2 - cr1 > 1 ? 'Subiu junto com o volume de orçamentos.' : 'Mídia paga mais eficiente amplia a base de orçamentos que chega ao comercial.'), '']
    ];
    h += fold('white', head('Diagnóstico', 'O que os dados mostram') + '<div class="diag-grid">' +
      diag.map(function (d) { return '<div class="diag card hbox reveal ' + d[4] + '"><div class="big' + (d[4] ? '' : ' teal') + '">' + d[0] + '</div><span class="lbl">' + d[1] + '</span><h4>' + esc(d[2]) + '</h4><p>' + esc(d[3]) + '</p></div>'; }).join('') + '</div>', 'diag');

    h += fold('dark', head('Resultados', 'Do investimento à venda', 'Funil de ' + YR + ' (' + PERc + '): o que a mídia paga gerou e como o comercial avançou no mesmo período.', 'ondark') +
      '<div class="funnel">' + [[RK(TMc.inv), 'Investimento', 'Google ' + RK(TMc.gs) + ' · Meta ' + RK(TMc.ms)], [N(TMc.res, 0), 'Resultados de mídia', N(TMc.gconv, 0) + ' conversões + ' + N(TMc.mconv) + ' conversas'], [N(T.leads), 'Leads (todos os canais)', 'acompanhamento comercial'], [N(T.orc), 'Orçamentos', RK(T.vOrc) + ' orçados'], [N(T.vendas), 'Vendas', RK(T.vVendas) + ' faturados']].map(function (f, i) {
        return '<div class="fn hbox reveal" style="--w:' + (100 - i * 10) + '%"><b>' + f[0] + '</b><span>' + f[1] + '</span><small>' + f[2] + '</small></div>';
      }).join('') + '</div>');

    h += band('Prioridade nº 1', '<b>A busca no Google tem mais demanda do que verba.</b> Em 2026, em média ' + P(lost26, 0) + ' das impressões de Pesquisa ficaram sem anúncio por limite de orçamento: é a alavanca mais direta para gerar mais contatos.', 'Ação 01 do plano', 'eletricista');
    h += fold('white', head('Plano de ação', 'Otimizações de tráfego pago para o próximo período', 'Ordenadas pelo impacto esperado em volume e custo por resultado.') +
      '<div class="act-grid">' + RC.acoes.map(function (a, i) {
        return '<div class="act hbox reveal"><div class="act-top"><span class="act-n">0' + (i + 1) + '</span><span class="tag ' + (a.tag === 'Google Ads' ? 'g' : a.tag === 'Dados comerciais' ? 'y' : a.tag === 'Conteúdo' ? 'plan' : '') + '">' + esc(a.tag) + '</span></div><h4>' + esc(a.t) + '</h4><p>' + esc(a.p) + '</p></div>';
      }).join('') + '</div>');

    h += pager(3) + '<footer class="closing" id="contato"><div class="wrap"><h3>Obrigado.</h3><p>' + esc(D.info.closing) + '</p><p class="contact">Qualquer dúvida, fale com a gente.</p><a class="jq-wordmark" href="https://j9mkt.com.br" target="_blank" rel="noopener"><img src="assets/logo-j9.png" alt="J9 Marketing"></a><a href="#analise" class="back-top">Voltar ao início ↑</a><p class="credit">Atualizado em ' + esc(D.info.updated.split('-').reverse().join('/')) + '. Imagens de capa geradas com Magnific. Peças de conteúdo extraídas dos planos mensais originais.</p></div></footer>';
    h += '</main>';

    $('app').innerHTML = h;

    /* ---------- gráficos ---------- */
    var Nf = function (v) { return N(v); }, N0 = function (v) { return N(v, 0); };
    var Rk = function (v) { return 'R$' + N(v / 1000, 1) + ' mil'; };
    chart($('chInv'), { title: 'Investimento', labels: labels, full: fulls, partial: pi, axis: function (v) { return 'R$' + N(v); }, fmt: R,
      series: [{ name: 'Google Ads', color: C.blue, values: M.map(function (m) { return m.md.google.cost; }) }, { name: 'Meta Ads', color: C.teal, values: M.map(function (m) { return m.md.meta.spend; }) }],
      extra: function (i) { return '<div class="r"><span>Total</span><b>' + R(M[i].md.inv) + '</b></div>'; } });
    chart($('chRes'), { title: 'Resultados', labels: labels, full: fulls, partial: pi, axis: Nf, fmt: N0,
      series: [{ name: 'Conversões Google', color: C.blue, values: M.map(function (m) { return m.md.google.conv; }) }, { name: 'Conversas Meta', color: C.teal, values: M.map(function (m) { return m.md.meta.conv; }) }],
      extra: function (i) { return '<div class="r"><span>Custo/resultado</span><b>' + R(M[i].md.cpr) + '</b></div>'; } });
    chart($('chCpr'), { title: 'Custo por resultado', line: true, labels: labels, full: fulls, partial: pi, axis: function (v) { return 'R$' + N(v); }, fmt: R,
      series: [{ name: 'Google (por conversão)', color: C.blue, values: M.map(function (m) { return m.md.google.cost / m.md.google.conv; }) }, { name: 'Meta (por conversa)', color: C.teal, values: M.map(function (m) { return m.md.meta.spend / m.md.meta.conv; }) }] });
    chart($('chMconv'), { title: 'Conversas', labels: labels, full: fulls, partial: pi, axis: Nf, fmt: Nf,
      series: [{ name: 'Conversas', color: C.teal, values: M.map(function (m) { return m.md.meta.conv; }) }],
      extra: function (i) { return '<div class="r"><span>Custo/conversa</span><b>' + R(M[i].md.meta.spend / M[i].md.meta.conv) + '</b></div>'; } });
    chart($('chReach'), { title: 'Alcance', labels: labels, full: fulls, partial: pi, axis: function (v) { return N(v / 1000, 0) + ' mil'; }, fmt: Nf,
      series: [{ name: 'Alcance', color: C.gold, values: M.map(function (m) { return m.md.meta.reach; }) }] });
    chart($('chCtr'), { title: 'CTR', line: true, labels: labels, full: fulls, partial: pi, axis: function (v) { return N(v, 0) + '%'; }, fmt: function (v) { return P(v, 2); },
      series: [{ name: 'Google Ads', color: C.blue, values: M.map(function (m) { return m.md.google.clicks / m.md.google.imp * 100; }) }, { name: 'Meta Ads', color: C.teal, values: M.map(function (m) { return m.md.meta.clicks / m.md.meta.imp * 100; }) }] });
    chart($('chLost'), { title: 'Impressões perdidas', line: true, labels: labels, full: fulls, partial: pi, axis: function (v) { return N(v, 0) + '%'; }, fmt: function (v) { return P(v, 2); },
      series: [{ name: 'Perdidas por orçamento', color: C.red, values: M.map(function (m) { return m.md.google.lostBudget; }) }] });
    chart($('chLeads'), { title: 'Leads', labels: labels, full: fulls, partial: pl, partialNote: PN, axis: Nf, fmt: Nf,
      series: [{ name: 'Clientes novos', color: C.red, values: M.map(function (m) { return m.s.novos; }) }, { name: 'Base / outros', color: C.gray, values: M.map(function (m) { return m.s.leads - m.s.novos - (m.s.semTipo || 0); }) }, { name: 'Em classificação', color: '#F3B9B4', values: M.map(function (m) { return m.s.semTipo || null; }) }],
      extra: function (i) { return '<div class="r"><span>Total</span><b>' + N(M[i].s.leads) + '</b></div>'; } });
    chart($('chFat'), { title: 'Faturamento', labels: labels, full: fulls, partial: pc, partialNote: PN, axis: function (v) { return N(v / 1000, 0) + ' mil'; }, fmt: R,
      series: [{ name: 'Faturamento', color: C.teal, values: M.map(function (m) { return m.s.vVendas; }) }],
      extra: function (i) { var s = M[i].s; return '<div class="r"><span>Vendas</span><b>' + N(s.vendas) + '</b></div><div class="r"><span>Ticket médio</span><b>' + (s.vendas ? R(s.vVendas / s.vendas) : '—') + '</b></div>'; } });
    chart($('chCh'), { title: 'Canais', labels: labels, full: fulls, partial: pl, partialNote: PN, axis: Nf, fmt: Nf,
      series: CH.map(function (c) { return { name: c[0], color: c[1], values: M.map(function (m) { return m.ch[c[0]] || 0; }) }; }) });
    var goMonth = function (i) { selRep(M[i].id); setTimeout(function () { $('explorar').scrollIntoView({ behavior: 'smooth' }); }, 30); };
    var mk = function (id, series, axis, fmt, part) { chart($(id), { title: id, labels: labels, full: fulls, partial: part == null ? pi : part, partialNote: PN, axis: axis, fmt: fmt, series: series, click: goMonth }); };
    mk('mapInv', [{ name: 'Google Ads', color: C.blue, values: M.map(function (m) { return m.md.google.cost; }) }, { name: 'Meta Ads', color: C.teal, values: M.map(function (m) { return m.md.meta.spend; }) }], function (v) { return 'R$' + N(v); }, R);
    mk('mapRes', [{ name: 'Conversões Google', color: C.blue, values: M.map(function (m) { return m.md.google.conv; }) }, { name: 'Conversas Meta', color: C.teal, values: M.map(function (m) { return m.md.meta.conv; }) }], Nf, N0);
    mk('mapLeads', [{ name: 'Leads', color: C.red, values: M.map(function (m) { return m.s.leads; }) }], Nf, Nf, pl);
    mk('mapFat', [{ name: 'Faturamento', color: C.navy, values: M.map(function (m) { return m.s.vVendas; }) }], function (v) { return N(v / 1000, 0) + ' mil'; }, R, pc);
    var CT = plans.map(function (id) { var a = LB.filter(function (x) { return x.m === id; }); return { id: id, e: a.filter(function (x) { return x.f === 'e'; }).length, r: a.filter(function (x) { return x.f === 'r'; }).length, c: a.filter(function (x) { return x.f === 'c'; }).length, s: a.filter(function (x) { return x.f === 's'; }).length, n: a.length }; });
    chart($('chFmt'), { title: 'Posts por formato', labels: CT.map(function (c) { return shortOf(c.id); }), full: CT.map(function (c) { return labelOf(c.id); }), partial: null, axis: Nf, fmt: Nf,
      series: [{ name: 'Estáticos', color: C.red, values: CT.map(function (c) { return c.e; }) }, { name: 'Reels', color: C.blue, values: CT.map(function (c) { return c.r; }) }, { name: 'Carrosséis', color: C.teal, values: CT.map(function (c) { return c.c; }) }],
      extra: function (i) { return '<div class="r"><span>Total</span><b>' + CT[i].n + '</b></div>'; } });

    /* ---------- exploradores ---------- */
    var selCons = function (i) {
      $('consDetail').innerHTML = consPanels[i]; reveal(['consDetail']);
      [].forEach.call(document.querySelectorAll('#consChips button'), function (b) { b.classList.toggle('on', +b.dataset.cons === i); });
    };
    var selRep = function (id) {
      var m = M.filter(function (x) { return x.id === id; })[0], p = M[M.indexOf(m) - 1], s = m.s, ps = p && p.s, md = m.md, pmd = p && p.md;
      var part = id > ST, partL = id > LT;
      var c = function (k, inv) { return ps && !(k === 'leads' ? partL : part) ? chg(s[k], ps[k], inv) : ''; };
      var cg = function (v, pv, inv) { return pmd ? chg(v, pv, inv) : ''; };
      var g = md.google, mt = md.meta, pg = pmd && pmd.google, pmt = pmd && pmd.meta;
      var chRows = CH.filter(function (x) { return m.ch[x[0]]; }).map(function (x) { return { l: x[0], v: m.ch[x[0]], c: x[1] }; }).sort(function (a, b) { return b.v - a.v; });
      $('repDetail').innerHTML = '<div class="xp card hbox"><div class="xp-h"><div><h3>' + esc(m.label) + '</h3><p class="chart-sub">Mês completo' + (p ? ' · variações vs. ' + esc(p.label) : '') + '</p></div><div class="xp-tot"><b>' + R(md.inv) + '</b><span>investimento em mídia no mês</span></div></div>' +
        '<div class="media-grid"><div><p class="plat"><i class="g"></i>Google Ads</p><div class="kpi-grid">' + kpi('Impressões', N(g.imp), cg(g.imp, pg && pg.imp)) + kpi('Cliques', N(g.clicks), cg(g.clicks, pg && pg.clicks)) + kpi('CTR', P(g.clicks / g.imp * 100, 2), cg(g.clicks / g.imp, pg && pg.clicks / pg.imp)) +
        kpi('Investimento', R(g.cost), cg(g.cost, pg && pg.cost)) + kpi('Conversões', N(g.conv, g.conv % 1 ? 2 : 0), cg(g.conv, pg && pg.conv)) + kpi('Custo/conversão', R(g.cost / g.conv), cg(g.cost / g.conv, pg && pg.cost / pg.conv, true)) + '</div>' +
        '<p class="note">Impressões perdidas por orçamento (Pesquisa): ' + P(g.lostBudget, 2) + '.</p></div>' +
        '<div><p class="plat"><i class="m"></i>Meta Ads</p><div class="kpi-grid">' + kpi('Impressões', N(mt.imp), cg(mt.imp, pmt && pmt.imp)) + kpi('Alcance', N(mt.reach), cg(mt.reach, pmt && pmt.reach)) + kpi('Cliques', N(mt.clicks), cg(mt.clicks, pmt && pmt.clicks)) +
        kpi('Investimento', R(mt.spend), cg(mt.spend, pmt && pmt.spend)) + kpi('Conversas', N(mt.conv), cg(mt.conv, pmt && pmt.conv)) + kpi('Custo/conversa', R(mt.spend / mt.conv), cg(mt.spend / mt.conv, pmt && pmt.spend / pmt.conv, true)) + '</div></div></div>' +
        '<p class="plat" style="margin-top:22px"><i class="s"></i>Comercial' + (part ? ' · ' + (partL ? esc(PN) : 'leads do mês completo · demais ' + esc(PN.replace('parcial ', ''))) : '') + '</p><div class="xp-cols"><div class="kpi-grid">' + kpi('Leads', N(s.leads), c('leads')) + kpi('Qualificados', N(s.qualif), c('qualif')) + kpi('Orçamentos', N(s.orc), c('orc')) +
        kpi('Valor orçado', RK(s.vOrc), c('vOrc')) + kpi('Vendas', N(s.vendas), c('vendas')) + kpi('Faturamento', R(s.vVendas), c('vVendas')) + '</div>' +
        '<div><p class="table-title" style="margin-bottom:6px">Canais de entrada</p>' + hbars(chRows, function (v) { return N(v) + ' · ' + P(v / s.leads * 100, 0); }).replace('class="hbars"', 'class="hbars compact"') + '</div></div>' +
        (md.highlight ? '<div class="hl-box" style="margin-top:18px"><span class="hl-l">Destaque do mês</span>' + md.highlight + '</div>' : '') +
        pdfBtns(md.report, 'Relatório · ' + m.label, true) + '</div>';
      reveal(['repDetail']); [].forEach.call(document.querySelectorAll('#repChips button'), function (b) { b.classList.toggle('on', b.dataset.m === id); });
    };
    var PAGE = 12, lib = { mo: plans[plans.length - 1], f: '', n: PAGE };
    var pgFile = function (m, p) { return m + '-p' + (p < 10 ? '0' : '') + p + '.jpg'; };
    var dayKey = function (x) { var p = x.d.split('/'); return +p[1] * 100 + +p[0]; };
    var renderLib = function () {
      var all = LB.filter(function (x) { return (x.f === 'e' || x.f === 'c') && x.m === lib.mo && !x.h; }).sort(function (a, b) { return dayKey(a) - dayKey(b); });
      var of = function (f) { return all.filter(function (x) { return !f || x.f === f; }); };
      var items = of(lib.f), html = '';
      items.slice(0, lib.n).forEach(function (x) {
        var k = x.f, yr = x.m.slice(0, 4), fmt = k === 'e' ? 'Estático' : 'Carrossel', cap = fmt + ' · ' + x.d + '/' + yr;
        var pgs = x.pg || [], thumb = pgs.length ? 'assets/lib/c/' + pgFile(x.m, pgs[0]) : '', full = pgs.length ? 'assets/lib/' + pgFile(x.m, pgs[0]) : '';
        var files = pgs.length ? [thumb].concat(pgs.slice(1).map(function (p) { return 'assets/lib/' + pgFile(x.m, p); })) : [];
        var SL = window.SLIDES || {}, sl = [];
        pgs.slice(1).forEach(function (p) { var key = pgFile(x.m, p).replace('.jpg', ''), n = SL[key] || 0; for (var j = 1; j <= n; j++) sl.push('assets/lib/s/' + key + '-' + j + '.jpg'); });
        if (k === 'c' && sl.length) files = sl;
        var attr = !files.length ? '' : files.length > 1 ? ' data-slides="' + esc(files.join('|')) + '" data-cap="' + esc(cap) + '"' : ' data-img="' + thumb + '" data-cap="' + esc(cap) + '"';
        html += '<div class="lcard hbox' + (files.length ? '' : ' noimg') + '"' + attr + (files.length ? ' role="button" tabindex="0"' : '') + '>' + (files.length ? '<span class="lc-img ' + k + '"><img src="' + thumb + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + full + '\'"><span class="fmt ' + k + '">' + fmt + '</span>' + (files.length > 1 ? '<i>' + files.length + ' lâminas</i>' : '') + '</span>'
          : '<span class="lc-img lc-txt"><span class="fmt ' + k + '">' + fmt + '</span><b>Peça em produção</b></span>') +
          '<span class="lc-d">' + esc(x.d + '/' + yr) + '</span><span class="lc-t">' + (x.t || '').split('\n').map(function (p) { return '<span class="lp">' + esc(p) + '</span>'; }).join('') + '</span>' + ((x.t || '').length > 170 || (x.t || '').split('\n').length > 3 ? '<button type="button" class="lc-more">Ver legenda ▾</button>' : '') + '</div>';
      });
      $('libGrid').innerHTML = html || '<p class="note">Sem posts deste formato no mês selecionado.</p>';
      $('libMore').innerHTML = '<p class="note">' + Math.min(lib.n, items.length) + ' de ' + items.length + ' posts · ' + esc(labelOf(lib.mo)) + '</p><div class="btn-row" style="margin:0">' +
        (items.length > lib.n ? '<button class="btn light" data-more="1">Mostrar mais</button>' : '') + '</div>';
      [].forEach.call(document.querySelectorAll('#libMonths button'), function (b) { b.classList.toggle('on', b.dataset.lm === lib.mo); });
      [].forEach.call(document.querySelectorAll('#libFmts button'), function (b) { var on = b.dataset.lf === lib.f; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('i').textContent = of(b.dataset.lf).length; });
    };
    var selTl = function (id) {
      var m = M.filter(function (x) { return x.id === id; })[0], s = m.s, md = m.md;
      $('tlCard').innerHTML = '<div class="tl-card hbox"><div class="tl-main"><span class="tl-d">' + esc(m.label) + '</span>' +
        '<p class="tl-hl"><b>' + R(md.inv) + '</b> investidos geraram <b>' + N(md.google.conv, 0) + ' conversões</b> no Google e <b>' + N(md.meta.conv) + ' conversas</b> no Meta, a ' + R(md.cpr) + ' por resultado.</p>' +
        '<p class="tl-hl" style="font-size:15px">No comercial' + (id > LT ? ' (' + esc(PN) + ')' : '') + ': ' + N(s.leads) + ' leads, ' + N(s.orc) + ' orçamentos e ' + N(s.vendas) + ' vendas (' + R(s.vVendas) + ')' + (id > ST && id <= LT ? '. Orçamentos e vendas: ' + esc(PN) : '') + '.' + (md.highlight ? ' ' + md.highlight : '') + '</p>' +
        '<div class="btn-row"><button class="btn" data-pdf="' + esc(md.report) + '" data-title="Relatório · ' + esc(m.label) + '">▣ Ver relatório completo</button><a class="btn light" href="#relatorios" data-month="' + m.id + '">Explorar o mês →</a></div></div>' +
        '<div class="tl-kpis">' + [[RK(md.inv), 'investimento'], [N(md.res, 0), 'resultados de mídia'], [N(s.leads), 'leads' + (id > LT ? ' (parcial)' : '')], [RK(s.vVendas), 'em vendas' + (id > ST ? ' (parcial)' : '')]].map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span></div>'; }).join('') + '</div></div>';
      [].forEach.call(document.querySelectorAll('#tlTrack button'), function (b) { b.classList.toggle('on', b.dataset.tl === id); });
    };
    document.addEventListener('click', function (e) { var b = e.target.closest('.lc-more'); if (!b) return; e.stopPropagation(); var c = b.closest('.lcard'), on = c.classList.toggle('open'); b.textContent = on ? 'Ocultar legenda ▴' : 'Ver legenda ▾'; }, true);
    document.addEventListener('keydown', function (e) { var c = e.target.closest && e.target.closest('.lcard[role=button]'); if (c && e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.click(); } });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-cons],[data-m],[data-tl],[data-month],[data-pdf],[data-img],[data-slides],[data-lm],[data-lf],[data-more]'); if (!t) return;
      if (t.dataset.pdf) { e.preventDefault(); openPdf(t.dataset.pdf, t.dataset.title); }
      else if (t.dataset.img) openImg(t.dataset.img, t.dataset.cap);
      else if (t.dataset.cons) selCons(+t.dataset.cons);
      else if (t.dataset.tl) selTl(t.dataset.tl);
      else if (t.closest('#repChips')) selRep(t.dataset.m);
      else if (t.dataset.slides) openSlides(t.dataset.slides.split('|'), t.dataset.cap, 0);
      else if (t.dataset.lm) { lib.mo = t.dataset.lm; lib.n = PAGE; renderLib(); }
      else if (t.dataset.lf != null) { lib.f = t.dataset.lf; lib.n = PAGE; renderLib(); }
      else if (t.dataset.more) { lib.n += PAGE; renderLib(); }
      else if (t.dataset.month) { e.preventDefault(); selRep(t.dataset.month); location.hash = 'relatorios'; setTimeout(function () { $('explorar').scrollIntoView(); }, 30); }
    });
    selCons(0); selRep(last.id); selTl(last.id); renderLib();
    initUI();
  }

  /* ---------- modal (PDF / imagem) ---------- */
  function modal() {
    var d = $('viewer'); if (d) return d;
    d = document.createElement('dialog'); d.id = 'viewer'; d.className = 'viewer';
    d.innerHTML = '<div class="vw-h"><b id="vwT"></b><div><button class="btn light" id="vwD" hidden>⤓ Baixar PNG</button><a id="vwO" class="btn light" target="_blank" rel="noopener">↗ Nova aba</a><button class="btn" id="vwX">✕ Fechar</button></div></div><div class="vw-b" id="vwB"></div>';
    document.body.appendChild(d);
    $('vwX').onclick = function () { d.close(); };
    $('vwD').onclick = function () { if (dlImg) downloadPng(dlImg.src, dlImg.name); };
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { $('vwB').innerHTML = ''; });
    return d;
  }
  function openPdf(p, t) { var d = modal(); setDl(null); $('vwT').textContent = t || 'Documento'; $('vwO').href = encodeURI(p); $('vwB').innerHTML = '<iframe src="' + encodeURI(p) + (/\.pdf$/i.test(p) ? '#view=FitH' : '') + '" title="' + esc(t) + '"></iframe>'; d.showModal(); }
  function openSlides(files, cap, i) {
    var d = modal(), n = files.length;
    var show = function () {
      $('vwT').textContent = (cap || '') + ' · lâmina ' + (i + 1) + ' de ' + n; $('vwO').href = files[i];
      setDl(files[i], (cap || 'post') + (n > 1 ? ' lamina ' + (i + 1) : ''));
      $('vwB').innerHTML = '<button class="sl-nav prev" aria-label="Anterior">‹</button><img src="' + files[i] + '" alt="Página ' + (i + 1) + '"><button class="sl-nav next" aria-label="Próxima">›</button>';
      $('vwB').querySelector('.prev').onclick = function () { i = (i - 1 + n) % n; show(); };
      $('vwB').querySelector('.next').onclick = function () { i = (i + 1) % n; show(); };
    };
    show(); if (!d.open) d.showModal();
  }
  function openImg(s, cap) { var d = modal(); setDl(s, cap); $('vwT').textContent = cap || 'Imagem'; $('vwO').href = s; $('vwB').innerHTML = '<img src="' + s + '" alt="' + esc(cap) + '">'; d.showModal(); }
  var dlImg = null;
  function setDl(src, name) { dlImg = src ? { src: src, name: name } : null; $('vwD').hidden = !src; }
  function downloadPng(src, name) {
    var file = 'makro-' + String(name || 'imagem').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
    var im = new Image();
    im.onload = function () {
      var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, 0, 0);
      cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }, 'image/png');
    };
    im.src = src;
  }

  var PAGES = [['analise', 'Análise consolidada'], ['relatorios', 'Relatórios'], ['conteudos', 'Conteúdos'], ['recomendacao', 'Recomendação estratégica']];
  function initUI() {
    var fill = $('scrollFill');
    var up = function () { var d = document.documentElement, mx = d.scrollHeight - d.clientHeight; fill.style.width = (mx > 0 ? d.scrollTop / mx * 100 : 0) + '%'; };
    addEventListener('scroll', up, { passive: true }); up();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    var links = [].slice.call(document.querySelectorAll('#navLinks a')), pages = [].slice.call(document.querySelectorAll('.page'));
    var route = function () {
      var id = location.hash.slice(1);
      if (!PAGES.some(function (p) { return p[0] === id; })) id = PAGES[0][0];
      pages.forEach(function (p) { p.hidden = p.dataset.page !== id; });
      links.forEach(function (a) { a.classList.toggle('active', a.dataset.sec === id); });
      document.title = 'Makro Service · Painel de Marketing 2026 · ' + PAGES.filter(function (p) { return p[0] === id; })[0][1];
      window.scrollTo(0, 0); up();
    };
    addEventListener('hashchange', route); route();
    document.addEventListener('click', function (e) { var a = e.target.closest('[data-scroll]'); if (a) { e.preventDefault(); $(a.dataset.scroll).scrollIntoView({ behavior: 'smooth' }); } });
  }
  function pager(i) {
    var p = PAGES[i - 1], n = PAGES[i + 1];
    return '<nav class="pager"><div class="wrap">' +
      (p ? '<a href="#' + p[0] + '"><small>← Anterior</small>' + p[1] + '</a>' : '<span></span>') +
      (n ? '<a class="next" href="#' + n[0] + '"><small>Próxima →</small>' + n[1] + '</a>' : '<span></span>') + '</div></nav>';
  }
})();
