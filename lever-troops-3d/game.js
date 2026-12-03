/* ================= 拉杆出兵 · 3D ================= */
(function(){
'use strict';
/* ---------- 广告位配置占位：真实接广告时填 adSlots 即可，无环境则走演示提示 ---------- */
var MINI_GAME_CONFIG = {
  adSlots: {
    revive:   { enabled: false, /* 接激励视频后 true */ },
    double:   { enabled: false },
    freeLever:{ enabled: false }
  }
};
function showAdBanner(text){
  var b=document.getElementById('adBanner');
  document.getElementById('adText').textContent=text;
  b.classList.remove('hidden');
  clearTimeout(showAdBanner._t);
  showAdBanner._t=setTimeout(function(){b.classList.add('hidden');},2200);
}
function adReward(key,msg){
  var c=MINI_GAME_CONFIG.adSlots[key];
  if(c && c.enabled){ /* 真实广告：此处调 SDK，回调里给奖励 */ return; }
  showAdBanner('演示模式：'+msg);
}

/* ---------- 竖屏 9:16 自适应 ---------- */
var stage=document.getElementById('stage'), canvas=document.getElementById('game');
var W,H, aspect=9/16;
function fit(){
  var sw=window.innerWidth, sh=window.innerHeight;
  if(sw/sh > 9/16){ W=Math.round(sh*9/16); H=sh; } else { W=sw; H=Math.round(sw*16/9); }
  stage.style.width=W+'px'; stage.style.height=H+'px';
  renderer.setSize(W,H,false);
  camera.aspect=W/H; camera.updateProjectionMatrix();
}
window.addEventListener('resize',fit);

/* ---------- 渲染器 / 场景 ---------- */
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputEncoding=THREE.sRGBEncoding;
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x0b1020);
scene.fog=new THREE.Fog(0x141d38,30,86);
var camera=new THREE.PerspectiveCamera(46,9/16,0.1,200);
camera.position.set(0,15,14);
camera.lookAt(0,0.5,0);

/* 光照 */
scene.add(new THREE.AmbientLight(0x8a97c0,0.9));
var dir=new THREE.DirectionalLight(0xfff3d6,1.05);
dir.position.set(-6,18,10); scene.add(dir);
var fill=new THREE.DirectionalLight(0x6a86ff,0.3);
fill.position.set(12,8,-6); scene.add(fill);

/* ---------- 地面 / 战场 ---------- */
var ground=new THREE.Mesh(new THREE.PlaneGeometry(90,40),
  new THREE.MeshLambertMaterial({color:0x3c7a3f}));
ground.rotation.x=-Math.PI/2; ground.position.set(0,0,0);
ground.receiveShadow=true; scene.add(ground);
// 草地纹理：小色块点缀
(function grass(){
  var g=new THREE.Group();
  var colA=new THREE.MeshLambertMaterial({color:0x49924d});
  var colB=new THREE.MeshLambertMaterial({color:0x346b37});
  var m=new THREE.BoxGeometry(0.16,0.06,0.16);
  for(var i=0;i<120;i++){
    var t=new THREE.Mesh(m,Math.random()<0.5?colA:colB);
    t.position.set((Math.random()-0.5)*44,0.03,(Math.random()-0.5)*14);
    g.add(t);
  }
  scene.add(g);
})();
// 中路小径
var path=new THREE.Mesh(new THREE.PlaneGeometry(40,4.4),
  new THREE.MeshLambertMaterial({color:0x8a6b44}));
path.rotation.x=-Math.PI/2; path.position.set(4,0.02,0); scene.add(path);

/* 我方基地（左） */
var base=new THREE.Group();
(function(){
  var wallMat=new THREE.MeshLambertMaterial({color:0x8f9aae});
  var towerMat=new THREE.MeshLambertMaterial({color:0x6b7890});
  var b1=new THREE.Mesh(new THREE.BoxGeometry(3,3.4,3),wallMat);
  b1.position.set(0,1.7,0); base.add(b1);
  [[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]].forEach(function(p){
    var t=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.65,4.4,8),towerMat);
    t.position.set(p[0],2.2,p[1]); base.add(t);
  });
  var flagPole=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,3),new THREE.MeshLambertMaterial({color:0xc9b98a}));
  flagPole.position.set(0,4.6,0); base.add(flagPole);
  var flag=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.6),new THREE.MeshLambertMaterial({color:0x2f6bff,side:THREE.DoubleSide}));
  flag.position.set(0.5,5.2,0); base.add(flag);
  base.flag=flag;
})();
base.position.set(-8,0,0); scene.add(base);

/* 拉杆机（老虎机式，基地侧） */
var leverMachine=new THREE.Group();
var leverArm, leverKnob;
(function(){
  var plinth=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.6,2.4),new THREE.MeshLambertMaterial({color:0x24304f}));
  plinth.position.y=0.3; leverMachine.add(plinth);
  var cab=new THREE.Mesh(new THREE.BoxGeometry(2,1.6,2),new THREE.MeshLambertMaterial({color:0x37487a}));
  cab.position.y=1.4; leverMachine.add(cab);
  var screen=new THREE.Mesh(new THREE.PlaneGeometry(1.5,0.9),new THREE.MeshBasicMaterial({color:0x0e1630}));
  screen.position.set(0,1.5,1.02); leverMachine.add(screen);
  leverMachine.screen=screen;
  // 转轮三格
  leverMachine.reels=[];
  for(var i=0;i<3;i++){
    var cell=new THREE.Group(); cell.position.set(-0.45+i*0.45,1.5,1.05);
    var ring=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.03,8,16),new THREE.MeshBasicMaterial({color:0xffd76e}));
    cell.add(ring);
    leverMachine.reels.push({g:cell,angle:0});
    leverMachine.add(cell);
  }
  // 拉杆：枢轴在侧面
  var pivot=new THREE.Group(); pivot.position.set(1.2,1.7,0); leverMachine.add(pivot);
  leverArm=new THREE.Mesh(new THREE.BoxGeometry(0.12,1.6,0.12),new THREE.MeshLambertMaterial({color:0xb8c2d8}));
  leverArm.position.y=-0.8; pivot.add(leverArm);
  leverKnob=new THREE.Mesh(new THREE.SphereGeometry(0.22,16,12),new THREE.MeshLambertMaterial({color:0xff3b3b}));
  leverKnob.position.y=-1.6; pivot.add(leverKnob);
  leverMachine.pivot=pivot;
  leverMachine.idleAngle=-0.5;
  pivot.rotation.x=-0.5;
})();
leverMachine.position.set(-5.6,0,2.6); leverMachine.rotation.y=-0.5; scene.add(leverMachine);
// 出兵口（基地右侧门）
var gateX=-6.4, gateZ=0;
var arch=new THREE.Mesh(new THREE.BoxGeometry(0.5,2.6,3.4),new THREE.MeshLambertMaterial({color:0x5a6884}));
arch.position.set(gateX,1.3,0); arch.rotation.y=Math.PI/2; scene.add(arch);

