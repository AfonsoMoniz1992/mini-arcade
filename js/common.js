/* ===== Mini-Arcade common: som procedural, save, estrelas, confetti, voz ===== */
(function () {
  'use strict';
  var SKEY = 'mini_arcade_v1';
  var save = { games: {}, snd: true, voz: true };
  try {
    var raw = localStorage.getItem(SKEY);
    if (raw) { var o = JSON.parse(raw); if (o && o.games) save = o; }
  } catch (e) {}
  function persist() { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) {} }

  /* ---------- som (WebAudio) ---------- */
  var AC = null;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freq, dur, type, vol, when) {
    if (!save.snd) return;
    var c = ac(); if (!c) return;
    var t = c.currentTime + (when || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    click: function () { tone(660, 0.07, 'square', 0.08); },
    ok: function () { tone(523, 0.09, 'square', 0.1); tone(784, 0.12, 'square', 0.1, 0.08); },
    no: function () { tone(220, 0.18, 'sawtooth', 0.09); tone(160, 0.2, 'sawtooth', 0.08, 0.1); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.16, 'square', 0.1, i * 0.12); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.16, 'sawtooth', 0.08, i * 0.12); }); },
    point: function () { tone(880, 0.06, 'triangle', 0.1); },
    move: function () { tone(440, 0.04, 'triangle', 0.05); }
  };

  /* ---------- voz ---------- */
  function normLang(l) { return (l || '').toLowerCase().replace('_', '-'); }
  /* Procura uma voz instalada para a língua pedida. Português só aceita a variante exata
     (pt-PT): nunca usa pt-BR como substituto. Outras línguas aceitam qualquer variante da mesma. */
  function findVoice(lang) {
    var want = normLang(lang), prefix = want.split('-')[0], loose = null;
    var voices = speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      var l = normLang(voices[i].lang);
      if (l === want) return voices[i];
      if (!loose && prefix !== 'pt' && l.split('-')[0] === prefix) loose = voices[i];
    }
    return loose;
  }
  /* true/false se as vozes já foram carregadas; null se ainda não se sabe. */
  function hasVoice(lang) {
    if (!('speechSynthesis' in window)) return null;
    if (!(speechSynthesis.getVoices() || []).length) return null;
    return !!findVoice(lang);
  }
  function say(text, lang) {
    if (!save.voz || !('speechSynthesis' in window)) return;
    lang = lang || 'pt-PT';
    try {
      if (!(speechSynthesis.getVoices() || []).length) {
        /* As vozes carregam de forma assíncrona: fala quando estiverem disponíveis. */
        var onReady = function () { speechSynthesis.removeEventListener('voiceschanged', onReady); say(text, lang); };
        speechSynthesis.addEventListener('voiceschanged', onReady);
        return;
      }
      var v = findVoice(lang);
      if (!v) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = 0.95; u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- progresso por jogo ---------- */
  function gsave(id) { return save.games[id] || (save.games[id] = { best: 0, stars: 0 }); }
  function starsFor(correct, total) {
    var r = total ? correct / total : 0;
    return r >= 0.95 ? 3 : (r >= 0.7 ? 2 : (r >= 0.45 ? 1 : 0));
  }
  function starsHTML(n) {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < n ? '⭐' : '<i>⭐</i>';
    return h;
  }
  function record(id, score, stars) {
    var g = gsave(id);
    if (score > g.best) g.best = score;
    if (stars > g.stars) g.stars = stars;
    persist();
    return g;
  }

  /* ---------- confetti ---------- */
  function confetti(n) {
    n = n || 80;
    var colors = ['#00f0ff', '#ff2d95', '#ffe600', '#39ff88', '#a06bff', '#ff9f1c'];
    for (var i = 0; i < n; i++) {
      var el = document.createElement('div');
      el.className = 'confetti';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.background = colors[i % colors.length];
      el.style.animationDuration = (1.6 + Math.random() * 1.8) + 's';
      el.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      document.body.appendChild(el);
      (function (e) { setTimeout(function () { e.remove(); }, 3800); })(el);
    }
  }

  /* ---------- util ---------- */
  function R(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- dpad tátil partilhado ---------- */
  function makeDpad(onDir) {
    var d = el('div', 'dpad');
    [['u', '⬆️'], ['l', '⬅️'], ['c', '⏺️'], ['r', '➡️'], ['d', '⬇️']].forEach(function (p) {
      var b = el('button', p[0], p[1]);
      b.addEventListener('touchstart', function (e) { e.preventDefault(); onDir(p[0]); }, { passive: false });
      b.addEventListener('mousedown', function (e) { e.preventDefault(); onDir(p[0]); });
      d.appendChild(b);
    });
    return d;
  }

  window.MA = {
    save: save, persist: persist, SFX: SFX, say: say,
    gsave: gsave, starsFor: starsFor, starsHTML: starsHTML, record: record,
    confetti: confetti, R: R, pick: pick, shuffle: shuffle, $: $, el: el,
    makeDpad: makeDpad, tone: tone, hasVoice: hasVoice
  };
})();
