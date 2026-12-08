/* ===== Motor de quiz partilhado (Estudo do Meio, Português, Inglês) ===== */
(function () {
  'use strict';
  var MA = window.MA, $ = MA.$, R = MA.R, pick = MA.pick, shuffle = MA.shuffle;

  /* Opções de resposta: correto + distratores, baralhados. */
  function choices(ans, wrongs, fmt) {
    var all = [ans].concat(shuffle(wrongs.filter(function (w) { return w !== ans; })).slice(0, 3));
    return shuffle(all.map(function (v) {
      return { html: fmt ? fmt(v) : String(v), ok: v === ans };
    }));
  }

  function QUIZ(cfg) {
    var LEVELS = cfg.levels, KEY = cfg.key, LANG = cfg.lang || 'pt-PT';
    var MIX = { id: 'mix', ic: '🏆', nm: 'Desafio', big: '10 perguntas misturadas de todos os temas', col: '#ffe600' };
    var S = { lvl: null, i: 0, N: 8, score: 0, streak: 0, ok: 0, locked: false, used: {}, q: null };

    function level(id) {
      if (id === 'mix') return MIX;
      for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
      return null;
    }

    function renderMenu() {
      var h = '', ts = 0, tb = 0;
      LEVELS.concat([MIX]).forEach(function (L) {
        var d = MA.gsave(KEY + '_' + L.id); ts += d.stars; tb += d.best;
        var full = L.id === 'mix';
        h += '<a class="card" style="--c:' + L.col + (full ? ';grid-column:1/-1' : '') + '" href="#" data-l="' + L.id + '">'
          + '<span class="ic">' + L.ic + '</span><span class="nm">' + L.nm + '</span>'
          + '<span class="ds">' + L.big + '</span><span class="st">' + MA.starsHTML(d.stars) + '</span>'
          + '<span class="best">' + (d.best ? 'Melhor: ' + d.best + '/' + (full ? 10 : 8) : 'ainda não jogaste') + '</span></a>';
      });
      $('grid').innerHTML = h;
      $('totStars').textContent = ts; $('totBest').textContent = tb;
      var note = $('voiceNote');
      if (note) note.innerHTML = MA.hasVoice('pt-PT') === false
        ? '🔈 Não encontrei a voz em português de Portugal neste aparelho. Instala a voz "Português (Portugal)" nas definições de voz do sistema.'
        : '';
      Array.prototype.forEach.call(document.querySelectorAll('#grid .card'), function (c) {
        c.addEventListener('click', function (e) { e.preventDefault(); MA.SFX.click(); start(c.getAttribute('data-l')); });
      });
    }

    function genQ() {
      var L = S.lvl === 'mix' ? pick(LEVELS) : level(S.lvl);
      var q, tries = 0;
      do { q = L.gen(); q.sig = JSON.stringify([L.id, q.prompt, q.visual]); tries++; }
      while (S.used[q.sig] && tries < 30);
      S.used[q.sig] = 1;
      return q;
    }

    function start(lvl) {
      S.lvl = lvl; S.i = 0; S.score = 0; S.streak = 0; S.ok = 0; S.used = {};
      var info = level(lvl);
      S.N = lvl === 'mix' ? 10 : 8;
      $('lvTitle').textContent = info.ic + ' ' + info.nm;
      $('menu').style.display = 'none'; $('end').style.display = 'none'; $('game').style.display = 'block';
      nextQ();
    }

    function nextQ() {
      S.i++; S.locked = false;
      if (S.i > S.N) { finish(); return; }
      var q = genQ(); S.q = q;
      $('qNum').textContent = S.i + '/' + S.N;
      $('qStars').textContent = S.score;
      $('streak').textContent = S.streak;
      $('qPrompt').textContent = q.prompt;
      $('qVisual').innerHTML = q.visual || '';
      $('tip').textContent = q.hint || '';
      $('feedback').textContent = ''; $('feedback').className = 'msg';
      var box = $('opts'); box.className = 'opts ' + (q.layout || ''); box.innerHTML = '';
      q.opts.forEach(function (o) {
        var b = document.createElement('button'); b.className = 'opt'; b.innerHTML = o.html;
        b.addEventListener('click', function () { choose(b, o, q); });
        box.appendChild(b);
      });
      speakQuestion();
    }

    function speakQuestion() {
      var q = S.q;
      MA.say(q.speak || q.prompt, q.speakLang || LANG);
    }

    function choose(btn, opt, q) {
      if (S.locked) return; S.locked = true;
      Array.prototype.forEach.call($('opts').children, function (b) { b.disabled = true; });
      var fb = $('feedback'), lang = q.ansLang || LANG;
      if (opt.ok) {
        S.ok++; S.score++; S.streak++;
        btn.classList.add('ok'); fb.className = 'msg win'; fb.innerHTML = '✅ Correto! ' + (q.ansText || '');
        MA.SFX.ok(); MA.say(q.ansSay || 'Muito bem!', lang);
        if (S.streak >= 3) MA.confetti(30);
      } else {
        S.streak = 0; btn.classList.add('no');
        Array.prototype.forEach.call($('opts').children, function (b, i) { if (q.opts[i].ok) b.classList.add('ok'); });
        fb.className = 'msg lose'; fb.innerHTML = '❌ ' + (q.ansText || 'Quase!');
        MA.SFX.no(); MA.say(q.ansSay || 'Quase! Tenta outra vez.', lang);
      }
      setTimeout(nextQ, opt.ok ? 1400 : 2200);
    }

    function finish() {
      $('game').style.display = 'none'; $('end').style.display = 'block';
      var stars = MA.starsFor(S.ok, S.N);
      MA.record(KEY + '_' + S.lvl, S.ok, stars);
      MA.record(KEY, S.ok, stars);
      var info = level(S.lvl);
      $('endIc').textContent = stars === 3 ? '🏆' : info.ic;
      $('endTitle').textContent = stars === 3 ? 'PERFEITO!' : (stars === 2 ? 'Muito bom!' : (stars === 1 ? 'Bom trabalho!' : 'Pratica mais!'));
      $('endStars').innerHTML = MA.starsHTML(stars);
      $('endText').textContent = 'Acertaste ' + S.ok + ' de ' + S.N + ' perguntas.';
      if (stars === 3) { MA.SFX.win(); MA.confetti(120); } else if (stars >= 1) { MA.SFX.win(); MA.confetti(40); } else { MA.SFX.lose(); }
      MA.say($('endTitle').textContent + ' Acertaste ' + S.ok + ' de ' + S.N + '.', LANG);
      renderMenu();
    }

    $('againBtn').addEventListener('click', function (e) { e.preventDefault(); MA.SFX.click(); start(S.lvl); });
    $('menuBtn').addEventListener('click', function (e) { e.preventDefault(); MA.SFX.click(); $('end').style.display = 'none'; $('menu').style.display = 'block'; renderMenu(); });
    $('repeatBtn').addEventListener('click', function (e) { e.preventDefault(); MA.SFX.click(); speakQuestion(); });
    renderMenu();
    if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', renderMenu);

     return { levels: LEVELS, state: S, start: start, genQ: genQ };
  }

  window.QUIZ = QUIZ;
  window.QUIZ.choices = choices;
})();