/* ---------- 兵种建模 ---------- */
function makeSoldier(kind,faction){
  // faction: 'blue' 我方 / 'red' 敌方
  var g=new THREE.Group();
  var main=faction==='blue'?0x2f6bff:0xd24b3e;
  var dark=faction==='blue'?0x1c46b0:0x8f2b23;
  var skin=0xf0c9a0;
  var bodyMat=new THREE.MeshLambertMaterial({color:main});
  var darkMat=new THREE.MeshLambertMaterial({color:dark});
  var skinMat=new THREE.MeshLambertMaterial({color:skin});
  var metal=new THREE.MeshLambertMaterial({color:0xcfd6e6});

  var s=1, scale=1;
  var legsL,legsR,torso,head,armL,armR,weapon;
  function addLegs(){
    var lL=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.5,0.16),darkMat);
    var lR=lL.clone(); lL.position.set(-0.12,0.25,0); lR.position.set(0.12,0.25,0);
    g.add(lL); g.add(lR); return [lL,lR];
  }
  var kindName=kind;
  if(kind==='archer'){
    legsL=addLegs();
    torso=new THREE.Mesh(new THREE.BoxGeometry(0.44,0.6,0.3),bodyMat); torso.position.y=0.75; g.add(torso);
    head=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.26,0.26),skinMat); head.position.y=1.22; g.add(head);
    // 方头盔
    var helm=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.12,0.3),metal); helm.position.y=1.38; g.add(helm);
    var q=L(0.12,0.26,0.14,darkMat); var ql=new THREE.Group(); ql.position.set(-0.2,0.95,0.1); ql.add(q); g.add(ql);
    // 弓
    var bow=new THREE.Group();
    var arc=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.03,8,16,Math.PI*0.8),metal);
    arc.rotation.z=-Math.PI/2-Math.PI*0.4; bow.add(arc);
    var str=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.5,0.02),metal); bow.add(str);
    bow.position.set(0.3,0.95,0.12); g.add(bow);
    var qb=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.05,0.05),darkMat); qb.position.set(0.15,1.0,0.15); g.add(qb);
    g.userData.arms={l:ql,r:ql};
  } else if(kind==='cavalry'){
    // 马
    var horseMat=new THREE.MeshLambertMaterial({color:0x8a5a34});
    var hbody=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.5,0.42),horseMat); hbody.position.y=0.85; g.add(hbody);
    var neck=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.5,0.3),horseMat); neck.position.set(0.5,1.1,0); neck.rotation.z=-0.4; g.add(neck);
    var hhead=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.24,0.3),horseMat); hhead.position.set(0.72,1.25,0); g.add(hhead);
    var legs=[];
    [[0.34,-0.16],[0.34,0.16],[-0.34,-0.16],[-0.34,0.16]].forEach(function(p){
      var l=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.55,0.12),horseMat); l.position.set(p[0],0.28,p[1]); g.add(l); legs.push(l);
    });
    g.userData.horseLegs=legs;
    // 骑兵
    var rider=new THREE.Group(); rider.position.y=1.1; g.add(rider);
    var rt=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.5,0.28),bodyMat); rt.position.y=0.3; rider.add(rt);
    var rh=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.24,0.24),skinMat); rh.position.y=0.62; rider.add(rh);
    var rhelm=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.1,0.28),metal); rhelm.position.y=0.74; rider.add(rhelm);
    // 长枪
    var lance=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1.4),new THREE.MeshLambertMaterial({color:0xd8c9a0}));
    lance.position.set(0.35,0.3,0.1); lance.rotation.z=Math.PI/2; rider.add(lance);
    var tip=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.16,8),metal); tip.position.set(0.95,0.3,0.1); tip.rotation.z=-Math.PI/2; rider.add(tip);
    g.userData.arms={l:null,r:rider};
  } else if(kind==='giant'){
    scale=1.7;
    g.scale.set(scale,scale,scale);
    legsL=addLegs();
    torso=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.9,0.42),bodyMat); torso.position.y=1.0; g.add(torso);
    head=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.34,0.34),skinMat); head.position.y=1.72; g.add(head);
    var ghelm=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.16,0.4),darkMat); ghelm.position.y=1.9; g.add(ghelm);
    // 大锤
    var hm=new THREE.Group();
    var hshaft=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.9),new THREE.MeshLambertMaterial({color:0x6b4a2a}));
    hm.add(hshaft);
    var hhead=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.3,0.2),new THREE.MeshLambertMaterial({color:0x5a6478}));
    hhead.position.y=0.4; hm.add(hhead);
    hm.position.set(0.3,1.1,0.15); g.add(hm);
    g.userData.hammer=hm;
    g.userData.arms={l:hm,r:hm};
  } else { // 步兵
    legsL=addLegs();
    torso=new THREE.Mesh(new THREE.BoxGeometry(0.44,0.6,0.3),bodyMat); torso.position.y=0.75; g.add(torso);
    head=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.26,0.26),skinMat); head.position.y=1.22; g.add(head);
    var helm=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.12,0.3),metal); helm.position.y=1.38; g.add(helm);
    var q=L(0.12,0.26,0.14,darkMat); var ql=new THREE.Group(); ql.position.set(-0.2,0.95,0.1); ql.add(q); g.add(ql);
    // 剑
    var sword=new THREE.Group();
    var blade=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.7,0.12),metal); blade.position.y=0.35; sword.add(blade);
    var guard=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.06,0.06),darkMat); guard.position.y=0.05; sword.add(guard);
    sword.position.set(0.26,0.95,0.15); g.add(sword);
    g.userData.sword=sword;
    g.userData.arms={l:ql,r:sword};
  }
  g.userData.kind=kind;
  g.userData.faction=faction;
  return g;
  function L(w,h,d,m){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);}
}

