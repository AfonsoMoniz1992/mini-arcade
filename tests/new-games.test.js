const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

class Elem {
  constructor() { this.children = []; this.style = {}; this.dataset = {}; this.events = {}; this.className = ''; this.textContent = ''; this._html = ''; this.disabled = false; this.classList = { add() {}, remove() {}, toggle() {} }; }
  set innerHTML(v) { this._html = v; this.children = []; }
  get innerHTML() { return this._html; }
  appendChild(c) { this.children.push(c); return c; }
  addEventListener(k, f) { this.events[k] = f; }
  setAttribute() {} getAttribute() { return null; }
}

function loadPage(file, { voices = [] } = {}) {
  const html = read(file);
  const ids = {};
  const document = {
    getElementById: (id) => (ids[id] ??= new Elem()),
    querySelectorAll: () => [],
    createElement: () => new Elem(),
    body: new Elem(),
  };
  const spoken = [];
  class Utterance { constructor(t) { this.text = t; } }
  const handlers = [];
  const synth = {
    voices: [...voices],
    cancel() {},
    speak(u) { spoken.push(u); },
    getVoices() { return synth.voices; },
    addEventListener(t, f) { if (t === 'voiceschanged') handlers.push(f); },
    removeEventListener(t, f) { const i = handlers.indexOf(f); if (i >= 0) handlers.splice(i, 1); },
    fireVoicesChanged() { [...handlers].forEach((f) => f()); },
  };
  const context = { document, localStorage: { getItem: () => null, setItem() {} }, setTimeout() {}, SpeechSynthesisUtterance: Utterance, speechSynthesis: synth, console };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(read('js/common.js'), context);
  vm.runInContext(read('js/quiz.js'), context);
  const scripts = [...html.matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  vm.runInContext(scripts[0].replace('QUIZ({', 'window.__quiz = QUIZ({'), context, { filename: file });
  return { html, ids, context, spoken, synth, quiz: context.__quiz };
}

let fails = 0;
function test(name, fn) { try { fn(); console.log('PASS', name); } catch (e) { fails++; console.error('FAIL', name, e.message); } }

const pages = ['jogos/estudo-do-meio/index.html', 'jogos/portugues/index.html', 'jogos/ingles/index.html', 'jogos/numeros/index.html'];

for (const file of pages) {
  test(`${file}: every generator gives valid multiple-choice questions`, () => {
    const { quiz } = loadPage(file);
    assert.ok(quiz.levels.length >= 5, 'at least 5 levels');
    for (const L of quiz.levels) {
      for (let i = 0; i < 300; i++) {
        const q = L.gen();
        const where = `${L.id} #${i}: ${q.prompt}`;
        assert.ok(q.opts.length >= 2 && q.opts.length <= 4, `option count ${where}`);
        assert.equal(q.opts.filter((o) => o.ok).length, 1, `exactly one correct ${where}`);
        assert.equal(new Set(q.opts.map((o) => o.html)).size, q.opts.length, `no duplicate options ${where}`);
        assert.ok(q.speak && q.ansSay && q.ansText, `speech and feedback text ${where}`);
      }
    }
  });

  test(`${file}: every element id used by the quiz engine exists in the page`, () => {
    const { html } = loadPage(file);
    const engine = read('js/quiz.js');
    const used = new Set([...engine.matchAll(/\$\('(\w+)'\)/g)].map((m) => m[1]));
    for (const id of used) assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  });
}

test('voice: picks an installed pt-PT voice rather than pt-BR', () => {
  const voices = [{ lang: 'pt-BR', name: 'Luciana' }, { lang: 'pt-PT', name: 'Joana' }, { lang: 'en-GB', name: 'Daniel' }];
  const { context, spoken } = loadPage(pages[0], { voices });
  context.MA.say('Está sol.');
  assert.equal(spoken.at(-1).lang, 'pt-PT');
  assert.equal(spoken.at(-1).voice.name, 'Joana');
});

test('voice: English answers use an en-GB voice', () => {
  const voices = [{ lang: 'pt-PT', name: 'Joana' }, { lang: 'en-GB', name: 'Daniel' }];
  const { context, spoken } = loadPage(pages[2], { voices });
  context.MA.say('cat', 'en-GB');
  assert.equal(spoken.at(-1).voice.name, 'Daniel');
});

test('voice: never speaks Portuguese with a pt-BR voice when pt-PT is missing', () => {
  const { context, spoken, synth } = loadPage(pages[0], { voices: [{ lang: 'pt-BR', name: 'Luciana' }] });
  context.MA.say('Olá');
  assert.equal(spoken.length, 0);
  assert.equal(context.MA.hasVoice('pt-PT'), false);
  assert.ok(synth.voices.length > 0);
});

test('voice: waits for voices that load late, then speaks with pt-PT', () => {
  const { context, spoken, synth } = loadPage(pages[0], { voices: [] });
  context.MA.say('Está sol.');
  assert.equal(spoken.length, 0);
  synth.voices = [{ lang: 'pt-BR', name: 'Luciana' }, { lang: 'pt-PT', name: 'Joana' }];
  synth.fireVoicesChanged();
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].voice.name, 'Joana');
});

if (fails) process.exit(1);
