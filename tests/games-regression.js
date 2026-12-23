const fs = require('fs'), vm = require('vm'), assert = require('assert');
function game(name, expose) {
  const html = fs.readFileSync(`jogos/${name}/index.html`, 'utf8');
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1].replace('})();', `window.test={${expose}};})();`);
  class Element {
    constructor(){this.textContent='';this.children=[];this.dataset={};this.events={};this.style={};this.width= name==='snake'?360:420;this.height=this.width;this.className='';this._classes=new Set();this.classList={add:(...a)=>a.forEach(x=>this._classes.add(x)),remove:(...a)=>a.forEach(x=>this._classes.delete(x)),contains:x=>this._classes.has(x),toggle:(x,v)=>v?this._classes.add(x):this._classes.delete(x)};}
    setAttribute(k,v){this[k]=v} appendChild(x){this.children.push(x);return x} addEventListener(k,f){(this.events[k]??=[]).push(f)} click(){for(const f of this.events.click||[])f.call(this,{preventDefault(){}})}
    set innerHTML(v){this.children=[]} getContext(){return new Proxy({}, {get:(t,k)=>t[k]||(()=>{}),set:(t,k,v)=>(t[k]=v,true)})} getBoundingClientRect(){return {left:0,top:0,width:210,height:210}}
  }
  let els={}, stage=new Element(), intervals=[], timeouts=[];const document={getElementById:id=>els[id]??=new Element(),querySelector:()=>stage,createElement:()=>new Element(),addEventListener(){}};
  const MA={$:document.getElementById,gsave:()=>({best:0}),shuffle:a=>a.slice().reverse(),SFX:new Proxy({}, {get:()=>()=>{}}),tone(){},record(){},confetti(){},makeDpad:()=>new Element()};
  const ctx={window:{MA},document,Math,setInterval:(f,t)=>(intervals.push(t),1),clearInterval(){},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:(f)=>(timeouts.push(f),timeouts.length),clearTimeout:(id)=>{timeouts[id-1]=null}};vm.runInNewContext(script,ctx,{filename:name});return {t:ctx.window.test,els,intervals,timeouts};
}
let fails=0;function test(name,fn){try{fn();console.log('PASS',name)}catch(e){fails++;console.error('FAIL',name,e.message)}}
test('snake wraps across all four walls',()=>{let {t}=game('snake','step, set:(s,d,f)=>{snake=s;dir=d;nextDir=d;food=f;alive=true}, get:()=>({snake,alive})');for(const [x,y,dx,dy,ex,ey] of [[17,5,1,0,0,5],[0,5,-1,0,17,5],[5,0,0,-1,5,17],[5,17,0,1,5,0]]){t.set([{x,y}],{x:dx,y:dy},{x:9,y:9});t.step();assert.equal(t.get().alive,true);assert.equal(t.get().snake[0].x,ex);assert.equal(t.get().snake[0].y,ey)}});
test('mines use shuffled selection and protect first neighbourhood',()=>{let {t}=game('minas','placeMines,get:()=>cells');t.placeMines(0);let c=t.get(), mines=c.map((v,i)=>v.mine?i:-1).filter(i=>i>=0);assert.equal(mines.length,10);assert.deepEqual(Array.from(mines),[90,91,92,93,94,95,96,97,98,99]);assert([0,1,10,11].every(i=>!c[i].mine))});
test('tic tac toe waits for CPU and cancels old turn on restart',()=>{let {t,els,timeouts}=game('velha','play,build,get:()=>board');let b=els.board.children;t.play(0,b[0]);t.play(1,b[1]);assert.equal(t.get()[1],'');t.build();for(const f of timeouts)if(f)f();assert(t.get().every(x=>x===''))});
test('tic tac toe CPU wins and blocks without changing the board',()=>{let {t}=game('velha','bestMove');let win=['x','x','','o','o','','','',''],block=['x','x','','','o','','','',''];assert.equal(t.bestMove(win),5);assert.equal(t.bestMove(block),2);assert.deepEqual(win,['x','x','','o','o','','','','']);assert.deepEqual(block,['x','x','','','o','','','',''])});
test('enemy projectile can only remove one life',()=>{let {t,els}=game('invaders','loop,set:()=>{running=true;ebullets=[{x:ship.x+2,y:ship.y-8}];invaders=[{x:10,y:10,w:30,h:22,alive:true,row:0}];},lives:()=>lives');t.set();t.loop();t.loop();assert.equal(t.lives(),2)});
test('snake can move into the departing tail',()=>{let {t}=game('snake','step,set:()=>{snake=[{x:1,y:1},{x:1,y:2},{x:0,y:2},{x:0,y:1}];dir={x:-1,y:0};nextDir=dir;food={x:9,y:9};alive=true},alive:()=>alive');t.set();t.step();assert(t.alive())});
test('scaled breakout touch reaches the far edge',()=>{let {t}=game('breakout','pointerMove,paddle:()=>paddle');t.pointerMove({clientX:210});assert.equal(t.paddle().x,420-t.paddle().w)});
test('scaled pong touch reaches the bottom',()=>{let {t}=game('pong','touch,paddle:()=>p1');t.touch({clientY:210});assert.equal(t.paddle().y,420-t.paddle().h)});
test('memory restart cancels pending mismatch',()=>{let {t,els,timeouts}=game('memoria','flip,build,locked:()=>lock');let cards=els.grid.children;let a=cards[0], b=cards.find(x=>x.dataset.e!==a.dataset.e);t.flip(a);t.flip(b);assert(t.locked());t.build();assert(!t.locked());assert(timeouts.every(x=>!x))});
test('mine flag mode toggles a square without starting timer',()=>{let {els,intervals}=game('minas','open');els.flagBtn.click();els.board.children[0].click();assert.equal(els.board.children[0].textContent,'🚩');assert.equal(els.minesLeft.textContent,9);assert.equal(intervals.length,0);els.flagBtn.click();els.board.children[1].click();assert.equal(intervals[0],1000)});
test('snake starts at child-friendly pace',()=>{let {t,intervals}=game('snake','start');t.start();assert(intervals[0]>=220)});
if(fails)process.exit(1);