/* ---------- 音效（WebAudio 程序合成） ---------- */
var AudioFX=(function(){
  var ctx=null, master=null, muted=false, bgmTimer=null, bgmStep=0, bgmPlaying=false;
  function ensure(){
    if(ctx) return;
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain(); master.gain.value=0.6; master.connect(ctx.destination);
  }
  function now(){return ctx?ctx.currentTime:0;}
  function blip(freq,dur,type,vol,slideTo){
    if(!ctx||muted) return;
    var o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,now());
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,now()+dur);
    g.gain.setValueAtTime(0.0001,now());
    g.gain.exponentialRampToValueAtTime(vol||0.15,now()+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001,now+dur);
    o.connect(g); g.connect(master); o.start(now()); o.stop(now+dur+0.02);
  }
  function pluck(freq,vol){
    // 拨弦感：短促衰减 + 轻微低通
    if(!ctx||muted) return;
    var o=ctx.createOscillator(), g=ctx.createGain(), f=ctx.createBiquadFilter();
    o.type='triangle'; o.frequency.setValueAtTime(freq,now());
    f.type='lowpass'; f.frequency.setValueAtTime(1800,now());
    g.gain.setValueAtTime(vol||0.12,now());
    g.gain.exponentialRampToValueAtTime(0.0001,now+0.5);
    o.connect(f); f.connect(g); g.connect(master); o.start(now()); o.stop(now+0.55);
  }
  function noise(dur,vol,hp){
    if(!ctx||muted) return;
    var n=ctx.createBufferSource(), buf=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate);
    var d=buf.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    n.buffer=buf; var g=ctx.createGain(), f=ctx.createBiquadFilter();
    f.type=hp?'highpass':'lowpass'; f.frequency.value=hp?3000:800;
    g.gain.setValueAtTime(vol||0.1,now()); g.gain.exponentialRampToValueAtTime(0.0001,now+dur);
    n.connect(f); f.connect(g); g.connect(master); n.start(now()); n.stop(now+dur);
  }
  // C 大调五声音阶：C D E G A
  var PENTA=[261.63,293.66,329.63,392.00,440.00];
  var melody=[0,2,4,3,2,4,1,3,0,2,4,1,0,2,3,1, 0,2,4,5,4,3,2,1,0,-1,-1,-1]; // -1 休止
  function bgmNote(){
    if(!ctx||muted) return;
    bgmStep++;
    var idx=melody[bgmStep%melody.length];
    if(idx<0){ /* 休止 */ return; }
    var f=PENTA[idx];
    if(bgmStep%8===0) pluck(f/2,0.05); // 低音垫
    pluck(f,0.07);
  }
  return {
    init:function(){ ensure(); if(ctx.state==='suspended') ctx.resume(); },
    clickLever:function(){ blip(180,0.06,'square',0.12,90); noise(0.05,0.06,true); },
    reel:function(){ blip(520,0.04,'square',0.05,640); },
    fanfare:function(){ // 出兵号角短音
      if(!ctx||muted) return;
      var t=now();
      [[440,0],[523,0.1],[659,0.2],[880,0.3]].forEach(function(x){
        var o=ctx.createOscillator(),g=ctx.createGain();
        o.type='sawtooth'; o.frequency.setValueAtTime(x[0],t+x[1]);
        g.gain.setValueAtTime(0.0001,t+x[1]);
        g.gain.exponentialRampToValueAtTime(0.09,t+x[1]+0.05);
        g.gain.exponentialRampToValueAtTime(0.0001,t+x[1]+0.35);
        o.connect(g); g.connect(master); o.start(t+x[1]); o.stop(t+x[1]+0.4);
      });
    },
    attack:function(){ blip(300,0.05,'square',0.06,180); },
    hit:function(){ noise(0.08,0.1,false); blip(120,0.08,'sine',0.08,60); },
    kill:function(){ blip(520,0.1,'triangle',0.1,140); noise(0.1,0.08,true); },
    coin:function(){ blip(880,0.08,'sine',0.07,1320); },
    wave:function(){ [392,523,659,784].forEach(function(f,i){setTimeout(function(){pluck(f,0.09);},i*90);}); },
    startBGM:function(){
      if(!ctx||bgmPlaying) return; bgmPlaying=true; bgmStep=0;
      bgmTimer=setInterval(bgmNote,420);
    },
    stopBGM:function(){ if(bgmTimer){clearInterval(bgmTimer);bgmTimer=null;} bgmPlaying=false; },
    setMuted:function(m){ muted=m; if(master) master.gain.value=m?0:0.6; }
  };
})();

/* ---------- 全局游戏状态 ---------- */
var G={
  running:false, over:false,
  coins:60, baseHP:100, baseMaxHP:100,
  wave:0, waveActive:false, enemiesLeftToSpawn:0, spawnTimer:0, spawnInterval:1.1,
  leverCost:10, leverPulls:0,
  up:{lever:0,troop:0,base:0},
  doubleUntil:0,
  spawnQueue:[], // 出兵口等待列队
  time:0
};
var BEST_KEY='lt_best_wave', CODEX_KEY='lt_codex';
function loadBest(){ try{return parseInt(localStorage.getItem(BEST_KEY)||'0',10)||0;}catch(e){return 0;} }
function saveBest(w){ if(w>loadBest()){try{localStorage.setItem(BEST_KEY,''+w);}catch(e){} } }
function loadCodex(){ try{return JSON.parse(localStorage.getItem(CODEX_KEY)||'{}');}catch(e){return {};} }
var CODEX=loadCodex();
function saveCodex(){ try{localStorage.setItem(CODEX_KEY,JSON.stringify(CODEX));}catch(e){} }

