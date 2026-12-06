const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'jogos/matquiz/index.html'), 'utf8');
const source = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const elements = {};
function el() { return {style:{}, children:[], events:{}, classList:{add(){}}, addEventListener(k,f){this.events[k]=f}, appendChild(e){this.children.push(e)}, set innerHTML(v){this._html=v;this.children=[]}, get innerHTML(){return this._html||''}}; }
const document = {getElementById(id){return elements[id] ||= el()}, querySelectorAll(){return []}, createElement:el, body:el()};
const scheduled=[]; let saved=''; const context = {window:{}, document, localStorage:{getItem(){return null},setItem(k,v){saved=v}}, setTimeout(f,t){if(t===1400||t===2200) scheduled.push(f)}, console};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'js/common.js'), 'utf8'), context);
vm.runInContext(source.replace('renderMenu();\n})();', 'window.testAPI={G:G, W:W, tallySVG:tallySVG, nlineSVG:nlineSVG, dice:dice, start:start, nextQ:nextQ, choose:choose, S:S, genQ:genQ}; renderMenu();\n})();'), context);
const api = context.window.testAPI;
for (let n=0;n<=10;n++) assert.equal(api.W[n], ['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez'][n], `word ${n}`);
for (let n=0;n<=10;n++) assert.equal((api.tallySVG(n).match(/<line /g)||[]).length, n, `tally ${n}`);
for (let n=1;n<=6;n++) assert.equal((api.dice(n).match(/<circle /g)||[]).length, n, `dice ${n}`);
const canonical=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
for(let n=1;n<=6;n++) {
  const positions=[...api.dice(n).matchAll(/cx="([\d.]+)" cy="([\d.]+)"/g)].map(m=>Math.round((+m[2]-1)/2.5)*3+Math.round((+m[1]-1)/2.5));
  assert.deepEqual(positions,canonical[n]);
}
assert.match(html,/grid-template-columns:repeat\(5,22px\)/);
assert.match(html,/\.tf div\.empty\{background:transparent/);

for(let n=0;n<=10;n++) {
  const line=api.nlineSVG({missing:n});
  assert.equal((line.match(/<text /g)||[]).length,11, `number line missing ${n}`);
}

function texts(h) { return [...h.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(x=>x[1]); }
function numericOptions(q) { return q.opts.map(o=>({value:Number(o.html.replace(/<[^>]*>/g,'')), ok:o.ok})); }
function checkNum(q, expected) {
  const opts=numericOptions(q);
  assert.equal(q.ans,expected,JSON.stringify(q));
  assert.equal(opts.find(o=>o.ok).value,expected,JSON.stringify(q));
}
function frameCounts(html) {
  return [...html.matchAll(/<div class="tf [^"]*">([\s\S]*?)<\/div><\/div>/g)].map(m=>{
    const cs=[...m[1].matchAll(/<div class="([^"]*)"/g)].map(x=>x[1]);
    return cs;
  });
}
const coverage=Array.from({length:9},()=>new Set());
for(let lvl=1;lvl<=8;lvl++) for(let iter=0;iter<5000;iter++) {
  const q=api.G[lvl]();
  coverage[lvl].add(q.prompt);
  assert.ok(!JSON.stringify(q).includes('undefined'), `undefined level ${lvl}: ${JSON.stringify(q)}`);
  assert.equal(q.opts.filter(o=>o.ok).length,1, `one answer level ${lvl}: ${JSON.stringify(q)}`);
  assert.ok(q.opts.length>=3, `options level ${lvl}`);
  assert.equal(new Set(q.opts.map(o=>o.html)).size,q.opts.length, `duplicate options level ${lvl}`);
  if(lvl===1) {
    if(q.prompt.includes('têm um risco')) {
      checkNum(q,(q.visual.match(/class="crossed"/g)||[]).length);
      assert.ok(q.ans>0 && q.ans<(q.visual.match(/<span/g)||[]).length);
    } else if(q.prompt.includes('MAIOR')) {
      const numbers=[...q.visual.matchAll(/font-size:38px">(\d+)/g)].map(m=>+m[1]);
      checkNum(q,Math.max(...numbers));
    } else checkNum(q,(q.visual.match(/<span>/g)||[]).length);
  }
  if(lvl===2) {
    assert.ok(numericOptions(q).every(o=>o.value>=0 && o.value<=10));
    if(q.prompt.includes('moldura')) checkNum(q,(q.visual.match(/class="a"/g)||[]).length);
    else if(q.prompt.includes('reta')) {
      const labels=texts(q.visual); assert.equal(labels.length,11);
      checkNum(q,labels.indexOf('?')); assert.deepEqual(labels.map((x,i)=>x==='?'?i:+x),Array.from({length:11},(_,i)=>i));
    } else {
      const seq=q.visual.match(/<div class="eq">(.*?)<\/div>/)[1].split(' → ');
      const i=seq.indexOf('?'); seq[i]=String(q.ans);
      const nums=seq.map(Number), d=nums[1]-nums[0];
      assert.ok(d>0 && nums.every((n,i)=>n<=10 && (i===0||n-nums[i-1]===d))); checkNum(q,nums[i]);
    }
  }
  if(lvl===3) {
    if(q.prompt.includes('pintas')) {
      const dice=[...q.visual.matchAll(/<svg[\s\S]*?<\/svg>/g)].map(m=>(m[0].match(/<circle/g)||[]).length);
      const correct=dice[0]>dice[1]?'&gt;':dice[0]<dice[1]?'&lt;':'=';
      assert.ok(q.opts.find(o=>o.ok).html.includes('>'+correct+'</span>'),JSON.stringify(q));
    } else {
      const match=q.visual.match(/\? (&gt;|&lt;) (\d+)/), sign=match[1], n=+match[2];
      q.opts.forEach(o=>{const x=+o.html.replace(/<[^>]+>/g,''); assert.equal(o.ok,sign==='&gt;'?x>n:x<n,JSON.stringify(q));});
    }
  }
  if(lvl===4) {
    if(q.visual.includes('class="eq s"')) {
      const m=q.visual.match(/(\d+) ([+−]) (\d+) =/), a=+m[1], b=+m[3];
      const expected=m[2]==='+'?a+b:a-b; checkNum(q,expected);
      const labels=texts(q.visual).map(Number); assert.deepEqual(labels,Array.from({length:b+1},(_,i)=>Math.min(a,expected)+i));
    } else { const counts=frameCounts(q.visual); assert.equal(counts.length,2,JSON.stringify(q)); checkNum(q,counts[0].filter(c=>c==='a').length+counts[1].filter(c=>c==='b').length); }
  }
  if(lvl===5) {
    const seq=[...q.visual.matchAll(/font-size:34px">(.*?)<\/span>/g)].map(m=>m[1]); const i=seq.indexOf('?'); seq[i]=q.ans;
    const nums=seq.map(Number), d=nums[1]-nums[0]; assert.ok(d>0 && nums.every((n,i)=>n<=10 && (i===0||n-nums[i-1]===d)),JSON.stringify(q)); checkNum(q,nums[i]);
  }
  if(lvl===6) {
    const cols=[...q.visual.matchAll(/<div class="col">((?:<div class="dot"><\/div>)+)<\/div>/g)].map(m=>(m[1].match(/class="dot"/g)||[]).length);
    const labels=[...q.visual.matchAll(/<span>(.*?)<\/span>/g)].map(m=>m[1]);
    assert.equal(cols.length,labels.length);
    if(q.prompt.includes('Quantos')) {
      const toys={'🚗':'carrinhos','🪀':'piões','🎨':'lápis de cor','🧸':'ursos','⚽':'bolas','🎁':'prendas','🛝':'escorregas','🪁':'papagaios'};
      const idx=labels.findIndex(l=>q.prompt.includes(toys[l])); assert.ok(idx>=0); checkNum(q,cols[idx]);
    } else { const max=Math.max(...cols); assert.equal(cols.filter(x=>x===max).length,1); assert.equal(q.ans,labels[cols.indexOf(max)]); }
  }
  if(lvl===7) {
    if(q.visual.includes('<table')) {
      const rows=[...q.visual.matchAll(/<tr><td>(.*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)].map(m=>({color:m[1],n:(m[2].match(/<line /g)||[]).length}));
      if(q.prompt.includes('Quantos')) checkNum(q,rows.find(r=>q.prompt.includes(r.color)).n);
      else {const most=q.prompt.includes('MAIS'), extreme=most?Math.max(...rows.map(r=>r.n)):Math.min(...rows.map(r=>r.n)); assert.equal(rows.filter(r=>r.n===extreme).length,1); assert.equal(q.ans,rows.find(r=>r.n===extreme).color);}
    } else {
      const bricks=q.visual.match(/<div class="bricks">([\s\S]*?)<\/div>/)[1], color=q.prompt.match(/de (.*?) há/)[1];
      checkNum(q,[...bricks.matchAll(/<span>(.*?)<\/span>/g)].filter(m=>m[1]===color).length);
    }
  }
  if(lvl===8) {
    if(q.prompt.includes('Qual conta')) q.opts.forEach(o=>{const m=o.html.match(/(\d+) \+ (\d+)/); assert.equal(o.ok,+m[1]+ +m[2]===10)});
    else {const m=q.visual.match(/(\d+) \+/); const k=m?+m[1]:(q.visual.match(/class="a"/g)||[]).length; checkNum(q,10-k);}
  }
}
for(let lvl=1;lvl<=8;lvl++) console.log(`level ${lvl}: 5000 cases, ${coverage[lvl].size} distinct prompt texts`);
for(let i=0;i<1000;i++){api.S.lvl='mix';api.S.used={};const q=api.genQ();assert.equal(q.opts.filter(o=>o.ok).length,1);}
console.log('mixed: 1000 cases; helper regressions passed');


for (const lvl of [1,2,3,4,5,6,7,8,'mix']) {
  api.start(lvl); const count=lvl==='mix'?10:8;
  for(let i=0;i<count;i++) {
    assert.equal(elements.qNum.textContent,`${i+1}/${count}`);
    const idx=api.S.q.opts.findIndex(o=>o.ok);
    const buttons=elements.opts.children; assert.equal(buttons.length,api.S.q.opts.length);
    buttons[idx].events.click(); assert.ok(buttons.every(b=>b.disabled));
    assert.equal(scheduled.length,1); scheduled.shift()();
  }
  assert.equal(api.S.ok,count); assert.equal(elements.end.style.display,'block');
  assert.equal(elements.endText.textContent,`Acertaste ${count} de ${count} perguntas.`);
  assert.equal(JSON.parse(saved).games['matquiz_'+lvl].best,count);
}
console.log('gameplay: all 9 modes completed, scored, and saved');

api.start(1); {
  const correct=api.S.q.opts.findIndex(o=>o.ok), wrong=api.S.q.opts.findIndex(o=>!o.ok);
  elements.opts.children[wrong].events.click();
  assert.equal(api.S.ok,0); assert.equal(api.S.locked,true);
  elements.opts.children[correct].events.click(); assert.equal(api.S.ok,0);
  assert.equal(scheduled.length,1); scheduled.shift()();
  assert.equal(elements.qNum.textContent,'2/8');
}
console.log('gameplay: incorrect choice and answer lock verified');
