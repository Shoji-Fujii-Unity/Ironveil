'use strict';
/* IRONVEIL ヘッドレススモークテスト
 *   node test/smoke.js            … 全ステージ + ∞無限防衛を AI 対戦シミュ
 *   node test/smoke.js --fast     … 短時間版
 * index.html のインラインスクリプトを最小 DOM スタブ上で実行し、
 * 全ステージの動作・戦争の霧・研究・投石機・無限防衛・4言語の整合を確認する。
 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const FAST=process.argv.indexOf('--fast')>=0;
const HTML=path.join(__dirname,'..','index.html');
const html=fs.readFileSync(HTML,'utf8');
const blocks=[...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const src=blocks.find(s=>s.indexOf('use strict')>=0);
if(!src) throw new Error('index.html にインラインスクリプトが見つかりません');

/* ---------------- 最小 DOM / BOM スタブ ---------------- */
function mkClassList(){
 const set=new Set();
 return {add(...a){a.forEach(x=>set.add(x));},remove(...a){a.forEach(x=>set.delete(x));},
  toggle(x,f){ if(f===undefined){ if(set.has(x)) set.delete(x); else set.add(x); } else if(f) set.add(x); else set.delete(x); return set.has(x); },
  contains(x){ return set.has(x); }};
}
const EL_REGISTRY=[],EL_HTML=new WeakMap(),SCREEN_IDS=['scrTitle','scrStages','scrHelp','scrPause','scrResult','resmask'];
function mkEl(id){
 const el={id,tagName:'DIV',style:{},dataset:{},children:[],textContent:'',title:'',
  get innerHTML(){ return EL_HTML.get(el)||''; },
  set innerHTML(v){ EL_HTML.set(el,String(v)); if(EL_HTML.get(el)==='') el.children.length=0; },
  offsetLeft:0,offsetTop:0,offsetWidth:200,offsetHeight:120,
  classList:mkClassList(),
  setAttribute(){},getAttribute(){return null;},removeAttribute(){},
  addEventListener(){},removeEventListener(){},
  appendChild(c){el.children.push(c);return c;},removeChild(c){const i=el.children.indexOf(c);if(i>=0)el.children.splice(i,1);return c||null;},
 get firstChild(){ return el.children[0]||null; }, get lastChild(){ return el.children[el.children.length-1]||null; },
  insertBefore(c){el.children.unshift(c);return c;},remove(){},
  querySelector(){return null;},querySelectorAll(){return [];},closest(){return null;},
  getBoundingClientRect(){return {top:0,left:0,right:120,bottom:44,width:120,height:44};},
  focus(){},click(){}};
 EL_REGISTRY.push(el);
 if(SCREEN_IDS.indexOf(id)>=0) el.classList.add('screen');
 return el;
}
function mkCtx2d(){
 const grad={addColorStop(){}};
 return {canvas:null,globalAlpha:1,fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',lineCap:'',lineJoin:'',
  imageSmoothingEnabled:true,imageSmoothingQuality:'',shadowBlur:0,shadowColor:'',
  setTransform(){},resetTransform(){},transform(){},save(){},restore(){},translate(){},rotate(){},scale(){},
  beginPath(){},closePath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},bezierCurveTo(){},arc(){},arcTo(){},ellipse(){},rect(){},
  fill(){},stroke(){},clip(){},fillRect(){},strokeRect(){},clearRect(){},
  fillText(){},strokeText(){},measureText(){return {width:10};},
  setLineDash(){},getLineDash(){return [];},
  createLinearGradient(){return grad;},createRadialGradient(){return grad;},createPattern(){return {};},
  createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(Math.max(1,w*h*4))};},
  getImageData(x,y,w,h){return {width:w,height:h,data:new Uint8ClampedArray(Math.max(1,w*h*4))};},
  putImageData(){},drawImage(){}};
}
function mkCanvas(id){ const el=mkEl(id||'canvas'); el.width=1280; el.height=720; el.getContext=()=>mkCtx2d(); return el; }
const els={};
const documentStub={
 hidden:false,documentElement:{lang:'ja'},body:mkEl('body'),fonts:null,
 getElementById(id){ if(!els[id]) els[id]=(id==='cv'||id==='titleCv')?mkCanvas(id):mkEl(id); return els[id]; },
 createElement(tag){ return String(tag).toLowerCase()==='canvas'?mkCanvas():mkEl(tag); },
 querySelectorAll(sel){ const s=String(sel||'').trim();
   if(/^\.[\w-]+$/.test(s)) return EL_REGISTRY.filter(n=>n.classList.contains(s.slice(1)));
   if(/^#[\w-]+$/.test(s)) return EL_REGISTRY.filter(n=>n.id===s.slice(1));
   if(/^[\w-]+$/.test(s)) return EL_REGISTRY.filter(n=>n.tagName===s.toUpperCase());
   return []; },
 querySelector(sel){ const l=documentStub.querySelectorAll(sel); return l.length?l[0]:null; },
 addEventListener(){},removeEventListener(){}
};
const store=new Map();
const win={innerWidth:1280,innerHeight:720,devicePixelRatio:1,AudioContext:undefined,webkitAudioContext:undefined,
 addEventListener(){},removeEventListener(){},matchMedia(){return {matches:false,addEventListener(){}};},
 requestAnimationFrame(){return 0;},cancelAnimationFrame(){},getComputedStyle(){return {getPropertyValue(){return '';}};}};
win.window=win; win.self=win; win.document=documentStub;
const sandbox={window:win,document:documentStub,navigator:{language:'ja-JP',userAgent:'IRONVEIL-smoke'},
 performance:{now:()=>Number(process.hrtime.bigint()/1000n)/1000},
 localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 requestAnimationFrame(){return 0;},cancelAnimationFrame(){},setTimeout(){return 0;},clearTimeout(){},setInterval(){return 0;},clearInterval(){},
 confirm(){return true;},alert(){},console,Math,JSON,Date,Object,Array,String,Number,Boolean,Error,Map,Set,Uint8Array,Uint8ClampedArray,Int32Array,Float32Array,Infinity,NaN,undefined,isNaN,parseInt,parseFloat};
sandbox.globalThis=sandbox;
vm.createContext(sandbox);
vm.runInContext(src,sandbox,{filename:'index.html:script'});
const T=sandbox.window.__test;
if(!T||!T.Game) throw new Error('window.__test が取得できません');

/* ---------------- チェックヘルパ ---------------- */
let fails=0,warns=0;
const ok=(cond,msg)=>{ if(cond){ console.log('  ✓ '+msg); return true; } fails++; console.log('  ✗ '+msg); return false; };
if(process.env.IV_SYNC_LOG){ const _l=console.log; console.log=(...a)=>{ _l(...a); try{ fs.writeSync(2,String(a.join(' '))+'\n'); }catch(e){} }; }
const ONLY=(process.env.IV_ONLY||'').split(',').filter(Boolean);
const SEC=n=>ONLY.length===0||ONLY.indexOf(String(n))>=0;
const warn=(cond,msg)=>{ if(!cond){ warns++; console.log('  ! '+msg); } return cond; };
const sim=(g,seconds,renderAt)=>{
 const dt=1/30,n=Math.round(seconds/dt);
 const t0=Date.now();
 let i=0;
 for(i=0;i<n;i++){
  if(g.over) break;
  g.step(dt);
  if(renderAt&&i===Math.round(n*renderAt)) g.render();
 }
 g.simMs=Date.now()-t0; g.simSteps=i;
 return g;
};
const exploredPct=g=>{ let s=0; for(let i=0;i<g.seen.length;i++) if(g.seen[i]) s++; return 100*s/g.seen.length; };
const visiblePct=g=>{ let s=0; for(let i=0;i<g.vis.length;i++) if(g.vis[i]>0.1) s++; return 100*s/g.vis.length; };

console.log('IRONVEIL smoke test — '+(FAST?'--fast':'full'));
if(process.env.IV_BENCH){
 const mk=id=>{ const g=new T.Game(id); g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d'); return g; };
 let calls=0;
 const P=T.Game.prototype,origFind=P.findPath,origStep=P.step;
 P.findPath=function(){ calls++; return origFind.apply(this,arguments); };
 for(const id of [1,9,14]){
  const g=mk(id); calls=0;
  let t=Date.now(); for(let i=0;i<1500;i++) g.step(1/30); const all=Date.now()-t;
  const nU=g.units.length;
  T.save().fog=false; const g2=mk(id);
  t=Date.now(); for(let i=0;i<1500;i++) g2.step(1/30); const nofog=Date.now()-t;
  T.save().fog=true;
  const g3=mk(id); g3.units.length=0;
  t=Date.now(); for(let i=0;i<1500;i++) g3.step(1/30); const noUnits=Date.now()-t;
  console.log('ST'+id+' 1500 steps: full='+all+'ms noFog='+nofog+'ms emptyField='+noUnits+'ms units='+nU+' findPath='+calls);
 }
 process.exit(0);
}
if(process.env.IV_BENCH2){
 const g=new T.Game(T.ENDLESS.id); g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
 const P2=T.Game.prototype; let calls=0; const orig=P2.findPath; P2.findPath=function(){ calls++; return orig.apply(this,arguments); };
 const t0=Date.now(); let steps=0;
 for(let i=0;i<18000;i++){ if(g.over) break; g.step(1/30); steps++; if(i%1500===0) console.log(' t='+Math.round(g.time)+'s wave='+g.waveN+' units='+g.units.length+' ms='+(Date.now()-t0)+' findPath='+calls); }
 console.log('endless done: steps='+steps+' ms='+(Date.now()-t0));
 process.exit(0);
}
if(process.env.IV_BENCH3){
 const g=new T.Game(T.ENDLESS.id); g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
 const t0=Date.now();
 for(let i=0;i<9000;i++){
  if(g.over) break;
  g.step(1/30);
  if(i%900===0) console.log('i='+i+' t='+Math.round(g.time)+' units='+g.units.length+' ms='+(Date.now()-t0));
  if(i===2700){ const r0=Date.now(); g.render(); console.log('RENDER ms='+(Date.now()-r0)); }
 }
 console.log('bench3 done ms='+(Date.now()-t0));
 process.exit(0);
}
if(process.env.IV_BENCH4){
 T.save().diff='easy';
 const g=new T.Game(T.ENDLESS.id); g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
 const px=g.lv.p0[0],py=g.lv.p0[1];
 for(let i=-1;i<=1;i++) g.addBuilding(0,'tower',px+i*76,py-66);
 for(let i=0;i<5;i++) g.spawnUnit(0,'spear',px-40+i*20,py-30);
 const fsx=require('fs'); const LOGF=path.join(__dirname,'bench4.log'); fsx.writeFileSync(LOGF,'bench4 start\n');
 const LOG=s=>fsx.appendFileSync(LOGF,s+'\n');
 const P4=T.Game.prototype,st={},prev={};
 const wrap4=name=>{ const orig=P4[name]; if(!orig) return; st[name]={n:0,ms:0};
  P4[name]=function(){ const s=st[name]; s.n++; const t=process.hrtime.bigint(); try{ return orig.apply(this,arguments); } finally { s.ms+=Number(process.hrtime.bigint()-t)/1e6; } }; };
 ['findPath','navigationGrid','moveTo','separation','findEnemyNear','combat','hit','stampVision','decayFog','updateBuilding','aiThink'].forEach(wrap4);
 const t0=Date.now(); let last=t0;
 for(let i=0;i<12600;i++){
  if(g.over) break;
  g.step(1/30);
  if(i%300===299){ const now=Date.now(); const top=Object.keys(st).map(k=>k+' n+'+(st[k].n-(prev[k+'_n']||0))+' ms+'+(st[k].ms-(prev[k+'_ms']||0)).toFixed(0)).sort((a,b)=>parseFloat(b.split('ms+')[1])-parseFloat(a.split('ms+')[1])).slice(0,5); Object.keys(st).forEach(k=>{ prev[k+'_n']=st[k].n; prev[k+'_ms']=st[k].ms; }); LOG('i='+(i+1)+' t='+Math.round(g.time)+'s wave='+g.waveN+' units='+g.units.length+' bld='+g.buildings.length+' winMs='+(now-last)+' | '+top.join('  ')); last=now; }
 }
 LOG('done over='+g.over+' total='+(Date.now()-t0)+'ms');
 process.exit(0);
}
console.log('----------------------------------------------');

/* 1) 言語データ */
console.log('\n[1] i18n');
const I18N=T.I18N;
if(warn(I18N,'window.__test.I18N 未公開（スキップ）')){
 const en=Object.keys(I18N.en);
 for(const lang of ['ja','cn','tw']){
  const missing=en.filter(k=>I18N[lang][k]===undefined);
  ok(missing.length===0,lang+': '+en.length+'キー中 欠落 '+missing.length+(missing.length?' → '+missing.slice(0,6).join(','):''));
 }
 let bad='';
 for(const lang of ['ja','cn','tw']) for(const k of en){ const v=T.t(k); if(typeof v==='string'&&v===k&&I18N.en[k]===undefined) bad+=lang+'.'+k+' '; }
 ok(bad==='','t() が全言語でキーを解決できる');
}

/* 2) データ整合 */
console.log('\n[2] unit / building data');
ok(!!T.U.catapult&&T.U.catapult.b==='siege','投石機が器械工場に紐づく');
ok(T.U.spear.counters.indexOf('siege')>=0,'槍兵が攻城兵ートを克制');
ok(T.U.catapult.counters.indexOf('building')>=0,'投石機が建物にボーナス');
ok(T.B.siege&&T.B.siege.q[0]==='catapult','器械工場が投石機を生産');
ok(T.B.tc.q.filter(q=>T.U[q].up).length===3,'本城の研究が3件');
ok(T.buildingBlocked({id:5},'siege')===true&&T.buildingBlocked({id:8},'siege')===false,'器械工場はSTAGE6から解禁');
for(const k of ['worker','militia','spear','archer','scout','knight','cataphract','catapult','hero']) ok(!!T.U[k].vis,k+' に視界値');

/* 3) ステージ全弾シミュレーション */
console.log('\n[3] campaign simulation');
const rows=[];
if(SEC(3)){
for(const lv of T.LEVELS){
 const g=new T.Game(lv.id);
 g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
 const g0=g.gold[0];
 let err=null;
 try{ sim(g,FAST?150:260,0.5); }catch(e){ err=e; }
 const enemies=g.units.filter(u=>u.team===1).length+g.buildings.filter(b=>b.team===1).length;
 rows.push({id:lv.id,over:g.over,reason:g.overRes&&g.overRes.reason,win:!!(g.overRes&&g.overRes.win),
  t:Math.round(g.time),steps:g.simSteps,ms:g.simMs,units:g.units.length,enemies,gold:Math.round(g.gold[0]),expl:+exploredPct(g).toFixed(1),vis:+visiblePct(g).toFixed(1)});
 if(!ok(!err,'ST'+lv.id+' 例外なし'+(err?' → '+err.message:''))) console.log(err&&err.stack?err.stack:'');
 ok(!err&&g.units.length>0,'ST'+lv.id+' ユニット存活 ('+g.units.length+')');
 ok(!err&&exploredPct(g)>4,'ST'+lv.id+' 霧が解ける ('+exploredPct(g).toFixed(1)+'%)');
 ok(!err&&visiblePct(g)>0.2,'ST'+lv.id+' 視界あり ('+visiblePct(g).toFixed(1)+'%)');
 ok(!err&&enemies>0,'ST'+lv.id+' 敵生存 ('+enemies+')');
 ok(!err&&g.gold[0]>g0,'ST'+lv.id+' 金貨増加 ('+Math.round(g0)+'→'+Math.round(g.gold[0])+')');
}
console.table(rows);
}

/* 4) 戦争の霧の挙動 */
console.log('\n[4] fog of war');
if(SEC(4)){
 const g=new T.Game(9); g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
 const tc=g.tcs(0)[0];
 ok(g.visibleAt(tc.x,tc.y),'本城のマスは視界内');
 const far=g.lv.p1;
 ok(!g.visibleAt(far[0],far[1]),'開始時、敵本城は視界外');
 ok(!g.exploredAt(far[0],far[1]),'開始時、敵本城は未探索');
 const scout=g.spawnUnit(0,'scout',tc.x,tc.y);
 scout.x=far[0]; scout.y=far[1]; g.stampVision();
 ok(g.visibleAt(far[0],far[1]),'斥候を移動させると視界に入る');
 const before=g.vis.reduce((a,b)=>a+(b>0.1?1:0),0);
 for(let i=0;i<300;i++) g.decayFog(1/30);
 ok(g.vis.reduce((a,b)=>a+(b>0.1?1:0),0)<before,'視界は時間とともに減衰');
 const scoutVis=T.U.scout.vis,workerVis=T.U.worker.vis;
 ok(scoutVis>workerVis,'斥候の視界が労働者より広い ('+workerVis+'→'+scoutVis+')');
}

/* 5) 研究と投石機 */
console.log('\n[5] research & siege');
if(SEC(5)){
 const g=new T.Game(12); g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
 const tc=g.tcs(0)[0];
 g.gold[0]=5000;
 ok(g.canTrain(tc,'up_forge')==='','製鉄をキューできる');
 g.queue(tc,'up_forge',true);
 const queLen=tc.que.length;
 for(let i=0;i<Math.ceil(T.U.up_forge.time*32);i++) g.step(1/32);
 ok(g.up[0].forge===true,'製鉄が完了する (queue '+queLen+')');
 ok(g.canTrain(tc,'up_forge')==='up','同じ研究を二度はできない');
 const mBefore=g.tcs(0)[0].maxhp;
 g.queue(tc,'up_mason',false); g.gold[0]=5000;
 for(let i=0;i<Math.ceil(T.U.up_mason.time*32);i++){ g.gold[0]=5000; g.step(1/32); }
 ok(g.up[0].mason===true,'石工が完了する');
 ok(g.tcs(0)[0].maxhp>mBefore,'本城のHPが上昇 ('+mBefore+'→'+g.tcs(0)[0].maxhp+')');
 const b=g.spawnUnit(0,'militia',tc.x+40,tc.y+40);
 const base=T.U.militia.dmg+2;
 const dummy={kind:'unit',type:'militia',team:1,x:tc.x+50,y:tc.y+50,rad:9,hp:9999,maxhp:9999,armor:0,dead:false,flash:0,ftgt:null};
 g.hit(b,dummy);
 ok(dummy.hp===9999-base,'研究後の民兵の与ダメージ = '+base);
 const cat=g.spawnUnit(0,'catapult',tc.x-60,tc.y-60);
 const tower={kind:'build',type:'tower',team:1,x:cat.x+120,y:cat.y,w:32,h:32,rad:14,hp:620,maxhp:620,armor:0,dead:false,flash:0};
 g.hit(cat,tower);
 ok(tower.hp<620-T.U.catapult.dmg,'投石機が建物へ bonus ダメージ ('+(620-tower.hp)+')');
 ok(g.shots.some(s=>s.kind==='rock'&&s.team===0),'岩の弾が飛ぶ');
}

/* 6) ∞ 無限防衛 */
console.log('\n[6] endless mode');
if(SEC(6)){
 const prevDiff=T.save().diff; T.save().diff='easy';
 const g=new T.Game(T.ENDLESS.id); g.cv=documentStub.getElementById('cv'); g.ctx=g.cv.getContext('2d');
 ok(g.endless===true,'endless フラグ');
 /* プレイヤーが防衛線を張った状況を模して、波を検証する */
 const px=g.lv.p0[0],py=g.lv.p0[1];
 for(let i=-1;i<=1;i++) g.addBuilding(0,'tower',px+i*76,py-66);
 for(let i=0;i<5;i++) g.spawnUnit(0,'spear',px-40+i*20,py-30);
 const t0=g.time;
 try{ sim(g,FAST?300:420,0.6); }catch(e){ fails++; console.log('  ✗ endless 例外 '+e.message+'\n'+e.stack); }
 ok(g.waveN>=(FAST?4:8),'波が出現する (wave '+g.waveN+')');
 ok(g.units.filter(u=>u.team===1).length>0,'敵ユニットが存在');
 ok(g.score>0,'スコアが伸びる ('+g.score+')');
 ok(g.gold[0]>1000,'防衛ボーナスで経済が回る ('+Math.round(g.gold[0])+')');
 ok(exploredPct(g)>3,'無限でも霧が解ける ('+exploredPct(g).toFixed(1)+'%)');
 g.finish(false,'tc');
 ok(!!(T.save().endless&&T.save().endless.wave>=g.waveN),'ベスト記録が保存される');
 console.log('  ·  sim '+Math.round(g.time-t0)+'s  wave '+g.waveN+'  score '+g.score+'  自軍 '+g.units.filter(u=>u.team===0).length+'  塔 '+g.buildings.filter(b=>b.type==='tower').length);
 T.save().diff=prevDiff;
}

/* 7) コントロールグループ / 操作系 */
console.log('\n[7] control groups');
if(SEC(7)){
 const g=new T.Game(3);
 const a=g.spawnUnit(0,'militia',300,300),b=g.spawnUnit(0,'spear',320,300);
 g.sel=[a,b];
 ok(g.assignGroup(0,g.sel)===true,'Shift+1 相当でグループ登録');
 g.sel=[];
 ok(g.recallGroup(0)===true&&g.sel.length===2,'1キーで2体を選択');
 ok(g.groupOf([a,b])===1,'パネルのグループ表示');
 a.dead=true;
 ok(g.recallGroup(0)&&g.sel.length===1,'死んだユニットは自動除外');
 const tickGame=new T.Game(3);
 const target=tickGame.spawnUnit(1,'worker',300,300);
 const killer=tickGame.spawnUnit(0,'militia',305,300);
 const observer=tickGame.spawnUnit(0,'militia',500,500);
 target.hp=1; target.mode='idlew';
 killer.mode='attack'; killer.ftgt=target; killer.cd=0;
 observer.mode='idlew'; observer.cd=3;
 tickGame.units=[target,killer,observer];
 tickGame.step(1/30);
 ok(!tickGame.units.includes(target)&&observer.cd<3,'ユニット撃破時も後続ユニットが同じフレームで更新される');
}

/* 8) 保存データ */
console.log('\n[8] save');
if(SEC(8)){
 const s=T.save();
 ok(typeof s.fog==='boolean','fog 設定');
 ok(!!s.endless,'endless 記録');
 ok(store.has('Ironveil_save_v1'),'localStorage キー Ironveil_save_v1');
}
/* 9) 画面生成 (ステージ一覧・∞カード・画面切替) */
console.log('\n[9] screens');
if(SEC(9)){
 const RS=sandbox.renderStages,SS=sandbox.showScreen;
 if(warn(typeof RS==='function'&&typeof SS==='function','renderStages / showScreen が参照できない')){
  const box=documentStub.getElementById('stages'),prev=T.save();
  T.setSave(Object.assign({},prev,{unlocked:3}));
  RS();
  ok(box.children.length===T.LEVELS.length+1,'ステージカード '+box.children.length+' 枚 (16 + ∞)');
  ok(box.children.filter(c=>/locked/.test(c.className||'')).length===T.LEVELS.length-3,'未解禁カードに locked クラス');
  T.setSave(Object.assign({},prev,{unlocked:T.LEVELS.length}));
  RS();
  ok(box.children.every(c=>!/locked/.test(c.className||'')),'全ステージ解禁では locked なし');
  ok(box.children[box.children.length-1].className==='stagecard endless','∞カードが最後尾');
  SS('scrStages');
  ok(documentStub.getElementById('scrStages').classList.contains('show'),'ステージ選択画面へ切替');
  SS(null);
  ok(!documentStub.getElementById('scrStages').classList.contains('show'),'画面を閉じられる');
  T.setSave(prev);
 }
}
console.log('\n----------------------------------------------');
console.log(fails?('FAIL — '+fails+' 件 (warn '+warns+')'):'PASS — 全チェック成功 (warn '+warns+')');
process.exit(fails?1:0);