var TROOPS={
  infantry:{name:'步兵',hp:34,atk:9,range:1.7,speed:2.4,color:0x2f6bff,weight:50},
  archer:  {name:'弓兵',hp:24,atk:12,range:9.5,speed:2.2,color:0x3d7bff,weight:28},
  cavalry: {name:'骑兵',hp:52,atk:14,range:1.9,speed:3.6,color:0x2f5bd0,weight:15},
  giant:   {name:'巨人兵',hp:170,atk:30,range:2.4,speed:1.5,color:0x1c3a99,weight:7}
};
var ENEMY_TYPES=[
  {name:'红兵',hp:22,atk:6,speed:1.5,range:1.4},
  {name:'红弓手',hp:16,atk:7,speed:1.3,range:7.5},
  {name:'红骑',hp:38,atk:9,speed:2.4,range:1.5}
];

var soldiers=[], enemies=[], projectiles=[], floaters=[];
var spawnX=14;

function troopStatMult(){ return 1+0.2*G.up.troop; }
function leverCostNow(){
  var base=G.leverCost;
  if(G.up.lever>0) base=Math.round(base*(1-0.15*G.up.lever));
  return base;
}

function rollTrop(type){
  var r=Math.random()*100, acc=0;
  var order=['infantry','archer','cavalry','giant'];
  for(var i=0;i<order.length;i++){
    acc+=TROOPS[order[i]].weight;
    if(r<acc) return order[i];
  }
  return 'infantry';
}
function rollRare(){ // 骑兵以上：15+7 归一
  return Math.random()< (TROOPS.cavalry.weight/(TROOPS.cavalry.weight+TROOPS.giant.weight)) ? 'cavalry':'giant';
}

/* ---------- 出兵 ---------- */
function spawnSoldier(kind){
  var s=makeSoldier(kind,'blue');
  s.position.set(gateX,0, (Math.random()-0.5)*2.4);
  s.rotation.y=0; // 面向 +X
  var st=TROOPS[kind], mult=troopStatMult();
  var rec={g:s,kind:kind,hp:st.hp*mult,maxhp:st.hp*mult,atk:st.atk*mult,range:st.range,speed:st.speed,
    state:'move',atkCd:0,flash:0,bobT:Math.random()*6};
  // 血条
  var barBg=new THREE.Mesh(new THREE.PlaneGeometry(1.0,0.14),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.5,side:THREE.DoubleSide}));
  var barFill=new THREE.Mesh(new THREE.PlaneGeometry(0.92,0.09),new THREE.MeshBasicMaterial({color:0x57d163,side:THREE.DoubleSide}));
  barBg.position.y=2.0; barFill.position.set(0,2.0,0.02); s.add(barBg); s.add(barFill);
  rec.barBg=barBg; rec.barFill=barFill;
  scene.add(s); soldiers.push(rec);
  // 图鉴
  if(!CODEX[kind]) CODEX[kind]={n:0}; CODEX[kind].n++; saveCodex();
  AudioFX.fanfare();
}
function deployNext(){
  if(G.spawnQueue.length===0) return false;
  var kind=G.spawnQueue.shift();
  spawnSoldier(kind);
  return true;
}

/* ---------- 拉杆交互 ---------- */
var leverAnim={active:false,t:0,phase:'idle',pendingKind:null,freeRoll:false};
function tryPull(freeRare){
  if(G.over) return;
  var cost=freeRare?0:leverCostNow();
  if(G.coins<cost){ flashCoins(); return; }
  G.coins-=cost;
  G.leverPulls++; G.leverCost=Math.min(G.leverCost+2,60);
  var hint=document.getElementById('hintTip'); if(hint && hint.style.display!=='none') hint.style.display='none';
  if(freeRare){ leverAnim.pendingKind=rollRare(); } else { leverAnim.pendingKind=rollTrop(); }
  leverAnim.freeRoll=freeRare;
  leverAnim.active=true; leverAnim.t=0; leverAnim.phase='down';
  AudioFX.clickLever();
  updateHUD();
}
function freeLeverFromAd(){ adReward('freeLever','免费抽 · 必出稀有（骑兵以上）'); tryPull(true); }
function doubleCoinsFromAd(){ adReward('double','双倍金币 60 秒'); G.doubleUntil=G.time+60; }
function reviveFromAd(){
  adReward('revive','复活：基地回 50% 血继续本波');
  G.baseHP=Math.round(G.baseMaxHP*0.5);
  G.over=false; overMask.classList.add('hidden');
  G.running=true;
  // 清当前波敌人给喘息
  enemies.forEach(function(e){scene.remove(e.g);}); enemies=[];
  G.enemiesLeftToSpawn=2; G.waveActive=true; G.spawnTimer=1.5;
  updateHUD(); AudioFX.wave();
}

