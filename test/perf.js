'use strict';
/*  lightweight perf / stall probe for the game loop.
 *   node test/perf.js                     endless, 600 sim-seconds
 *   IV_LEVEL=9 IV_SECONDS=300 node test/perf.js
 *   IV_TR=200,206 node test/perf.js       ENTER/EXIT trace inside a sim-time window
 * Writes test/perf.log synchronously so a stuck loop is still visible.
 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const HTML=path.join(__dirname,'..','index.html');
const LOGF=path.join(__dirname,'perf.log');
const html=fs.readFileSync(HTML,'utf8');
const src=[...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('use strict'));
function mkClassList(){ const s=new Set(); return {add(...a){a.forEach(x=>s.add(x));},remove(...a){a.forEach(x=>s.delete(x));},
 toggle(x,f){ if(f===undefined){ s.has(x)?s.delete(x):s.add(x); } else if(f) s.add(x); else s.delete(x); return s.has(x); },contains(x){return s.has(x);}}; }
function mkEl(id){ const e={id,tagName:'DIV',style:{},dataset:{},children:[],innerHTML:'',textContent:'',title:'',offsetLeft:0,offsetTop:0,offsetWidth:100,offsetHeight:40,
 classList:mkClassList(),setAttribute(){},getAttribute(){return null;},removeAttribute(){},addEventListener(){},removeEventListener(){},
 appendChild(c){e.children.push(c);return c;},removeChild(c){const i=e.children.indexOf(c);if(i>=0)e.children.splice(i,1);return c||null;},remove(){},
 get firstChild(){ return e.children[0]||null; }, get lastChild(){ return e.children[e.children.length-1]||null; },
 querySelector(){return null;},querySelectorAll(){return [];},closest(){return null;},getBoundingClientRect(){return {top:0,left:0,width:100,height:40,right:100,bottom:40};},focus(){},click(){}};
 return e; }
function mkCtx(){ const grad={addColorStop(){}}; return {globalAlpha:1,fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',imageSmoothingEnabled:true,
 save(){},restore(){},setTransform(){},translate(){},rotate(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},arc(){},ellipse(){},rect(){},
 fill(){},stroke(){},fillRect(){},strokeRect(){},clearRect(){},fillText(){},measureText(){return {width:8};},setLineDash(){},
 createLinearGradient(){return grad;},createRadialGradient(){return grad;},createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(Math.max(4,w*h*4))};},
 getImageData(x,y,w,h){return {width:w,height:h,data:new Uint8ClampedArray(Math.max(4,w*h*4))};},putImageData(){},drawImage(){}}; }
function mkCanvas(){ const e=mkEl('canvas'); e.width=1280; e.height=720; e.getContext=()=>mkCtx(); return e; }
const els={},documentStub={hidden:false,documentElement:{lang:'ja'},body:mkEl('body'),fonts:null,
 getElementById(id){ if(!els[id]) els[id]=(id==='cv'||id==='titleCv')?mkCanvas():mkEl(id); return els[id]; },
 createElement(t){ return String(t).toLowerCase()==='canvas'?mkCanvas():mkEl(t); },querySelectorAll(){return [];},querySelector(){return null;},addEventListener(){}};
const store=new Map(),win={innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){},removeEventListener(){},matchMedia(){return {matches:false};}};
win.window=win; win.self=win; win.document=documentStub;
const sb={window:win,document:documentStub,navigator:{language:'ja-JP'},performance:{now:()=>Date.now()},
 localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 requestAnimationFrame(){return 0;},setTimeout(){return 0;},clearTimeout(){},setInterval(){return 0;},confirm(){return true;},alert(){},console,
 Math,JSON,Date,Object,Array,String,Number,Boolean,Error,Map,Set,Uint8Array,Uint8ClampedArray,Float32Array,isNaN,parseInt,parseFloat};
sb.globalThis=sb; vm.createContext(sb); vm.runInContext(src,sb,{filename:'index.html'});
const T=sb.window.__test;

fs.writeFileSync(LOGF,'perf start\n');
const LOG=s=>fs.appendFileSync(LOGF,s+'\n');
const LEVEL=parseInt(process.env.IV_LEVEL||'0',10);
const SECONDS=parseInt(process.env.IV_SECONDS||'600',10);
const TR=(process.env.IV_TR||'').split(',').map(Number);
const TR_ON=TR.length===2&&TR[0]>0,TR_A=TR[0],TR_B=TR[1];
T.save().diff=process.env.IV_DIFF||'easy';
const g=new T.Game(LEVEL);
g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
if(g.lv.p0){ const px=g.lv.p0[0],py=g.lv.p0[1];
 for(let i=-1;i<=1;i++) g.addBuilding(0,'tower',px+i*76,py-66);
 for(let i=0;i<5;i++) g.spawnUnit(0,'spear',px-40+i*20,py-30);
}
const P=T.Game.prototype,st={},snap=()=>Object.keys(st).map(k=>k+':'+st[k].n+'/'+st[k].ms.toFixed(0)).join(' ');
let trace=false,traceLines=0,depth=0;
const stepCnt={},stepMaxDepth={max:0},stepLast={name:''};
const bump=n=>{ stepCnt[n]=(stepCnt[n]||0)+1; stepLast.name=n; if(depth>stepMaxDepth.max) stepMaxDepth.max=depth; };
const dumpStep=()=>Object.keys(stepCnt).map(k=>k+':'+stepCnt[k]).join(' ')+' depth:'+stepMaxDepth.max+' last:'+stepLast.name;
const TR_SET=new Set(['findPath','navigationGrid','moveTo','moveAlong','updateBuilding','tryTrainDone','aiThink','spawnEndlessWave','spawnUnit','launchWave','gatherWork','militaryWork','buildWork','repairWork','separation','combat','decayFog','stampVision','finishResearch','placeEnemy','addBuilding','checkEnd','finish']);
const wrap=name=>{ const orig=P[name]; if(!orig) return; st[name]={n:0,ms:0};
 P[name]=function(){ const s=st[name]; s.n++; bump(name);
  if(trace&&traceLines<600000&&TR_SET.has(name)){ traceLines++; depth++; fs.appendFileSync(LOGF,'  '.repeat(Math.min(depth,20))+name+' t='+g.time.toFixed(3)+' u='+(g.units?g.units.length:'?')+'\n'); }
  const t=process.hrtime.bigint();
  try{ return orig.apply(this,arguments); }
  finally{ s.ms+=Number(process.hrtime.bigint()-t)/1e6; if(trace&&TR_SET.has(name)) depth--; }
 }; };
['step','findPath','navigationGrid','moveTo','moveAlong','separation','findEnemyNear','combat','hit','stampVision','decayFog',
 'updateBuilding','aiThink','spawnUnit','gatherWork','militaryWork','autoGather','tryTrainDone','invalidateNavigation','addBuilding',
 'placeEnemy','placePlayer','spawnEndlessWave','launchWave','finishResearch','checkEnd','finish','atkPoint','hostile','visibleAt','buildWork','repairWork','setStance'].forEach(wrap);
LOG('level='+LEVEL+' seconds='+SECONDS+' trace='+(TR_ON?TR_A+'..'+TR_B:'off'));
const dt=1/30,N=Math.round(SECONDS/dt);
const t0=Date.now();
for(let i=0;i<N;i++){
 if(g.over) break;
 trace=TR_ON&&g.time>=TR_A&&g.time<=TR_B;
 Object.keys(stepCnt).forEach(k=>delete stepCnt[k]); stepMaxDepth.max=0;
 const before=snap(),s0=process.hrtime.bigint();
 g.step(dt);
 const ms=Number(process.hrtime.bigint()-s0)/1e6;
 if(ms>30){
  LOG('SLOW i='+i+' t='+g.time.toFixed(1)+'s units='+g.units.length+' ms='+ms.toFixed(0));
  LOG('   calls '+dumpStep());
  LOG('   before '+before); LOG('   after  '+snap());
 }
 if(i%1500===1499) LOG('i='+(i+1)+' t='+Math.round(g.time)+'s units='+g.units.length+' wave='+(g.waveN||0)+' totalMs='+(Date.now()-t0));
}
LOG('done over='+g.over+' t='+g.time.toFixed(1)+' total='+(Date.now()-t0)+'ms');
LOG('counters '+snap());
