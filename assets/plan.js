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

  /* ===== sezon i odcinek =====
     Program może mieć:
     - ep   : pokaż na kafelku, jaki sezon i odcinek leci,
     - seasons / eps : zakres do losowania (liczba sezonów, liczba odcinków w sezonie) – działa, gdy program nie ma linku (plansza),
     - go   : adres programu w Lëtz Go (slug). Wtedy sezony i odcinki (oraz ich linki) są czytane z go/programs.json,
     - skip : słowa (po przecinku); odcinki z takim słowem w tytule nie biorą udziału w losowaniu.
     Wylosowany odcinek zależy tylko od programu, dnia i godziny startu, więc jest taki sam u każdego widza. */
  function fold(s) { s = String(s == null ? '' : s).toLowerCase(); try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') } catch (e) { } return s.replace(/ł/g, 'l') }
  function words(str) { return String(str || '').split(/[,;\n]+/).map(function (x) { return fold(x.trim()) }).filter(Boolean) }

  // odcinki programu z Lëtz Go, które wolno losować (po odrzuceniu tych ze słowem z "skip"); null = brak danych Go
  function goEps(tr, goMap) {
    var g = tr && tr.go && goMap && goMap[tr.go];
    if (!g) return null;
    var bad = words(tr.skip), ok = [], all = 0;
    (g.seasons || []).forEach(function (s, si) {
      (s.episodes || []).forEach(function (e, ei) {
        if (!e) return;
        all++;
        var t = fold(e.t);
        if (bad.some(function (w) { return t.indexOf(w) >= 0 })) return;
        ok.push({ si: si, ei: ei, s: s, e: e })
      })
    });
    ok.total = all; ok.prog = g;
    return ok
  }

  // wylosowany odcinek dla pozycji planu: { label, title, v, go } albo null (wtedy program gra jak dotąd)
  function episode(tr, day, start, goMap) {
    if (!tr) return null;
    var r = rng((tr.id || '') + '|' + day + '|' + start + '|odc');
    if (tr.go) {
      var pool = goEps(tr, goMap);
      if (!pool) return null;
      if (!pool.length) return { go: 1, v: '', label: '', title: '' };
      var x = pool[Math.floor(r() * pool.length)], sn = String(x.s.name || '').trim() || ('Sezon ' + (x.si + 1));
      return { go: 1, v: String(x.e.v || '').trim(), title: String(x.e.t || '').trim(), label: tr.ep ? sn + ' · Odcinek ' + (x.ei + 1) : '' }
    }
    if (tr.ep && !String(tr.v || '').trim()) {
      var S = Math.floor(+tr.seasons) || 0, E = Math.floor(+tr.eps) || 0, parts = [];
      if (S < 1 && E < 1) return null;
      if (S >= 1) parts.push('Sezon ' + (1 + Math.floor(r() * S)));
      if (E >= 1) parts.push('Odcinek ' + (1 + Math.floor(r() * E)));
      return { go: 0, v: '', title: '', label: parts.join(' · ') }
    }
    return null
  }

  var Plan = { today: today, build: build, at: at, hms: hms, fmt: fmt, warsaw: warsaw, DAY: DAY, episode: episode, goEps: goEps, words: words, fold: fold };
  if (typeof module !== 'undefined' && module.exports) module.exports = Plan; else root.Plan = Plan;
})(this);