/* ---------- 敌人 ---------- */
function waveConfig(n){
  return {count:4+n*2, hpMul:1+n*0.18, atkMul:1+n*0.12, speedMul:1+n*0.03, interval:Math.max(0.55,1.15-n*0.04)};
}
function startWave(){
  G.wave++;
  var c=waveConfig(G.wave);
  G.enemiesLeftToSpawn=c.count;
  G.spawnInterval=c.interval;
  G.waveActive=true; G.spawnTimer=1.0;
  document.getElementById('waveNum').textContent=G.wave;
  AudioFX.wave();
  saveBest(G.wave);
}
function spawnEnemy(){
  var c=waveConfig(G.wave);
  var t=ENEMY_TYPES[Math.floor(Math.random()*Math.min(ENEMY_TYPES.length,1+Math.floor(G.wave/2)))];
  var kindMap={0:'infantry',1:'archer',2:'cavalry'};
  var m=makeSoldier(kindMap[ENEMY_TYPES.indexOf(t)],'red');
  m.position.set(spawnX+(Math.random()-0.5)*2,0,(Math.random()-0.5)*5);
  m.rotation.y=Math.PI; // 面向 -X
  var rec={g:m,kind:t.name,hp:t.hp*c.hpMul,maxhp:t.hp*c.hpMul,atk:t.atk*c.atkMul,speed:t.speed*c.speedMul,range:t.range,
    atkCd:0,flash:0,bobT:Math.random()*6,barBg:null,barFill:null};
  var barBg=new THREE.Mesh(new THREE.PlaneGeometry(1.0,0.14),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.5,side:THREE.DoubleSide}));
  var barFill=new THREE.Mesh(new THREE.PlaneGeometry(0.92,0.09),new THREE.MeshBasicMaterial({color:0xff5a5a,side:THREE.DoubleSide}));
  barBg.position.y=2.0; barFill.position.set(0,2.0,0.02); m.add(barBg); m.add(barFill); rec.barBg=barBg; rec.barFill=barFill;
  scene.add(m); enemies.push(rec);
}
function damageTarget(rec,amount,from){
  rec.hp-=amount; rec.flash=0.12;
  if(rec.flash>0){ rec.g.traverse(function(o){ if(o.material&&o.material.emissive){o.material.emissive.setHex(0x550000);} }); }
  if(rec.hp<=0) kill(rec);
}
// 受击闪红消退（在主循环每帧调用）
function updateFlashes(dt){
  function decay(arr){ for(var i=0;i<arr.length;i++){ var r=arr[i]; if(r.flash>0){ r.flash-=dt; if(r.flash<=0){ r.flash=0; r.g.traverse(function(o){ if(o.material&&o.material.emissive) o.material.emissive.setHex(0x000000); }); } } } }
  decay(soldiers); decay(enemies);
}
function kill(rec){
  if(soldiers.indexOf(rec)>=0) removeFrom(soldiers,rec); else removeFrom(enemies,rec);
  var wasEnemy = rec.g.userData.faction==='red';
  scene.remove(rec.g);
  // 死亡消散：生成残影
  var ghost=rec.g.clone();
  var fadeMats=[];
  ghost.traverse(function(o){ if(o.material){ var m=o.material.clone(); m.transparent=true; m.opacity=0.6; o.material=m; fadeMats.push(m);} });
  ghost.rotation.z=Math.PI/2*0.9; ghost.position.y=0.1;
  scene.add(ghost);
  floaters.push({type:'dissolve',g:ghost,mats:fadeMats,t0:G.time,life:0.5,kind:rec.kind});
  // 若击杀的是敌人则掉金币
  if(wasEnemy){
    dropCoin(rec.g.position);
    AudioFX.kill();
  }
}
function removeFrom(arr,rec){ var i=arr.indexOf(rec); if(i>=0) arr.splice(i,1); }

/* ---------- 金币掉落 & 飞行 HUD 动画 ---------- */
var coinFly=[];
function dropCoin(pos){
  var mesh=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.05,12),
    new THREE.MeshLambertMaterial({color:0xf4c430,emissive:0x332200}));
  mesh.position.set(pos.x,0.4,pos.z);
  mesh.rotation.z=Math.random()*3;
  scene.add(mesh);
  var amount=3+Math.floor(Math.random()*3);
  if(G.time<G.doubleUntil) amount*=2;
  G.coins+=amount;
  AudioFX.coin();
  floaters.push({type:'coin',g:mesh,t0:G.time,life:0.9,pos:mesh.position.clone(),amount:amount});
  // 飞入 HUD
  requestAnimationFrame(flyToHud);
  function flyToHud(){
    var p=mesh.position.clone();
    p.x+=(0-p.x)*0.15; p.y+=(2.5-p.y)*0.15; p.z*=(1-0.15);
    mesh.position.copy(p);
    mesh.scale.multiplyScalar(0.96);
  }
  setTimeout(function(){ scene.remove(mesh); },900);
  updateHUD();
}

/* ---------- 主更新 ---------- */
function findNearestEnemy(pos){
  var best=null,bd=1e9;
  for(var i=0;i<enemies.length;i++){
    var e=enemies[i]; var d=e.g.position.distanceToSquared(pos);
    if(d<bd){bd=d;best=e;}
  }
  return best?{rec:best,d:Math.sqrt(bd)}:null;
}
function findNearestSoldier(pos){
  var best=null,bd=1e9;
  for(var i=0;i<soldiers.length;i++){
    var s=soldiers[i]; var d=s.g.position.distanceToSquared(pos);
    if(d<bd){bd=d;best=s;}
  }
  return best?{rec:best,d:Math.sqrt(bd)}:null;
}

