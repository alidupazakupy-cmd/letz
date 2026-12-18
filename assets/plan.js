/* Lëtz TV – silnik losowej ramówki (kopia listen/plan.js: programy zamiast utworów, bez wymogu pola f).
   Oryginał: Lëtz Listen – silnik ramówki (wspólny dla playera i panelu).
   Doba (czas polski) to jeden ciąg pozycji od 00:00 do 24:00.
   - Przypięty utwór startuje dokładnie o swojej godzinie i gra tylko wtedy.
   - Resztę doby wypełnia rotacja pozostałych (włączonych) utworów: w kolejności z "order"
     (kolejka ustawiana w panelu przeciąganiem); gdy "order" nie ma, tasowana wg "seed".
     Rotacja dobiera utwory tak, żeby mieściły się przed następnym przypięciem; gdy żaden się
     nie mieści, ostatni zostaje ucięty (player wyciesza go w ostatnich sekundach).
   - Plan jest ten sam co dzień i identyczny u każdego słuchacza. */
(function (root) {
  var DAY = 86400, MINCUT = 30;

  function seed(s) { for (var i = 0, h = 1779033703 ^ s.length; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19 } h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^ h >>> 16) >>> 0 }
  function rng(s) { var a = seed(s); return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x } return a }
  function pad(n) { return (n < 10 ? '0' : '') + n }
  function hms(t) { var m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(t || ''); return m ? +m[1] * 3600 + +m[2] * 60 + (+m[3] || 0) : null }
  function fmt(s, sec) { s = Math.round(s); var h = Math.floor(s / 3600) % 24, m = Math.floor(s % 3600 / 60); return pad(h) + ':' + pad(m) + (sec ? ':' + pad(s % 60) : '') }

  function build(D) {
    var tracks = (D.tracks || []).filter(function (t) { return t && t.d > 0 }), by = {};
    tracks.forEach(function (t) { by[t.id] = t });
    var pins = (D.slots || []).map(function (s) { return { s: hms(s.time), t: by[s.track], ref: s } })
      .filter(function (x) { return x.t && x.s != null && x.s < DAY })
      .sort(function (a, b) { return a.s - b.s }), pinned = {};
    pins.forEach(function (p) { pinned[p.t.id] = 1 });

    // rotacja = włączone utwory, które nie są przypięte (przypięte grają tylko o swojej godzinie)
    var pool = tracks.filter(function (t) { return t.on !== false && !pinned[t.id] });
    if (!pool.length) pool = tracks.filter(function (t) { return t.on !== false });

    // kolejka ustawiona ręcznie w panelu: rotacja idzie dokładnie w tej kolejności
    var ordered = Array.isArray(D.order) && D.order.length > 0;
    if (ordered) {
      var ix = {};
      D.order.forEach(function (id, i) { ix[id] = i });
      pool = pool.map(function (t, i) { return [t, i] })
        .sort(function (a, b) {
          var x = a[0].id in ix ? ix[a[0].id] : 1e9 + a[1], y = b[0].id in ix ? ix[b[0].id] : 1e9 + b[1];
          return x - y
        }).map(function (p) { return p[0] });
    }

    var out = [], t = 0, queue = [], cyc = 0, last = null, sd = D.seed || 'letz', skipped = [];
    function top() { while (pool.length && queue.length < pool.length) queue = queue.concat(ordered ? pool : shuffle(pool, rng(sd + '#' + (cyc++)))) }

    function fill(to) {
      var g = 0;
      while (t < to && pool.length && g++ < 20000) {
        var gap = to - t, i, pick = -1, tr;
        top();
        for (i = 0; i < pool.length; i++) if (queue[i].d <= gap && (queue[i] !== last || pool.length < 2)) { pick = i; break }
        if (pick < 0) for (i = 0; i < pool.length; i++) if (queue[i].d <= gap) { pick = i; break }
        if (pick >= 0) { tr = queue.splice(pick, 1)[0]; out.push({ s: t, d: tr.d, t: tr }); t += tr.d; last = tr; continue }
        if (gap >= MINCUT) {
          tr = queue.splice(queue[0] === last && pool.length > 1 ? 1 : 0, 1)[0];
          out.push({ s: t, d: gap, t: tr, cut: true }); t = to; last = tr; continue
        }
        break;
      }
      if (t < to) { out.push({ s: t, d: to - t, t: null }); t = to }
    }

    var lastPin = null;
    pins.forEach(function (p) {
      if (lastPin && lastPin.s >= p.s) { skipped.push(p.ref); return }          // dwa przypięcia o tej samej godzinie
      if (p.s < t) { var pv = out[out.length - 1]; pv.d = p.s - pv.s; pv.cut = true; t = p.s } // poprzednie przypięcie nachodzi
      else fill(p.s);
      var it = { s: p.s, d: p.t.d, t: p.t, pin: p.ref };
      out.push(it); t = p.s + it.d; lastPin = it;
    });
    if (t > DAY) { var l = out[out.length - 1]; l.d = DAY - l.s; l.cut = true } else fill(DAY);

    out.pool = pool; out.skipped = skipped;
    return out;
  }

  // pozycja planu, w której znajduje się sekunda doby s
  function at(P, s) { var lo = 0, hi = P.length - 1; while (lo < hi) { var m = (lo + hi + 1) >> 1; if (P[m].s <= s) lo = m; else hi = m - 1 } return lo }

  // sekundy od północy w Polsce
  function warsaw() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value });
    return +p.hour * 3600 + +p.minute * 60 + +p.second;
  }

  // data w Polsce (RRRR-MM-DD): przy losowaniu codziennym zmienia sie o polnocy
  function today() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value });
    return p.year + '-' + p.month + '-' + p.day;
  }

  var Plan = { today: today, build: build, at: at, hms: hms, fmt: fmt, warsaw: warsaw, DAY: DAY };
  if (typeof module !== 'undefined' && module.exports) module.exports = Plan; else root.Plan = Plan;
})(this);
