const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.join(__dirname, '..');

function load() {
  const html = fs.readFileSync(path.join(root, 'jogos/flappy/index.html'), 'utf8');
  const source = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1].replace('})();', `
    window.test={
      start:start, action:action, update:update, addPipe:addPipe,
      get:()=>({state:state,bird:bird,pipes:pipes,score:score,best:best,spawnTimer:spawnTimer,GROUND:GROUND,GAP:GAP,PIPE_W:PIPE_W,FLAP:FLAP,GRAVITY:GRAVITY}),
      set:(o)=>{
        if(o.state) state=o.state;
        if(o.bird) Object.assign(bird,o.bird);
        if(o.pipes) pipes=o.pipes;
        if(o.score!=null) score=o.score;
        if(o.best!=null) best=o.best;
        if(o.spawnTimer!=null) spawnTimer=o.spawnTimer;
      }
    };
  })();`);
  const elements = {}, frames = [], storage = {};
  let cancellations = 0;
  class Element {
    constructor() { this.textContent=''; this.style={}; this.children=[]; this.events={}; this.width=420; this.height=600; this.className=''; }
    addEventListener(k,f) { (this.events[k]??=[]).push(f); }
    getContext() { return new Proxy({}, {get:(t,k)=>t[k]||(()=>{}),set:(t,k,v)=>(t[k]=v,true)}); }
  }
  const document = {
    getElementById(id) { return elements[id] ||= new Element(); },
    addEventListener() {},
  };
  const context = {
    window: {}, document, console,
    localStorage: {getItem(k){return storage[k]||null},setItem(k,v){storage[k]=v}},
    requestAnimationFrame(f) { frames.push(f); return frames.length; },
    cancelAnimationFrame(id) { if(id!=null) cancellations++; },
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/common.js'), 'utf8'), context);
  vm.runInContext(source, context, {filename:'jogos/flappy/index.html'});
  return {api:context.window.test,elements,frames,storage,cancellations:()=>cancellations};
}

let fails=0;
function test(name,fn) { try { fn(); console.log('PASS',name); } catch(e) { fails++; console.error('FAIL',name,e.message); } }

test('flappy starts, flaps and applies gravity',()=>{
  const {api,frames}=load();
  assert.equal(api.get().state,'ready');
  api.start();
  assert.equal(api.get().state,'playing');
  assert.equal(api.get().bird.vy,api.get().FLAP);
  assert.equal(frames.length,1);
  const vy=api.get().bird.vy;
  api.update(1);
  assert.ok(api.get().bird.vy>vy);
});

test('flappy scores once for each passed pipe',()=>{
  const {api,elements}=load();
  api.start();
  api.set({pipes:[{x:20,gapY:api.get().bird.y,scored:false}],spawnTimer:999,score:0});
  api.update(0); api.update(0);
  assert.equal(api.get().score,1);
  assert.equal(elements.score.textContent,1);
});

test('flappy ground collision ends the game and saves the best score',()=>{
  const {api,storage}=load();
  api.start();
  api.set({score:7,best:0,bird:{y:api.get().GROUND},pipes:[],spawnTimer:999});
  api.update(0);
  assert.equal(api.get().state,'over');
  assert.equal(api.get().best,7);
  assert.equal(JSON.parse(storage.mini_arcade_v1).games.flappy.best,7);
});

test('flappy pipe collision ends the game',()=>{
  const {api}=load();
  api.start();
  api.set({pipes:[{x:86,gapY:200,scored:false}],bird:{y:400},spawnTimer:999});
  api.update(0);
  assert.equal(api.get().state,'over');
});

test('flappy clamps the bird at the top',()=>{
  const {api}=load();
  api.start();
  api.set({pipes:[],bird:{y:0,vy:-2},spawnTimer:999});
  api.update(0);
  assert.equal(api.get().state,'playing');
  assert.equal(api.get().bird.y,api.get().bird.r);
  assert.equal(api.get().bird.vy,0);
});

test('flappy generated pipes stay inside the playable area',()=>{
  const {api}=load();
  for(let i=0;i<50;i++) api.addPipe();
  for(const p of api.get().pipes) {
    assert.ok(p.gapY-api.get().GAP/2>=0);
    assert.ok(p.gapY+api.get().GAP/2<=api.get().GROUND);
  }
});

test('flappy restart cancels the previous animation',()=>{
  const {api,frames,cancellations}=load();
  api.start(); api.start();
  assert.equal(cancellations(),1);
  assert.equal(frames.length,2);
  assert.equal(api.get().state,'playing');
});

if(fails) process.exit(1);