/* 士兵推进 & 攻击 */
function updateSoldiers(dt){
  for(var i=soldiers.length-1;i>=0;i--){
    var s=soldiers[i]; s.atkCd-=dt; s.flash-=dt;
    var enemy=findNearestEnemy(s.g.position);
    var inRange=enemy && enemy.d<=s.range+0.4;
    if(!inRange){
      s.g.position.x+=s.speed*dt;
      // 不越过最前一个敌人，保持战线
      var front=null;
      for(var fi=0;fi<enemies.length;fi++){
        if(enemies[fi].g.position.x>s.g.position.x-0.5 && (!front||enemies[fi].g.position.x<front.g.position.x)) front=enemies[fi];
      }
      if(front && front.g.position.x>s.g.position.x+0.3) s.g.position.x=front.g.position.x-0.3;
      if(s.g.position.x>28) s.g.position.x=28;
    }
    var acting=false;
    if(inRange){
      acting=true;
      s.g.rotation.y=0; // 面向敌(+X)
      if(s.atkCd<=0){
        s.atkCd= s.kind==='archer'?1.1: (s.kind==='cavalry'?0.9:0.8);
        if(s.kind==='archer'){
          var targetPos=enemy.rec.g.position.clone(); targetPos.y+=0.9;
          fireArrow(s.g.position.clone().setY(0.9), targetPos, enemy.rec, s.atk);
          AudioFX.attack();
        } else {
          enemy.rec.hp-=s.atk; enemy.rec.flash=0.1;
          if(s.kind==='cavalry'){ enemy.rec.g.position.x+=0.6; } // 击退
          if(s.kind==='giant'){
            // 小范围震荡：击退周围
            for(var j=0;j<enemies.length;j++){
              var e=enemies[j];
              if(e.g.position.distanceTo(s.g.position)<2.2 && e!==enemy.rec){ e.g.position.x+=0.3; e.flash=0.1; }
            }
          }
          AudioFX.attack();
          if(enemy.rec.hp<=0) kill(enemy.rec);
        }
        s.animAtk=0.25;
      }
    } else {
      s.g.rotation.y=0;
    }
    // 摆臂/行走动画
    s.animT=(s.animT||0)+dt*(acting?8:5);
    if(s.g.userData.arms.l){ s.g.userData.arms.l.rotation.x=Math.sin(s.animT)*0.5; }
    if(s.g.userData.arms.r){ s.g.userData.arms.r.rotation.x=-Math.sin(s.animT)*0.5; }
    if(s.animAtk>0){ s.animAtk-=dt;
      if(s.g.userData.arms.r) s.g.userData.arms.r.rotation.x=-1.4*Math.sin(Math.min(1,s.animAtk/0.25)*Math.PI);
    }
    if(s.g.userData.horseLegs){ for(var h=0;h<s.g.userData.horseLegs.length;h++){ s.g.userData.horseLegs[h].rotation.x=Math.sin(s.animT*1.2)*0.4*(h%2?1:-1);} }
    // 血条更新 + billboard
    s.barFill.scale.x=Math.max(0.02,s.hp/s.maxhp);
    s.barFill.position.x=-0.46*(1-s.hp/s.maxhp)*0.92;
    billboard(s.barBg); billboard(s.barFill);
    // 抵达基地区（左侧）停下防守
    if(s.g.position.x< -5.5) s.g.position.x=-5.5;
  }
}

/* 敌人推进 & 攻击 */
function updateEnemies(dt){
  for(var i=enemies.length-1;i>=0;i--){
    var e=enemies[i]; e.atkCd-=dt; e.flash-=dt;
    var tgt=findNearestSoldier(e.g.position);
    var targetIsBase=false;
    if(!tgt){ targetIsBase=true; }
    else if(tgt.d> e.range+1.5){
      // 目标太远：直冲基地
      targetIsBase=true;
    }
    if(targetIsBase){
      e.g.position.x-=e.speed*dt;
      e.g.rotation.y=Math.PI; // 面向 -X
      e.animT=(e.animT||0)+dt*5;
      if(e.g.position.x< -6.8 && e.atkCd<=0){
        e.atkCd=0.9;
        G.baseHP-=e.atk;
        AudioFX.hit();
        if(G.baseHP<=0){ gameOver(); }
      }
    } else {
      var rec=tgt.rec;
      var dx=rec.g.position.x-e.g.position.x;
      var dz=rec.g.position.z-e.g.position.z;
      var dist=Math.sqrt(dx*dx+dz*dz);
      e.g.rotation.y=Math.atan2(-dx,dz);
      if(dist<=e.range+0.3){
        e.animT=(e.animT||0)+dt*8;
        if(e.atkCd<=0){
          e.atkCd=0.9;
          rec.hp-=e.atk; rec.flash=0.1;
          if(e.range>3){ var tp=rec.g.position.clone(); tp.y+=0.9; fireArrow(e.g.position.clone().setY(0.9),tp,rec,e.atk); }
          AudioFX.attack();
          if(rec.hp<=0) kill(rec);
        }
      } else {
        e.g.position.x+=Math.sign(dx)*e.speed*dt*(0.9);
        e.g.position.z+=Math.sign(dz)*e.speed*dt*0.6;
        e.animT=(e.animT||0)+dt*5;
      }
    }
    // 行走动画
    if(e.g.userData.arms.l) e.g.userData.arms.l.rotation.x=Math.sin(e.animT)*0.4;
    if(e.g.userData.arms.r) e.g.userData.arms.r.rotation.x=-Math.sin(e.animT)*0.4;
    if(e.g.userData.horseLegs){ for(var h=0;h<e.g.userData.horseLegs.length;h++){ e.g.userData.horseLegs[h].rotation.x=Math.sin(e.animT*1.2)*0.4*(h%2?1:-1);} }
    e.barFill.scale.x=Math.max(0.02,e.hp/e.maxhp);
    if(e.barBg) billboard(e.barBg);
    if(e.barFill) billboard(e.barFill);
  }
}

function billboard(m){ /* 让血条面向相机 */ m.quaternion.copy(camera.quaternion); }

/* 消散动画 */
function updateFloaters(dt){
  for(var i=floaters.length-1;i>=0;i--){
    var f=floaters[i]; var age=G.time-f.t0;
    if(f.type==='dissolve'){
      var k=age/f.life;
      for(var m=0;m<f.mats.length;m++) f.mats[m].opacity=0.6*(1-k);
      f.g.position.y+=dt*0.6;
      if(k>=1){ scene.remove(f.g); floaters.splice(i,1); }
    } else if(f.type==='coin'){
      // 简单上浮淡出
      f.g.position.y+=dt*1.2; f.g.rotation.y+=dt*6;
      if(age>f.life){ scene.remove(f.g); floaters.splice(i,1); }
    }
  }
}

/* ---------- 弹道（弓箭） ---------- */
function fireArrow(from,to,target,dmg){
  var mesh=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.05,0.05),new THREE.MeshLambertMaterial({color:0x3a2a1a}));
  mesh.position.copy(from);
  var dist=from.distanceTo(to);
  var fly={g:mesh,from:from.clone(),to:to.clone(),t:0,dur:Math.max(0.3,dist/11),target:target,dmg:dmg};
  scene.add(mesh); projectiles.push(fly);
}
function updateProjectiles(dt){
  for(var i=projectiles.length-1;i>=0;i--){
    var p=projectiles[i]; p.t+=dt;
    var k=p.t/p.dur;
    p.g.position.lerpVectors(p.from,p.to,Math.min(1,k));
    p.g.position.y=Math.sin(Math.min(1,k)*Math.PI)*0.8+0.6; // 抛物线
    if(k>=1){
      var target=p.target;
      if(target && target.hp>0){ damageTarget(target, p.dmg); AudioFX.hit(); } else { p.g.visible=false; }
      scene.remove(p.g); projectiles.splice(i,1);
    }
  }
}

/* ---------- 拉杆动画 ---------- */
function updateLever(dt){
  if(leverAnim.active){
    leverAnim.t+=dt;
    if(leverAnim.phase==='down'){
      leverMachine.pivot.rotation.x=THREE.MathUtils.lerp(-0.5,0.75,Math.min(1,leverAnim.t/0.18));
      if(leverAnim.t>=0.18){ leverAnim.phase='reel'; leverAnim.t=0; }
    } else if(leverAnim.phase==='reel'){
      // 三格转轮滚动
      for(var i=0;i<3;i++){
        var r=leverMachine.reels[i]; r.angle+=dt*(14-i*3);
        r.g.rotation.x=r.angle;
      }
      if(leverAnim.t>0.35 && Math.random()<0.3) AudioFX.reel();
      if(leverAnim.t>=0.55){
        leverAnim.phase='up'; leverAnim.t=0;
        // 定格转轮到结果
        var idx=leverAnim.pendingKind==='infantry'?0:leverAnim.pendingKind==='archer'?1:leverAnim.pendingKind==='cavalry'?2:3;
        for(var j=0;j<3;j++){
          var r2=leverMachine.reels[j];
          var target= j===Math.min(idx,2)? (j*2.1+0.4) : (j*2.1+Math.random()*1.5);
          r2.g.rotation.x= j===2? (idx===3?2.6:target) : target;
        }
      }
    } else if(leverAnim.phase==='up'){
      leverMachine.pivot.rotation.x=THREE.MathUtils.lerp(0.75,-0.5,Math.min(1,leverAnim.t/0.22));
      if(leverAnim.t>=0.22){
        leverAnim.active=false;
        // 出兵
        G.spawnQueue.push(leverAnim.pendingKind);
        updateHUD();
      }
    }
  } else {
    leverMachine.pivot.rotation.x=-0.5+Math.sin(G.time*1.5)*0.03;
  }
  // 基地血条 UI
  updateHUD();
}

/* ---------- 出兵口队列推进 ---------- */
function updateDeploy(dt){
  // 出兵口处最多驻留 3 人，超出等待
  var nearGate=0;
  for(var i=0;i<soldiers.length;i++) if(soldiers[i].g.position.x< -5.0) nearGate++;
  if(nearGate<3 && G.spawnQueue.length>0){
    G.deployCd=(G.deployCd||0)-dt;
    if(G.deployCd<=0){
      G.deployCd=0.5;
      deployNext();
    }
  }
}

/* ---------- 波次调度 ---------- */
function updateWaves(dt){
  if(!G.waveActive){
    // 第一波由 startWave() 在首次交互时开启
    if(G.wave===0) return;
    // 等待开下一波
    if(enemies.length===0 && G.spawnQueue.length===0){
      G.waveIntermit=(G.waveIntermit||0)+dt;
      if(G.waveIntermit>2.2){
        G.waveIntermit=0;
        // 过波奖励
        var reward=20+G.wave*6; if(G.time<G.doubleUntil) reward*=2;
        G.coins+=reward;
        flashReward('过波奖励 +'+reward+' 金币');
        startWave();
      }
    } else { G.waveIntermit=0; }
    return;
  }
  // 生成剩余敌人
  if(G.enemiesLeftToSpawn>0){
    G.spawnTimer-=dt;
    if(G.spawnTimer<=0){
      G.spawnTimer=G.spawnInterval;
      G.enemiesLeftToSpawn--;
      spawnEnemy();
    }
  }
  // 本波清完 → 进入间歇
  if(G.enemiesLeftToSpawn===0 && enemies.length===0){
    G.waveActive=false;
    G.waveIntermit=0;
  }
}

/* ---------- HUD ---------- */
function updateHUD(){
  document.getElementById('coinNum').textContent=Math.max(0,Math.floor(G.coins));
  var bf=document.getElementById('baseBarFill');
  var hpFrac=Math.max(0,G.baseHP/G.baseMaxHP);
  bf.style.width=(hpFrac*100)+'%';
  bf.style.background= hpFrac>0.5 ? 'linear-gradient(90deg,#57d163,#a6f588)' : 'linear-gradient(90deg,#ff5a5a,#ff8a5a)';
  document.getElementById('baseBarText').textContent='基地 '+Math.max(0,Math.ceil(G.baseHP))+'/'+G.baseMaxHP;
  document.getElementById('waveNum').textContent=G.wave||1;
  var lc=document.getElementById('leverCost');
  if(lc) lc.textContent=leverCostNow();
  // 商店按钮
  document.querySelectorAll('.shopItem').forEach(function(el){
    var key=el.getAttribute('data-up');
    el.querySelector('.lv').textContent='Lv.'+G.up[key];
    el.querySelector('.cost').textContent=shopCostText(key);
    var cost=shopCost(key);
    el.classList.toggle('off', G.coins<cost || G.up[key]>=99);
  });
}
function shopCost(key){
  if(key==='lever') return 15*G.up.lever+15;
  if(key==='troop') return 40*Math.pow(1.6,G.up.troop);
  return 30*Math.pow(1.5,G.up.base);
}
function shopCostText(key){
  return Math.round(shopCost(key))+' 金币';
}
function flashCoins(){ var c=document.getElementById('coinBox'); c.style.color='#ff5a5a'; setTimeout(function(){c.style.color='';},400); }
function flashReward(t){ var el=document.getElementById('rewardTip'); el.textContent=t; el.style.opacity=1; clearTimeout(flashReward._t); flashReward._t=setTimeout(function(){el.style.opacity=0;},2200); }

/* ---------- 商店 ---------- */
function buyUpgrade(key){
  var cost=Math.round(shopCost(key));
  if(G.coins<cost){ flashCoins(); return; }
  G.coins-=cost; G.up[key]++;
  if(key==='base'){ G.baseMaxHP+=40; G.baseHP=Math.min(G.baseMaxHP,G.baseHP+40); }
  AudioFX.coin(); updateHUD();
}

/* ---------- 图鉴 ---------- */
function renderCodex(){
  var list=document.getElementById('codexList'); list.innerHTML='';
  ['infantry','archer','cavalry','giant'].forEach(function(k){
    var d=CODEX[k]; var row=document.createElement('div');
    row.className='codexRow'+(d?'':' dim');
    var color=TROOPS[k].color.toString(16).padStart(6,'0');
    row.innerHTML='<div class="sw" style="background:#'+color+'"></div><div><div class="nm">'+TROOPS[k].name+'</div><div class="ct">出场 '+(d?d.n:0)+' 次</div></div>';
    list.appendChild(row);
  });
  document.getElementById('codexBest').textContent=loadBest();
}

/* ---------- 结束 / 复活 ---------- */
var overMask=document.getElementById('overMask');
function gameOver(){
  if(G.over) return; G.over=true; G.running=false;
  document.getElementById('overWave').textContent=G.wave;
  overMask.classList.remove('hidden');
  saveBest(G.wave);
}
function restart(){
  // 清空战场
  soldiers.forEach(function(s){scene.remove(s.g);}); soldiers=[];
  enemies.forEach(function(e){scene.remove(e.g);}); enemies=[];
  projectiles.forEach(function(p){scene.remove(p.g);}); projectiles=[];
  floaters.forEach(function(f){ if(f.g) scene.remove(f.g); }); floaters=[];
  G.over=false; G.running=true; G.wave=0; G.waveActive=false; G.waveIntermit=0;
  G.baseHP=G.baseMaxHP=100; G.coins=60; G.leverCost=10; G.leverPulls=0; G.doubleUntil=0;
  G.up={lever:0,troop:0,base:0}; G.spawnQueue=[];
  overMask.classList.add('hidden');
  startWave();
  updateHUD();
}

/* ---------- 主循环 ---------- */
var lastT=0;
function loop(ts){
  requestAnimationFrame(loop);
  var t=ts/1000; var dt=Math.min(0.05, t-lastT||0.016); lastT=t;
  G.time+=dt;
  if(!G.over){
    updateWaves(dt);
    updateDeploy(dt);
    updateSoldiers(dt);
    updateEnemies(dt);
    updateProjectiles(dt);
    updateFloaters(dt);
    updateFlashes(dt);
  }
  updateLever(dt);
  // 旗帜飘动
  base.flag.rotation.y=Math.sin(G.time*2)*0.2;
  renderer.render(scene,camera);
}

/* ---------- 输入 ---------- */
var leverEl=null;
function attachLeverPress(){
  // 点住拉杆（canvas 下半部右侧 / 拉杆机位置）触发
  var cx=W*0.72, cy=H*0.78;
  var hitX0=W*0.5,hitX1=W,hitY0=H*0.5,hitY1=H;
  function down(ev){
    var x=(ev.touches?ev.touches[0]:ev).clientX, y=(ev.touches?ev.touches[0]:ev).clientY;
    x-=stage.offsetLeft; y-=stage.offsetTop;
    if(x>hitX0&&x<hitX1&&y>hitY0&&y<hitY1){
      try{ AudioFX.init(); AudioFX.startBGM(); }catch(e){ /* 无音频环境静默 */ }
      tryPull(false);
    }
  }
  window.addEventListener('pointerdown',down);
}

/* ---------- UI 绑定 ---------- */
function bindUI(){
  document.getElementById('btnStart').addEventListener('click',function(){
    document.getElementById('startMask').classList.add('hidden');
    if(!G.running){ G.running=true; startWave(); }
  G.waveIntermit=0;
    AudioFX.init(); AudioFX.startBGM(); updateHUD();
  });
  document.getElementById('btnMute').addEventListener('click',function(){
    var m=this._muted=!this._muted; AudioFX.setMuted(m);
    this.textContent=m?'🔇':'🔊';
  });
  document.getElementById('btnShop').addEventListener('click',function(){
    document.getElementById('shopPanel').classList.toggle('open');
  });
  document.querySelectorAll('.shopItem').forEach(function(el){
    el.addEventListener('click',function(){ buyUpgrade(el.getAttribute('data-up')); });
  });
  document.getElementById('btnCodex').addEventListener('click',function(){
    renderCodex(); document.getElementById('codexMask').classList.remove('hidden');
  });
  document.getElementById('codexClose').addEventListener('click',function(){
    document.getElementById('codexMask').classList.add('hidden');
  });
  document.getElementById('btnRestart').addEventListener('click',restart);
  document.getElementById('btnRespawn').addEventListener('click',reviveFromAd);
  // 双金币 / 免费拉杆 按钮（广告位2/3）放在商店面板内
  var extra=document.createElement('div'); extra.className='shopTitle'; extra.textContent='限时强化（广告）';
  var d=document.createElement('button'); d.className='shopItem'; d.innerHTML='<span>双倍金币 60s</span><span class="cost">广告</span>';
  d.addEventListener('click',doubleCoinsFromAd);
  var f=document.createElement('button'); f.className='shopItem'; f.innerHTML='<span>免费拉杆·必出稀有</span><span class="cost">广告</span>';
  f.addEventListener('click',freeLeverFromAd);
  var sp=document.getElementById('shopPanel'); sp.appendChild(extra); sp.appendChild(d); sp.appendChild(f);
  document.getElementById('codexMask').addEventListener('click',function(e){ if(e.target.id==='codexMask') this.classList.add('hidden'); });
  attachLeverPress();
}

/* ---------- 启动 ---------- */
bindUI();
fit();
renderCodex();
updateHUD();
// 拉杆机屏幕加价格标签
var priceTag=document.createElement('div');
priceTag.id='leverCost'; priceTag.style.cssText='position:absolute;right:14px;bottom:170px;background:rgba(10,16,32,.8);border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:6px 10px;color:#ffd76e;font-weight:800;font-size:13px';
priceTag.innerHTML='拉杆 <span id="leverCost">10</span>';
stage.appendChild(priceTag);
requestAnimationFrame(loop);
})();
