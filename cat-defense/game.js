/* ================= 猫猫保卫战 · 3D ================= */
(function(){
'use strict';
/* ---------- 广告位配置占位：真实接广告时填 adSlots 即可，无环境则走演示提示 ---------- */
var MINI_GAME_CONFIG = {
  adSlots: {
    revive:   { enabled: false, /* 接激励视频后 true */ },
    double:   { enabled: false },
    freeLever:{ enabled: false },
    offline:  { enabled: false },
    chapter:  { enabled: false },
    signin:   { enabled: false }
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
camera.position.set(0,16.5,13.5);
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

/* 我方基地：鱼干仓库（左） */
var base=new THREE.Group();
(function(){
  var wallMat=new THREE.MeshLambertMaterial({color:0x9a6b43});   // 木箱棕
  var beamMat=new THREE.MeshLambertMaterial({color:0x7a5230});   // 深木梁
  var b1=new THREE.Mesh(new THREE.BoxGeometry(3,3.4,3),wallMat);
  b1.position.set(0,1.7,0); base.add(b1);
  // 米色箱体
  var crate=new THREE.Mesh(new THREE.BoxGeometry(2.5,2.9,2.5),new THREE.MeshLambertMaterial({color:0xe8d9b0}));
  crate.position.set(0,1.65,0.12); base.add(crate);
  // 两条横木条（模拟仓库箱体）
  var beam1=new THREE.Mesh(new THREE.BoxGeometry(2.9,0.22,2.9),beamMat); beam1.position.set(0,1.0,0.1); base.add(beam1);
  var beam2=new THREE.Mesh(new THREE.BoxGeometry(2.9,0.22,2.9),beamMat); beam2.position.set(0,2.55,0.1); base.add(beam2);
  // 屋顶
  var roof=new THREE.Mesh(new THREE.CylinderGeometry(0,1.9,0.9,4),new THREE.MeshLambertMaterial({color:0x8a5a34}));
  roof.rotation.x=Math.PI/2; roof.rotation.y=Math.PI/4; roof.position.set(0,3.7,0); base.add(roof);
  // 鱼形标志（椭球身＋锥尾）挂在建筑正面顶部
  var fish=new THREE.Group();
  var fbody=new THREE.Mesh(new THREE.SphereGeometry(0.34,14,10),new THREE.MeshLambertMaterial({color:0xf4c430}));
  fbody.scale.set(0.55,0.85,1.4); fish.add(fbody);
  var ftail=new THREE.Mesh(new THREE.ConeGeometry(0.2,0.42,4),new THREE.MeshLambertMaterial({color:0xf4c430}));
  ftail.position.z=0.45; ftail.rotation.x=Math.PI/2; ftail.rotation.y=Math.PI/4; fish.add(ftail);
  var feye=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,8),new THREE.MeshLambertMaterial({color:0x1a1a1a}));
  feye.position.set(0.12,0.1,-0.38); fish.add(feye);
  fish.position.set(0,2.2,1.45); base.add(fish);
  base.fishFlag=fish;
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
// 出猫口（仓库右侧门）
var gateX=-6.4, gateZ=0;
var arch=new THREE.Mesh(new THREE.BoxGeometry(0.5,2.6,3.4),new THREE.MeshLambertMaterial({color:0x5a6884}));
arch.position.set(gateX,1.3,0); arch.rotation.y=Math.PI/2; scene.add(arch);

/* ---------- 单位建模 ---------- */
function makeSoldier(kind,faction){
  // faction: 'blue' 我方猫猫 / 'red' 敌方灰鼠
  var g=new THREE.Group();

  if(faction==='blue'){
    /* ===== 我方猫 ===== */
    var fur = kind==='infantry'?0xf59e42 : kind==='archer'?0xf7ead7 : kind==='cavalry'?0xe8a050 : 0xe07f2e;
    var bodyMat=new THREE.MeshLambertMaterial({color:fur});
    var whiteMat=new THREE.MeshLambertMaterial({color:0xffffff});
    var darkMat=new THREE.MeshLambertMaterial({color:kind==='giant'?0xb35f1f:0xd97a2a});
    var metal=new THREE.MeshLambertMaterial({color:0xcfd6e6});
    var big=0;
    if(kind==='giant'){ g.scale.set(1.8,1.8,1.8); big=1; }

    // 通用猫身：身体椭球＋头＋双耳＋翘尾＋四短腿（前腿挂 arms）
    var bodyGeo=new THREE.SphereGeometry(0.32,14,10); bodyGeo.scale(0.8,0.75,1.25);
    if(big) bodyGeo.scale(1.3,1,1);
    var torso=new THREE.Mesh(bodyGeo,bodyMat); torso.position.y=0.55; g.add(torso);
    var head=new THREE.Mesh(new THREE.SphereGeometry(big?0.37:0.33,14,10),bodyMat); head.position.set(0,big?1.05:0.95,0.22); g.add(head);
    var earGeo=new THREE.ConeGeometry(big?0.15:0.13,0.28,4);
    var earL=new THREE.Mesh(earGeo,bodyMat); earL.position.set(-0.14,big?1.32:1.2,0.18); earL.rotation.z=0.15; g.add(earL);
    var earR=new THREE.Mesh(earGeo,bodyMat); earR.position.set(0.14,big?1.32:1.2,0.18); earR.rotation.z=-0.15; g.add(earR);
    var tail=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.06,big?0.55:0.45,6),bodyMat);
    tail.position.set(0,big?0.75:0.6,-(big?0.45:0.38)); tail.rotation.x=-2.4; g.add(tail);
    var legGeo=new THREE.CylinderGeometry(big?0.08:0.06,big?0.08:0.06,big?0.3:0.26,6);
    [[-0.14,-0.1],[0.14,-0.1]].forEach(function(p){
      var l=new THREE.Mesh(legGeo,darkMat); l.position.set(p[0],0.14,p[1]+0.3); g.add(l);
    });
    var frontGeo=new THREE.CylinderGeometry(big?0.07:0.055,big?0.07:0.055,big?0.3:0.26,6);
    var armL=new THREE.Group(); armL.position.set(-0.16,big?0.6:0.52,0.4);
    var al=new THREE.Mesh(frontGeo,darkMat); al.position.y=-(big?0.16:0.14); armL.add(al); g.add(armL);
    var armR=new THREE.Group(); armR.position.set(0.16,big?0.6:0.52,0.4);
    var ar=new THREE.Mesh(frontGeo,darkMat); ar.position.y=-(big?0.16:0.14); armR.add(ar); g.add(armR);

    // 兵种差异化
    if(kind==='infantry'){
      // 橘猫兵：白胸口＋小鱼干短剑
      var chest=new THREE.Mesh(new THREE.SphereGeometry(big?0.18:0.14,10,8),whiteMat); chest.scale.set(1,1.2,0.6);
      chest.position.set(0,0.55,0.3); g.add(chest);
      var sw=new THREE.Group();
      var blade=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.5,0.1),metal); blade.position.y=0.3; sw.add(blade);
      var tip=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.16,8),metal); tip.position.y=0.62; sw.add(tip);
      var guard=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.05,0.05),darkMat); guard.position.y=0.05; sw.add(guard);
      armR.add(sw); sw.position.y=-0.1; sw.scale.set(1.35,1.35,1.35);
      g.userData.sword=sw;
    } else if(kind==='archer'){
      // 弓箭猫：橘色斑块＋小弓＋箭筒
      var patch=new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),new THREE.MeshLambertMaterial({color:0xf59e42}));
      patch.scale.set(1.3,0.5,1); patch.position.set(0.05,0.72,-0.12); g.add(patch);
      var bow=new THREE.Group();
      var bArc=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.02,8,16,Math.PI*0.8),new THREE.MeshLambertMaterial({color:0x8a5a34}));
      bArc.rotation.z=-Math.PI/2-Math.PI*0.4; bow.add(bArc);
      var bStr=new THREE.Mesh(new THREE.BoxGeometry(0.015,0.4,0.015),metal); bow.add(bStr);
      armR.add(bow); bow.position.set(0.05,-0.05,0.05); bow.scale.set(1.3,1.3,1.3);
      g.userData.bow=bow;
      var quiver=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.3,8),new THREE.MeshLambertMaterial({color:0x6b4a2a}));
      quiver.position.set(-0.1,0.9,-0.3); quiver.rotation.x=0.3; g.add(quiver);
    } else if(kind==='cavalry'){
      // 骑猫骑士：棕色坐骑底座＋猫缩小版坐在上面＋长枪
      var mount=new THREE.Group();
      var mBody=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.4,0.5),new THREE.MeshLambertMaterial({color:0x8a5a34}));
      mBody.position.y=0.75; mount.add(mBody);
      var mNeck=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.4,0.24),new THREE.MeshLambertMaterial({color:0x8a5a34}));
      mNeck.position.set(0.45,0.95,0); mNeck.rotation.z=-0.35; mount.add(mNeck);
      var mHead=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.2,0.26),new THREE.MeshLambertMaterial({color:0x8a5a34}));
      mHead.position.set(0.62,1.1,0); mount.add(mHead);
      var mLegs=[];
      [[0.3,-0.17],[0.3,0.17],[-0.3,-0.17],[-0.3,0.17]].forEach(function(p){
        var l=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.5,0.1),new THREE.MeshLambertMaterial({color:0x8a5a34}));
        l.position.set(p[0],0.25,p[1]); mount.add(l); mLegs.push(l);
      });
      g.userData.horseLegs=mLegs;
      var saddle=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.08,0.4),new THREE.MeshLambertMaterial({color:0x5a3a1e}));
      saddle.position.set(0,0.97,0); mount.add(saddle);
      var rider=new THREE.Group(); rider.scale.set(0.6,0.6,0.6); rider.position.set(0,1.0,0); mount.add(rider);
      var rBody=new THREE.Mesh(new THREE.SphereGeometry(0.3,12,8),bodyMat); rBody.scale.set(0.8,0.75,1.2); rBody.position.y=0.5; rider.add(rBody);
      var rHead=new THREE.Mesh(new THREE.SphereGeometry(0.24,12,8),bodyMat); rHead.position.set(0,0.95,0.2); rider.add(rHead);
      var rEarL=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.18,4),bodyMat); rEarL.position.set(-0.1,1.08,0.16); rider.add(rEarL);
      var rEarR=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.18,4),bodyMat); rEarR.position.set(0.1,1.08,0.16); rider.add(rEarR);
      var rTail=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.04,0.35,6),bodyMat); rTail.position.set(0,0.65,-0.35); rTail.rotation.x=-2.3; rider.add(rTail);
      g.add(mount);
      var lance=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,1.7,8),new THREE.MeshLambertMaterial({color:0xd8c9a0}));
      lance.position.set(0.55,0.7,0.25); lance.rotation.z=Math.PI/2; g.add(lance);
      var lTip=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.14,8),metal); lTip.position.set(1.5,0.7,0.25); lTip.rotation.z=-Math.PI/2; g.add(lTip);
      g.userData.arms={l:armL,r:null};
    } else {
      // 大胖猫：抱大鱼
      var fishW=new THREE.Group();
      var fBody=new THREE.Mesh(new THREE.SphereGeometry(0.3,12,8),new THREE.MeshLambertMaterial({color:0x5a8ad0}));
      fBody.scale.set(0.5,0.7,1.6); fishW.add(fBody);
      var fTail=new THREE.Mesh(new THREE.ConeGeometry(0.18,0.36,4),new THREE.MeshLambertMaterial({color:0x5a8ad0}));
      fTail.position.z=0.5; fTail.rotation.x=Math.PI/2; fTail.rotation.y=Math.PI/4; fishW.add(fTail);
      armR.add(fishW); fishW.position.set(0.1,-0.25,0.3); fishW.rotation.z=0.5;
      g.userData.fish=fishW;
    }
    // 签到皮肤：颜色/配件色块近似实现（厨师帽/绿兜帽/金箍）
    if(typeof SIGN!=='undefined' && SIGN){
      if(kind==='giant' && SIGN.chefSkin){
        var hat=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.2,0.2,10),whiteMat); hat.position.set(0,1.52,0.22); g.add(hat);
        var hatTop=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),whiteMat); hatTop.position.set(0,1.64,0.22); g.add(hatTop);
      }
      if(kind==='archer' && SIGN.robinSkin){
        var hood=new THREE.Mesh(new THREE.ConeGeometry(0.32,0.4,10),new THREE.MeshLambertMaterial({color:0x2e8b3a})); hood.position.set(0,1.18,0.22); g.add(hood);
      }
      if(kind==='infantry' && SIGN.monkeySkin){
        var band=new THREE.Mesh(new THREE.TorusGeometry(0.31,0.05,8,18),new THREE.MeshLambertMaterial({color:0xffd700,emissive:0x443300})); band.position.set(0,1.08,0.22); band.rotation.x=1.25; g.add(band);
      }
    }
    g.userData.arms=g.userData.arms||{l:armL,r:armR};
    g.userData.kind=kind; g.userData.faction=faction;
    return g;
  }

  /* ===== 敌方灰鼠军团 ===== */
  var gray=new THREE.MeshLambertMaterial({color:0x8d8d94});
  var grayDark=new THREE.MeshLambertMaterial({color:0x6a6a72});
  var redEye=new THREE.MeshLambertMaterial({color:0xd03030});
  var scale= kind==='archer'?0.85 : kind==='cavalry'?1.15 : 1;
  g.scale.set(scale,scale,scale);

  var body=new THREE.Mesh(new THREE.SphereGeometry(0.3,12,8),gray); body.scale.set(0.85,0.8,1.3); body.position.y=0.4; g.add(body);
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.22,12,8),gray); head.position.set(0,0.78,0.25); g.add(head);
  // 圆耳（扁球）
  var earL=new THREE.Mesh(new THREE.SphereGeometry(0.1,8,8),grayDark); earL.scale.set(1,0.4,1); earL.position.set(-0.14,0.95,0.12); g.add(earL);
  var earR=new THREE.Mesh(new THREE.SphereGeometry(0.1,8,8),grayDark); earR.scale.set(1,0.4,1); earR.position.set(0.14,0.95,0.12); g.add(earR);
  // 红眼
  var eL=new THREE.Mesh(new THREE.SphereGeometry(0.04,8,8),redEye); eL.position.set(-0.09,0.82,0.4); g.add(eL);
  var eR=new THREE.Mesh(new THREE.SphereGeometry(0.04,8,8),redEye); eR.position.set(0.09,0.82,0.4); g.add(eR);
  // 长尾（向后拖）
  var tail=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.04,0.7,6),gray);
  tail.position.set(0,0.42,-0.42); tail.rotation.x=2.75; g.add(tail);
  // 四条短腿（前腿挂 arms）
  var legGeo=new THREE.CylinderGeometry(0.05,0.05,0.24,6);
  [[-0.14,-0.1],[0.14,-0.1]].forEach(function(p){
    var l=new THREE.Mesh(legGeo,grayDark); l.position.set(p[0],0.13,p[1]-0.15); g.add(l);
  });
  var frontGeo=new THREE.CylinderGeometry(0.05,0.05,0.24,6);
  var armL=new THREE.Group(); armL.position.set(-0.15,0.42,0.32);
  var al=new THREE.Mesh(frontGeo,grayDark); al.position.y=-0.13; armL.add(al); g.add(armL);
  var armR=new THREE.Group(); armR.position.set(0.15,0.42,0.32);
  var ar=new THREE.Mesh(frontGeo,grayDark); ar.position.y=-0.13; armR.add(ar); g.add(armR);
  g.userData.arms={l:armL,r:armR};

  // 按 kind 区分
  if(kind==='cavalry'){
    var mount=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.3,0.5),new THREE.MeshLambertMaterial({color:0x6a5a44}));
    mount.position.set(0,0.28,-0.1); g.add(mount);
  } else if(kind==='archer'){
    var bow=new THREE.Group();
    var bArc=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.02,8,16,Math.PI*0.8),new THREE.MeshLambertMaterial({color:0x444444}));
    bArc.rotation.z=-Math.PI/2-Math.PI*0.4; bow.add(bArc);
    armR.add(bow); bow.position.set(0,-0.1,0.05);
    g.userData.bow=bow;
  }
  g.userData.kind=kind; g.userData.faction=faction;
  return g;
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
    g.gain.setValueAtTime(0.0001,now()); g.gain.exponentialRampToValueAtTime(vol||0.15,now()+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001,now()+dur);
    o.connect(g); g.connect(master); o.start(now()); o.stop(now()+dur+0.02);
  }
  function pluck(freq,vol){
    if(!ctx||muted) return;
    var o=ctx.createOscillator(), g=ctx.createGain(), f=ctx.createBiquadFilter();
    o.type='triangle'; o.frequency.setValueAtTime(freq,now());
    f.type='lowpass'; f.frequency.setValueAtTime(1800,now());
    g.gain.setValueAtTime(vol||0.12,now()); g.gain.exponentialRampToValueAtTime(0.0001,now()+0.5);
    o.connect(f); f.connect(g); g.connect(master); o.start(now()); o.stop(now()+0.55);
  }
  function noise(dur,vol,hp){
    if(!ctx||muted) return;
    var n=ctx.createBufferSource(), buf=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate);
    var d=buf.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    n.buffer=buf; var g=ctx.createGain(), f=ctx.createBiquadFilter();
    f.type=hp?'highpass':'lowpass'; f.frequency.value=hp?3000:800;
    g.gain.setValueAtTime(vol||0.1,now()); g.gain.exponentialRampToValueAtTime(0.0001,now()+dur);
    n.connect(f); f.connect(g); g.connect(master); n.start(now()); n.stop(now()+dur);
  }
  var PENTA=[261.63,293.66,329.63,392.00,440.00];
  var melody=[0,2,4,3,2,4,1,3,0,2,4,1,0,2,3,1, 0,2,4,5,4,3,2,1,0,-1,-1,-1];
  function bgmNote(){
    if(!ctx||muted) return;
    bgmStep++;
    var idx=melody[bgmStep%melody.length];
    if(idx<0) return;
    var f=PENTA[idx];
    if(!f) return;
    if(bgmStep%8===0) pluck(f/2,0.05);
    pluck(f,0.07);
  }
  return {
    init:function(){ ensure(); if(ctx.state==='suspended') ctx.resume(); },
    clickLever:function(){ blip(180,0.06,'square',0.12,90); noise(0.05,0.06,true); },
    reel:function(){ blip(520,0.04,'square',0.05,640); },
    fanfare:function(){
      if(!ctx||muted) return;
      var t=now();
      [[440,0],[523,0.1],[659,0.2],[880,0.3]].forEach(function(x){
        var o=ctx.createOscillator(),g2=ctx.createGain();
        o.type='sawtooth'; o.frequency.setValueAtTime(x[0],t+x[1]);
        g2.gain.setValueAtTime(0.0001,t+x[1]);
        g2.gain.exponentialRampToValueAtTime(0.09,t+x[1]+0.05);
        g2.gain.exponentialRampToValueAtTime(0.0001,t+x[1]+0.35);
        o.connect(g2); g2.connect(master); o.start(t+x[1]); o.stop(t+x[1]+0.4);
      });
    },
    attack:function(){ blip(300,0.05,'square',0.06,180); },
    hit:function(){ noise(0.08,0.1,false); blip(120,0.08,'sine',0.08,60); },
    kill:function(){ blip(520,0.1,'triangle',0.1,140); noise(0.1,0.08,true); },
    coin:function(){ blip(880,0.08,'sine',0.07,1320); },
    wave:function(){ [392,523,659,784].forEach(function(f,i){setTimeout(function(){pluck(f,0.09);},i*90);}); },
    merge:function(){ blip(600,0.15,'sine',0.1,900); blip(800,0.2,'triangle',0.08,1200); },
    ratchet:function(){
      if(!ctx||muted) return;
      for(var i=0;i<6;i++){ (function(k){ setTimeout(function(){ noise(0.03,0.05,true); blip(220+Math.random()*60,0.03,'square',0.05,160); },k*55); })(i); }
    },
    bell:function(){
      if(!ctx||muted) return;
      [1568,2093,2637].forEach(function(f,i){
        var o=ctx.createOscillator(), g=ctx.createGain();
        o.type='sine'; o.frequency.setValueAtTime(f,now());
        g.gain.setValueAtTime(0.0001,now());
        g.gain.exponentialRampToValueAtTime(0.06/(i+1),now()+0.01);
        g.gain.exponentialRampToValueAtTime(0.0001,now()+0.7);
        o.connect(g); g.connect(master); o.start(now()); o.stop(now()+0.75);
      });
    },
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
  leverCost:10, leverPulls:0, chapterPulls:0,
  buffUntil:0, chapterPause:false, spawnedThisWave:0, bossSpawned:false,
  freePulls:0, pendingChapterReward:0,
  guide:{active:false,t:0,pulls:0,merged:false},
  up:{lever:0,troop:0,base:0},
  doubleUntil:0,
  spawnQueue:[], // 出猫口等待列队
  time:0
};
var BEST_KEY='lt_best_wave', CODEX_KEY='lt_codex';
function loadBest(){ try{return parseInt(localStorage.getItem(BEST_KEY)||'0',10)||0;}catch(e){return 0;} }
function saveBest(w){ if(w>loadBest()){try{localStorage.setItem(BEST_KEY,''+w);}catch(e){} } }
function loadCodex(){ try{return JSON.parse(localStorage.getItem(CODEX_KEY)||'{}');}catch(e){return {};} }
var CODEX=loadCodex();
function saveCodex(){ try{localStorage.setItem(CODEX_KEY,JSON.stringify(CODEX));}catch(e){} }

/* ---------- 章节工具 ---------- */
function chapterOf(w){ return Math.floor((Math.max(1,w)-1)/10)+1; }
function waveInChapter(w){ return ((Math.max(1,w)-1)%10)+1; }
function chapterCoinMult(ch){ return Math.pow(5,ch-1); }
function chapterBasePrice(ch){ return Math.round(10*Math.pow(5,ch-1)); }

/* ---------- 通用提示 / 模拟广告 ---------- */
function showToast(msg){
  var t=document.getElementById('toast'); if(!t) return;
  t.textContent=msg; t.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t=setTimeout(function(){ t.classList.add('hidden'); },2400);
}
function showFloatText(pos,txt,color){
  var cnv=document.createElement('canvas'); cnv.width=320; cnv.height=64;
  var c2d=cnv.getContext('2d');
  c2d.font='bold 28px sans-serif'; c2d.textAlign='center'; c2d.textBaseline='middle';
  c2d.lineWidth=5; c2d.strokeStyle='#000000'; c2d.strokeText(txt,160,32);
  c2d.fillStyle=color||'#ffd700'; c2d.fillText(txt,160,32);
  var tex=new THREE.CanvasTexture(cnv);
  var spr=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));
  spr.position.set(pos.x,(pos.y||0)+2.6,pos.z);
  spr.scale.set(2.4,0.48,1);
  scene.add(spr);
  floaters.push({type:'text',g:spr,t0:G.time,life:1.0});
}
function simulateAd(btn,slot,done){
  if(!btn||btn.disabled) return;
  btn.disabled=true;
  var orig=btn.textContent; var left=3;
  btn.textContent='广告播放中… '+left+'s';
  var iv=setInterval(function(){
    left--;
    if(left>0){ btn.textContent='广告播放中… '+left+'s'; }
    else{ clearInterval(iv); btn.textContent=orig; btn.disabled=false; adReward(slot,'模拟广告完成'); done(); }
  },1000);
}

/* ---------- 七日签到：喵星补给站 ---------- */
var SIGN_KEY='cd_signin';
var SIGN_REWARDS=[
  {day:1,label:'500金币+单抽券×2'},
  {day:2,label:'黄金拉杆外观'},
  {day:3,label:'大胖猫厨师长皮肤'},
  {day:4,label:'1500金币+猫爪道具×2'},
  {day:5,label:'弓箭猫罗宾汉皮肤'},
  {day:6,label:'3000金币+离线上限+1h'},
  {day:7,label:'齐天大圣橘猫皮肤'}
];
function todayStr(){ var d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function loadSign(){
  try{ var s=JSON.parse(localStorage.getItem(SIGN_KEY)||'null'); if(s&&s.claimedDays) return s; }catch(e){}
  return {claimedDays:[],lastClaim:'',freePulls:0,paws:0,goldenLever:false,chefSkin:false,robinSkin:false,monkeySkin:false,offlineBonusMin:0};
}
var SIGN=loadSign();
function saveSign(){ try{ localStorage.setItem(SIGN_KEY,JSON.stringify(SIGN)); }catch(e){} }
function canClaimToday(){ return SIGN.lastClaim!==todayStr(); }
function missedDay(){
  if(!SIGN.lastClaim||SIGN.claimedDays.length===0) return false;
  if(!canClaimToday()) return false;
  var last=new Date(SIGN.lastClaim.replace(/-/g,'/'));
  var today=new Date(todayStr().replace(/-/g,'/'));
  return Math.round((today-last)/86400000)>1;
}
function syncSignToGame(){ G.freePulls=SIGN.freePulls; updatePawBtn(); }
function applySignReward(idx,times){
  times=times||1;
  if(idx===0){ G.coins+=500*times; SIGN.freePulls+=2*times; }
  else if(idx===1){ SIGN.goldenLever=true; applyGoldenLever(); }
  else if(idx===2){ SIGN.chefSkin=true; }
  else if(idx===3){ G.coins+=1500*times; SIGN.paws+=2*times; }
  else if(idx===4){ SIGN.robinSkin=true; }
  else if(idx===5){ G.coins+=3000*times; SIGN.offlineBonusMin+=60*times; }
  else if(idx===6){ SIGN.monkeySkin=true; }
  saveSign(); syncSignToGame(); updateHUD(); renderSignin();
}
function claimSignin(doubleIt){
  if(!canClaimToday()){ showToast('今天已经领过啦，明天再来'); renderSignin(); return; }
  if(SIGN.claimedDays.length>=7) SIGN.claimedDays=[];
  var idx=SIGN.claimedDays.length;
  SIGN.claimedDays.push(idx);
  SIGN.lastClaim=todayStr();
  saveSign();
  applySignReward(idx,doubleIt?2:1);
  AudioFX.bell();
  showToast('补给领取：'+SIGN_REWARDS[idx].label+(doubleIt?' ×2':''));
}
function makeupSignin(){
  if(SIGN.claimedDays.length>=7) SIGN.claimedDays=[];
  var idx=SIGN.claimedDays.length;
  SIGN.claimedDays.push(idx);
  SIGN.lastClaim=todayStr();
  saveSign();
  applySignReward(idx,1);
  showToast('补签成功：'+SIGN_REWARDS[idx].label);
}
function renderSignin(){
  var list=document.getElementById('signinList'); if(!list) return;
  list.innerHTML='';
  var claimed=SIGN.claimedDays.length;
  for(var i=0;i<7;i++){
    var cell=document.createElement('div');
    var st= i<claimed?'done':(i===claimed?'now':'lock');
    cell.className='signinCell '+st;
    var ss= st==='done'?'✔ 已领取':(st==='now'?(canClaimToday()?'可领取':'今日已领'):'未解锁');
    cell.innerHTML='<div class="sd">第 '+(i+1)+' 天</div><div class="sr">'+SIGN_REWARDS[i].label+'</div><div class="ss">'+ss+'</div>';
    list.appendChild(cell);
  }
  var mk=document.getElementById('btnSignMakeup');
  if(mk) mk.style.display=missedDay()?'block':'none';
  var cb=document.getElementById('btnSignClaim');
  if(cb) cb.disabled=!canClaimToday();
}
function applyGoldenLever(){
  leverMachine.traverse(function(o){
    if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&Math.abs(o.position.y-1.4)<0.01){ o.material.color.setHex(0xc9a227); }
  });
  if(leverKnob) leverKnob.material.color.setHex(0xffd700);
}
function updatePawBtn(){
  var b=document.getElementById('btnPaw'); if(!b) return;
  b.style.display=SIGN.paws>0?'block':'none';
  b.textContent='🐾 全屏猫爪 ×'+SIGN.paws;
}
function usePaw(){
  if(SIGN.paws<=0||G.over) return;
  SIGN.paws--; saveSign(); updatePawBtn();
  var list=enemies.slice();
  for(var i=0;i<list.length;i++){ damageTarget(list[i], list[i].maxhp*0.5); }
  showToast('🐾 猫爪横扫全场！');
  AudioFX.fanfare();
}

var TROOPS={
  infantry:{name:'橘猫兵',hp:34,atk:9,range:1.7,speed:2.4,color:0xf59e42,weight:50},
  archer:  {name:'弓箭猫',hp:24,atk:12,range:9.5,speed:2.2,color:0xf7ead7,weight:28},
  cavalry: {name:'骑猫骑士',hp:52,atk:14,range:1.9,speed:3.6,color:0xe8a050,weight:15},
  giant:   {name:'大胖猫',hp:170,atk:30,range:2.4,speed:1.5,color:0xe07f2e,weight:7}
};
var ENEMY_TYPES=[
  {name:'灰鼠兵',hp:22,atk:6,speed:1.5,range:1.4},
  {name:'灰鼠射手',hp:16,atk:7,speed:1.3,range:7.5},
  {name:'灰鼠骑兵',hp:38,atk:9,speed:2.4,range:1.5}
];

var soldiers=[], enemies=[], projectiles=[], floaters=[];
var spawnX=14;

function troopStatMult(){ return 1+0.2*G.up.troop; }
function leverPriceNow(){
  var c=chapterBasePrice(chapterOf(G.wave||1))*Math.pow(1.1,G.chapterPulls);
  if(G.up.lever>0) c*=Math.max(0.1,1-0.15*G.up.lever);
  return Math.round(c);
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
function rollRare(){
  return Math.random()< (TROOPS.cavalry.weight/(TROOPS.cavalry.weight+TROOPS.giant.weight)) ? 'cavalry':'giant';
}

/* ---------- 出猫 ---------- */
function makeTierBadge(tier){
  var cnv=document.createElement('canvas'); cnv.width=128; cnv.height=48;
  var c2d=cnv.getContext('2d');
  c2d.font='bold 30px sans-serif'; c2d.textAlign='center'; c2d.textBaseline='middle';
  var stars='★'.repeat(tier);
  c2d.lineWidth=6; c2d.strokeStyle='#000000'; c2d.strokeText(stars,64,24);
  c2d.fillStyle='#ffd700'; c2d.fillText(stars,64,24);
  var tex=new THREE.CanvasTexture(cnv);
  var spr=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));
  spr.scale.set(0.9,0.3,1);
  spr.position.y=2.55;
  return spr;
}

function spawnSoldier(kind, tier, opts){
  tier=tier||1;
  var s=makeSoldier(kind,'blue');
  s.position.set(gateX,0, (Math.random()-0.5)*2.4);
  s.rotation.y=0; // 面向 +X
  var st=TROOPS[kind];
  var tierMult=1+0.6*(tier-1);
  var mult=troopStatMult()*tierMult;
  var hpMult=mult*(SIGN.chefSkin?1.05:1);
  var rec={g:s,kind:kind,tier:tier,hp:st.hp*hpMult,maxhp:st.hp*hpMult,atk:st.atk*mult,range:st.range,speed:st.speed,
    state:'move',atkCd:0,flash:0,bobT:Math.random()*6,
    targetScale:s.scale.y, targetScaleX:s.scale.x, targetScaleZ:s.scale.z, spawnT:0};
  // 体型缩放（giant 本身已 scale=1.8，在其基础上再乘）
  if(tier>1){
    var ts=Math.pow(1.25,tier-1);
    s.scale.multiplyScalar(ts);
    rec.targetScale=s.scale.y;
    rec.targetScaleX=s.scale.x;
    rec.targetScaleZ=s.scale.z;
  }
  // 合成弹跳
  if(opts&&opts.bounce){
    rec.spawnT=0;
    s.scale.multiplyScalar(0.4);
  }
  // 头顶星标
  var badge=makeTierBadge(tier);
  s.add(badge);
  rec.badge=badge;
  // 脚底专属色环（兵种辨识）
  if(kind==='infantry'){
    var ringI=new THREE.Mesh(new THREE.RingGeometry(0.4,0.56,24),new THREE.MeshBasicMaterial({color:0xff8c3a,side:THREE.DoubleSide}));
    ringI.rotation.x=-Math.PI/2; ringI.position.y=0.03; s.add(ringI);
  } else if(kind==='archer'){
    for(var ri=0;ri<8;ri++){
      var seg=new THREE.Mesh(new THREE.RingGeometry(0.42,0.54,4,1,ri*(Math.PI/4),Math.PI/7),new THREE.MeshBasicMaterial({color:0x2ecc71,side:THREE.DoubleSide}));
      seg.rotation.x=-Math.PI/2; seg.position.y=0.03; s.add(seg);
    }
  } else if(kind==='cavalry'){
    var ringC=new THREE.Mesh(new THREE.RingGeometry(0.46,0.6,24),new THREE.MeshBasicMaterial({color:0x3aa0ff,side:THREE.DoubleSide}));
    ringC.rotation.x=-Math.PI/2; ringC.position.y=0.03; s.add(ringC);
    var tri=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.34,3),new THREE.MeshBasicMaterial({color:0x3aa0ff}));
    tri.rotation.z=-Math.PI/2; tri.scale.set(1,1,0.3); tri.position.set(0.78,0.05,0); s.add(tri);
  } else {
    var ringG=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.68,0.12,8),new THREE.MeshLambertMaterial({color:0x5b2a86}));
    ringG.position.y=0.06; s.add(ringG);
  }
  // 阶数区隔：2 阶红披风色块；3 阶皇冠 + 金粒子环绕
  if(tier>=2){
    var cape=new THREE.Mesh(new THREE.BoxGeometry(0.52,0.55,0.07),new THREE.MeshLambertMaterial({color:0xd23b3b}));
    cape.position.set(0,0.78,-0.36); cape.rotation.x=0.25; s.add(cape);
  }
  if(tier>=3){
    var crown=new THREE.Group();
    var cb2=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.23,0.14,8),new THREE.MeshLambertMaterial({color:0xffd700,emissive:0x443300})); crown.add(cb2);
    for(var ci=0;ci<4;ci++){
      var spike=new THREE.Mesh(new THREE.ConeGeometry(0.05,0.14,4),new THREE.MeshLambertMaterial({color:0xffd700}));
      var ang=ci*Math.PI/2; spike.position.set(Math.cos(ang)*0.16,0.13,Math.sin(ang)*0.16); crown.add(spike);
    }
    crown.position.set(0,(kind==='giant'?1.52:1.34),0.22); s.add(crown);
    var oring=new THREE.Group();
    for(var oi=0;oi<6;oi++){
      var orb=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),new THREE.MeshBasicMaterial({color:0xffd700}));
      var oa=oi*Math.PI/3; orb.position.set(Math.cos(oa)*0.55,0.5,Math.sin(oa)*0.55); oring.add(orb);
    }
    s.add(oring); rec.fxRing=oring;
  }
  // 血条
  var barBg=new THREE.Mesh(new THREE.PlaneGeometry(1.0,0.14),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.5,side:THREE.DoubleSide}));
  var barFill=new THREE.Mesh(new THREE.PlaneGeometry(0.92,0.09),new THREE.MeshBasicMaterial({color:0x57d163,side:THREE.DoubleSide}));
  barBg.position.y=2.15; barFill.position.set(0,2.15,0.02); s.add(barBg); s.add(barFill);
  rec.barBg=barBg; rec.barFill=barFill;
  scene.add(s); soldiers.push(rec);
  // 图鉴
  var key=kind+'_'+tier;
  if(!CODEX[key]) CODEX[key]={n:0}; CODEX[key].n++; saveCodex();
  AudioFX.fanfare();
  return rec;
}

/* 合成弹跳动画 */
function updateMergeBounce(){
  for(var i=0;i<soldiers.length;i++){
    var s=soldiers[i];
    if(s.spawnT>0 && s.spawnT<0.35){
      s.spawnT+=1/60;
      var k=Math.min(1,s.spawnT/0.35);
      var f=0.4+0.6*k;
      s.g.scale.set(
        (s.targetScaleX||s.targetScale)*f,
        s.targetScale*f,
        (s.targetScaleZ||s.targetScale)*f
      );
    }
  }
}
function deployNext(){
  if(G.spawnQueue.length===0) return false;
  var item=G.spawnQueue.shift();
  spawnSoldier(item.kind, item.tier||1);
  return true;
}

/* ---------- 自动合成 ---------- */
var mergeTimer=0;
function tryMerge(){
  if(soldiers.length<2) return;
  var groups={};
  for(var i=0;i<soldiers.length;i++){
    var s=soldiers[i];
    if(s.tier>=3) continue;
    var key=s.kind+'_'+s.tier;
    if(!groups[key]) groups[key]=[];
    groups[key].push(s);
  }
  for(var k in groups){
    var g=groups[k];
    if(g.length<2) continue;
    // 取距离最近的两只
    var bestPair=null, bestD=1e9;
    for(var a=0;a<g.length;a++){
      for(var b=a+1;b<g.length;b++){
        var d=g[a].g.position.distanceToSquared(g[b].g.position);
        if(d<bestD){ bestD=d; bestPair=[g[a],g[b]]; }
      }
    }
    if(!bestPair) continue;
    var A=bestPair[0], B=bestPair[1];
    // 从场景移除两只
    scene.remove(A.g); scene.remove(B.g);
    removeFrom(soldiers,A); removeFrom(soldiers,B);
    // 中点
    var mid=A.g.position.clone().add(B.g.position).multiplyScalar(0.5);
    var newTier=A.tier+1;
    var newRec=spawnSoldier(A.kind, newTier, {bounce:true});
    newRec.g.position.copy(mid);
    // 新单位 hp 按 B 的比例 × 新 maxhp
    var ratio=B.hp/B.maxhp;
    newRec.hp=Math.round(newRec.maxhp*ratio);
    // 飘字 + 金光粒子 + 铃铛
    showMergeText(mid,newTier);
    for(var pi=0;pi<10;pi++){
      var pm=new THREE.Mesh(new THREE.SphereGeometry(0.06,6,6),new THREE.MeshBasicMaterial({color:0xffd700}));
      pm.position.copy(mid); pm.position.y+=1;
      scene.add(pm);
      floaters.push({type:'particle',g:pm,t0:G.time,life:0.6,vx:(Math.random()-0.5)*2.4,vy:1.5+Math.random()*1.5,vz:(Math.random()-0.5)*2.4});
    }
    AudioFX.merge(); AudioFX.bell();
    if(G.guide.active&&!G.guide.merged){
      G.guide.merged=true;
      showToast('✨ 合成成功！同猫同阶自动升阶，战力大涨！');
      setTimeout(endGuide,2500);
    }
    // 图鉴已在新 spawnSoldier 里记录
    return; // 一帧只合成一次
  }
}
function showMergeText(pos,tier){
  showFloatText(pos,'合成 ★'+tier+'!','#ffd700');
}

/* ---------- 拉杆交互 ---------- */
var leverAnim={active:false,t:0,phase:'idle',pendingKind:null,freeRoll:false,pendingList:[]};
function tryPull(freeRare){
  if(G.over||G.chapterPause) return;
  var useCoupon=false;
  var cost=freeRare?0:leverPriceNow();
  if(!freeRare&&G.freePulls>0){ useCoupon=true; cost=0; }
  if(G.coins<cost){ flashCoins(); return; }
  G.coins-=cost;
  if(useCoupon){ G.freePulls--; SIGN.freePulls=G.freePulls; saveSign(); }
  G.leverPulls++; G.chapterPulls++;
  var hint=document.getElementById('hintTip');
  if(hint&&!G.guide.active) hint.style.display='none';
  var rolled;
  if(G.guide.active){
    var script=['infantry','infantry','archer'];
    rolled= script[G.guide.pulls]||rollTrop();
    G.guide.pulls++;
    if(hint&&G.guide.pulls===1) hint.textContent='再抽一只橘猫兵，两只一样的会自动合成！';
    else if(hint&&G.guide.pulls>=2) hint.textContent='继续抽猫，守住鱼干仓库！';
  }
  else if(freeRare){ rolled=rollRare(); }
  else { rolled=rollTrop(); }
  leverAnim.freeRoll=freeRare;
  if(leverAnim.active){ leverAnim.pendingList.push(rolled); }
  else { leverAnim.pendingKind=rolled; leverAnim.active=true; leverAnim.t=0; leverAnim.phase='down'; }
  AudioFX.clickLever(); AudioFX.ratchet();
  updateHUD();
}
function freeLeverFromAd(){ adReward('freeLever','免费抽 · 必出稀有（骑猫骑士以上）'); tryPull(true); }
function doubleCoinsFromAd(){ adReward('double','双倍金币 60 秒'); G.doubleUntil=G.time+60; }
function reviveFromAd(){
  adReward('revive','复活：仓库回 50% 血继续本波');
  G.baseHP=Math.round(G.baseMaxHP*0.5);
  G.over=false; overMask.classList.add('hidden');
  G.running=true;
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
  G.spawnedThisWave=0; G.bossSpawned=false;
  if(waveInChapter(G.wave)===1) G.chapterPulls=0;
  if(waveInChapter(G.wave)===10) G.enemiesLeftToSpawn=6;
  G.spawnInterval=c.interval;
  G.waveActive=true; G.spawnTimer=1.0;
  document.getElementById('waveNum').textContent=G.wave;
  AudioFX.wave();
  saveBest(G.wave);
}
function makeElite(rec,g){
  rec.hp*=4; rec.maxhp*=4; rec.atk=Math.round(rec.atk*1.5); rec.speed*=1.35; rec.elite=true;
  g.scale.multiplyScalar(1.3);
  var ring=new THREE.Mesh(new THREE.RingGeometry(0.42,0.58,20),new THREE.MeshBasicMaterial({color:0xffd700,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2; ring.position.y=0.03; g.add(ring);
}
function makeBoss(rec,g){
  rec.hp*=22; rec.maxhp*=22; rec.atk*=3; rec.speed*=0.75; rec.boss=true;
  g.scale.multiplyScalar(2.1);
  var crown=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.24,0.16,8),new THREE.MeshLambertMaterial({color:0xffd700,emissive:0x443300}));
  crown.position.set(0,1.08,0.25); g.add(crown);
  var cape=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.8,0.08),new THREE.MeshLambertMaterial({color:0x7a1020}));
  cape.position.set(0,0.55,-0.42); cape.rotation.x=0.2; g.add(cape);
}
function spawnEnemy(){
  var c=waveConfig(G.wave);
  var t=ENEMY_TYPES[Math.floor(Math.random()*Math.min(ENEMY_TYPES.length,1+Math.floor(G.wave/2)))];
  var kindMap={0:'infantry',1:'archer',2:'cavalry'};
  var m=makeSoldier(kindMap[ENEMY_TYPES.indexOf(t)],'red');
  // 波次加深：压暗敌方颜色（material 每次 new，不共享，直接改）
  var darken=(1-Math.min(0.45,G.wave*0.02));
  m.traverse(function(o){
    if(o.isMesh && o.material && o.material.color){
      o.material.color.multiplyScalar(darken);
    }
  });
  m.position.set(spawnX+(Math.random()-0.5)*2,0,(Math.random()-0.5)*5);
  m.rotation.y=Math.PI; // 面向 -X
  var rec={g:m,kind:t.name,hp:t.hp*c.hpMul,maxhp:t.hp*c.hpMul,atk:t.atk*c.atkMul,speed:t.speed*c.speedMul,range:t.range,
    atkCd:0,flash:0,bobT:Math.random()*6,barBg:null,barFill:null};
  G.spawnedThisWave++;
  var wicNow=waveInChapter(G.wave);
  if(wicNow===10 && !G.bossSpawned){ G.bossSpawned=true; makeBoss(rec,m); }
  else if(wicNow===5 && G.spawnedThisWave%3===1){ makeElite(rec,m); }
  var barBg=new THREE.Mesh(new THREE.PlaneGeometry(1.0,0.14),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.5,side:THREE.DoubleSide}));
  var barFill=new THREE.Mesh(new THREE.PlaneGeometry(0.92,0.09),new THREE.MeshBasicMaterial({color:0xff5a5a,side:THREE.DoubleSide}));
  barBg.position.y=2.0; barFill.position.set(0,2.0,0.02); m.add(barBg); m.add(barFill); rec.barBg=barBg; rec.barFill=barFill;
  scene.add(m); enemies.push(rec);
}
function damageTarget(rec,amount,from){
  rec.hp-=amount; rec.flash=0.12;
  if(rec.hp<=0) kill(rec);
}
function updateFlashes(dt){
  function decay(arr){
    for(var i=0;i<arr.length;i++){
      var r=arr[i];
      if(r.flash>0){
        r.flash-=dt;
        var hex=r.flash>0?0x555555:0x000000;
        r.g.traverse(function(o){ if(o.material&&o.material.emissive) o.material.emissive.setHex(hex); });
        if(r.flash<0) r.flash=0;
      }
    }
  }
  decay(soldiers); decay(enemies);
}
function kill(rec){
  if(soldiers.indexOf(rec)>=0) removeFrom(soldiers,rec); else removeFrom(enemies,rec);
  var wasEnemy = rec.g.userData.faction==='red';
  scene.remove(rec.g);
  var ghost=rec.g.clone();
  var fadeMats=[];
  ghost.traverse(function(o){ if(o.material){ var m=o.material.clone(); m.transparent=true; m.opacity=0.6; o.material=m; fadeMats.push(m);} });
  ghost.rotation.z=Math.PI/2*0.9; ghost.position.y=0.1;
  scene.add(ghost);
  floaters.push({type:'dissolve',g:ghost,mats:fadeMats,t0:G.time,life:0.5,kind:rec.kind});
  if(wasEnemy){
    if(rec.elite){ G.buffUntil=G.time+10; showFloatText(rec.g.position,'攻速+50%!','#ffd76e'); }
    if(rec.boss){ var bb=50*chapterCoinMult(chapterOf(G.wave)); G.coins+=bb; showFloatText(rec.g.position,'击杀鼠王 +'+bb,'#ffd76e'); updateHUD(); }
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
  var amount=(3+Math.floor(Math.random()*3))*chapterCoinMult(chapterOf(G.wave));
  if(G.time<G.doubleUntil) amount*=2;
  G.coins+=amount;
  AudioFX.coin();
  floaters.push({type:'coin',g:mesh,t0:G.time,life:0.9,pos:mesh.position.clone(),amount:amount});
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

function updateSoldiers(dt){
  for(var i=soldiers.length-1;i>=0;i--){
    var s=soldiers[i]; s.atkCd-=dt; s.flash-=dt;
    var enemy=findNearestEnemy(s.g.position);
    var inRange=enemy && enemy.d<=s.range+0.4;
    if(!inRange){
      s.g.position.x+=s.speed*dt;
      var front=null;
      for(var fi=0;fi<enemies.length;fi++){
        if(enemies[fi].g.position.x>s.g.position.x-0.5 && (!front||enemies[fi].g.position.x<front.g.position.x)) front=enemies[fi];
      }
      if(front && s.g.position.x>front.g.position.x-0.3) s.g.position.x=front.g.position.x-0.3;
      if(s.g.position.x>28) s.g.position.x=28;
    }
    var acting=false;
    if(inRange){
      acting=true;
      s.g.rotation.y=0;
      if(s.atkCd<=0){
        s.atkCd= (s.kind==='archer'?1.1: (s.kind==='cavalry'?0.9:0.8))*(G.time<G.buffUntil?0.67:1);
        if(s.kind==='archer'){
          var targetPos=enemy.rec.g.position.clone(); targetPos.y+=0.9;
          var aDmg=s.atk; if(SIGN.robinSkin&&Math.random()<0.05) aDmg*=3;
          fireArrow(s.g.position.clone().setY(0.9), targetPos, enemy.rec, aDmg);
          AudioFX.attack();
        } else {
          enemy.rec.hp-=s.atk; enemy.rec.flash=0.1;
          if(s.kind==='infantry'&&SIGN.monkeySkin){
            var sweep=[];
            for(var sj=0;sj<enemies.length;sj++){ var se=enemies[sj]; if(se!==enemy.rec&&se.g.position.distanceTo(enemy.rec.g.position)<1.3) sweep.push(se); }
            for(var sk=0;sk<sweep.length;sk++){ sweep[sk].hp-=s.atk; sweep[sk].flash=0.1; if(sweep[sk].hp<=0) kill(sweep[sk]); }
          }
          if(s.kind==='cavalry'){ enemy.rec.g.position.x+=0.6; }
          if(s.kind==='giant'){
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
    s.animT=(s.animT||0)+dt*(acting?8:5);
    if(s.g.userData.arms.l){ s.g.userData.arms.l.rotation.x=Math.sin(s.animT)*0.5; }
    if(s.g.userData.arms.r){ s.g.userData.arms.r.rotation.x=-Math.sin(s.animT)*0.5; }
    if(s.animAtk>0){ s.animAtk-=dt;
      if(s.g.userData.arms.r) s.g.userData.arms.r.rotation.x=-1.4*Math.sin(Math.min(1,s.animAtk/0.25)*Math.PI);
    }
    if(s.g.userData.horseLegs){ for(var h=0;h<s.g.userData.horseLegs.length;h++){ s.g.userData.horseLegs[h].rotation.x=Math.sin(s.animT*1.2)*0.4*(h%2?1:-1);} }
    if(s.fxRing) s.fxRing.rotation.y+=dt*2.5;
    s.barFill.scale.x=Math.max(0.02,s.hp/s.maxhp);
    s.barFill.position.x=-0.46*(1-s.hp/s.maxhp)*0.92;
    billboard(s.barBg); billboard(s.barFill);
    if(s.g.position.x< -5.5) s.g.position.x=-5.5;
  }
}

function updateEnemies(dt){
  for(var i=enemies.length-1;i>=0;i--){
    var e=enemies[i]; e.atkCd-=dt; e.flash-=dt;
    var tgt=findNearestSoldier(e.g.position);
    var targetIsBase=false;
    if(!tgt){ targetIsBase=true; }
    else if(tgt.d> e.range+1.5){ targetIsBase=true; }
    if(targetIsBase){
      e.g.position.x-=e.speed*dt;
      e.g.rotation.y=Math.PI;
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
    if(e.g.userData.arms.l) e.g.userData.arms.l.rotation.x=Math.sin(e.animT)*0.4;
    if(e.g.userData.arms.r) e.g.userData.arms.r.rotation.x=-Math.sin(e.animT)*0.4;
    if(e.g.userData.horseLegs){ for(var h=0;h<e.g.userData.horseLegs.length;h++){ e.g.userData.horseLegs[h].rotation.x=Math.sin(e.animT*1.2)*0.4*(h%2?1:-1);} }
    e.barFill.scale.x=Math.max(0.02,e.hp/e.maxhp);
    if(e.barBg) billboard(e.barBg);
    if(e.barFill) billboard(e.barFill);
  }
}

function billboard(m){ m.quaternion.copy(camera.quaternion); }

function updateFloaters(dt){
  for(var i=floaters.length-1;i>=0;i--){
    var f=floaters[i]; var age=G.time-f.t0;
    if(f.type==='dissolve'){
      var k=age/f.life;
      for(var m=0;m<f.mats.length;m++) f.mats[m].opacity=0.6*(1-k);
      f.g.position.y+=dt*0.6;
      if(k>=1){ scene.remove(f.g); floaters.splice(i,1); }
    } else if(f.type==='coin'){
      f.g.position.y+=dt*1.2; f.g.rotation.y+=dt*6;
      if(age>f.life){ scene.remove(f.g); floaters.splice(i,1); }
    } else if(f.type==='particle'){
      f.g.position.x+=f.vx*dt; f.g.position.y+=f.vy*dt; f.g.position.z+=f.vz*dt;
      f.vy-=3*dt;
      var pk=Math.max(0.1,1-age/f.life); f.g.scale.set(pk,pk,pk);
      if(age>=f.life){ scene.remove(f.g); floaters.splice(i,1); }
    } else if(f.type==='text'){
      f.g.position.y+=dt*1.5;
      if(f.g.material) f.g.material.opacity=Math.max(0,1-age/f.life);
      if(age>=f.life){ scene.remove(f.g); floaters.splice(i,1); }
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
    p.g.position.y=Math.sin(Math.min(1,k)*Math.PI)*0.8+0.6;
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
      for(var i=0;i<3;i++){
        var r=leverMachine.reels[i]; r.angle+=dt*(14-i*3);
        r.g.rotation.x=r.angle;
      }
      if(leverAnim.t>0.35 && Math.random()<0.3) AudioFX.reel();
      if(leverAnim.t>=0.55){
        leverAnim.phase='up'; leverAnim.t=0;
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
        var pt=1; if(SIGN.goldenLever&&Math.random()<0.10) pt=2;
        G.spawnQueue.push({kind:leverAnim.pendingKind,tier:pt});
        if(leverAnim.pendingList.length>0){
          leverAnim.pendingKind=leverAnim.pendingList.shift();
          leverAnim.active=true; leverAnim.t=0; leverAnim.phase='down';
        } else {
          leverAnim.active=false;
        }
        updateHUD();
      }
    }
  } else {
    leverMachine.pivot.rotation.x=-0.5+Math.sin(G.time*1.5)*0.03;
  }
  updateHUD();
}

/* ---------- 出猫口队列推进 ---------- */
function updateDeploy(dt){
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
    if(G.wave===0) return;
    if(enemies.length===0 && G.spawnQueue.length===0){
      G.waveIntermit=(G.waveIntermit||0)+dt;
      if(G.waveIntermit>2.2){
        G.waveIntermit=0;
        if(waveInChapter(G.wave)===10){ openChapterModal(); return; }
        var reward=Math.round((20+G.wave*6)*chapterCoinMult(chapterOf(G.wave))); if(G.time<G.doubleUntil) reward*=2;
        G.coins+=reward;
        flashReward('过波奖励 +'+reward+' 金币');
        startWave();
      }
    } else { G.waveIntermit=0; }
    return;
  }
  if(G.enemiesLeftToSpawn>0){
    G.spawnTimer-=dt;
    if(G.spawnTimer<=0){
      G.spawnTimer=G.spawnInterval;
      G.enemiesLeftToSpawn--;
      spawnEnemy();
    }
  }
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
  document.getElementById('baseBarText').textContent='鱼干仓库 '+Math.max(0,Math.ceil(G.baseHP))+'/'+G.baseMaxHP;
  var cnEl=document.getElementById('chapNum'); if(cnEl) cnEl.textContent=chapterOf(G.wave||1);
  document.getElementById('waveNum').textContent=waveInChapter(G.wave||1);
  var btEl=document.getElementById('buffTip');
  if(btEl){ if(G.time<G.buffUntil){ btEl.style.display='block'; btEl.textContent='⚡ 攻速+50% · '+Math.ceil(G.buffUntil-G.time)+'s'; } else btEl.style.display='none'; }
  var lc=document.getElementById('leverCost');
  if(lc) lc.textContent=leverPriceNow();
  document.querySelectorAll('.shopItem').forEach(function(el){
    var key=el.getAttribute('data-up');
    if(!key) return;
    var lvEl=el.querySelector('.lv'), costEl=el.querySelector('.cost');
    if(lvEl) lvEl.textContent='Lv.'+G.up[key];
    if(costEl) costEl.textContent=shopCostText(key);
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

/* ---------- 猫猫图鉴 ---------- */
function renderCodex(){
  var list=document.getElementById('codexList'); list.innerHTML='';
  var kinds=['infantry','archer','cavalry','giant'];
  list.style.gridTemplateColumns='1fr 1fr 1fr';
  kinds.forEach(function(k){
    for(var tier=1;tier<=3;tier++){
      var key=k+'_'+tier;
      var d=CODEX[key];
      var cell=document.createElement('div');
      cell.className='codexCell'+(d?'':' dim');
      var name=d?TROOPS[k].name:'？？？';
      cell.innerHTML='<div class="nm">'+name+' <span style="color:#ffd700">'+'★'.repeat(tier)+'</span></div><div class="ct">已出战 '+(d?d.n:0)+' 次</div>';
      list.appendChild(cell);
    }
  });
  document.getElementById('codexBest').textContent=loadBest();
}

/* ---------- 离线收益 ---------- */
var CD_LAST_EXIT='cd_last_exit', CD_COINS='cd_coins';
var offlineRestored=false;
var offlinePending=false;
var offlineSaveTimer=0;
function saveOfflineData(){
  try{
    localStorage.setItem(CD_LAST_EXIT,''+Date.now());
    localStorage.setItem(CD_COINS,''+G.coins);
  }catch(e){}
}
function restoreOfflineData(){
  if(offlineRestored) return;
  offlineRestored=true;
  try{
    var cs=parseInt(localStorage.getItem(CD_COINS)||'0',10);
    if(cs>0) G.coins=cs;
  }catch(e){}
}
function showOfflineModal(){
  var lastExit;
  try{ lastExit=parseInt(localStorage.getItem(CD_LAST_EXIT)||'0',10)||0; }catch(e){ lastExit=0; }
  if(!lastExit) return;
  var awaySec=(Date.now()-lastExit)/1000;
  var gain=Math.min(Math.floor(awaySec/60)*8, 8*(120+(SIGN.offlineBonusMin||0)));
  if(awaySec>=60 && gain>0){
    var mask=document.getElementById('offlineMask');
    if(!mask) return;
    document.getElementById('offlineGainText').textContent='离线收益 +'+gain+' 金币';
    mask.classList.remove('hidden');
    document.getElementById('btnOfflineClaim').onclick=function(){
      G.coins+=gain;
      mask.classList.add('hidden');
      updateHUD();
    };
    var dblBtn=document.getElementById('btnOfflineDouble');
    dblBtn.onclick=function(){
      dblBtn.disabled=true;
      var left=3;
      dblBtn.textContent='广告播放中… '+left+'s';
      var iv=setInterval(function(){
        left--;
        if(left>0){ dblBtn.textContent='广告播放中… '+left+'s'; }
        else{
          clearInterval(iv);
          adReward('offline','离线收益双倍');
          G.coins+=gain*2;
          mask.classList.add('hidden');
          updateHUD();
        }
      },1000);
    };
  }
}

document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='hidden') saveOfflineData();
});
window.addEventListener('beforeunload',function(){ saveOfflineData(); });

/* ---------- 章节结算 ---------- */
function openChapterModal(){
  var ch=chapterOf(G.wave);
  G.pendingChapterReward=Math.round(100*Math.pow(1.5,ch-1));
  G.chapterPause=true;
  document.getElementById('chapterTitle').textContent='第 '+ch+' 章 · 通关！';
  document.getElementById('chapterRewardText').textContent='章节奖励 '+G.pendingChapterReward+' 局外金币';
  document.getElementById('chapterMask').classList.remove('hidden');
  AudioFX.fanfare();
}
function claimChapter(mult){
  if(!G.chapterPause) return;
  G.coins+=G.pendingChapterReward*(mult||1);
  G.pendingChapterReward=0;
  G.chapterPause=false;
  G.chapterPulls=0;
  document.getElementById('chapterMask').classList.add('hidden');
  flashReward('章节奖励已领取');
  startWave();
  updateHUD();
}

/* ---------- 开局引导 ---------- */
var GUIDE_KEY='cd_guide_done';
function guideIsDone(){ try{ return localStorage.getItem(GUIDE_KEY)==='1'; }catch(e){ return true; } }
function startGuide(){
  G.guide={active:true,t:0,pulls:0,merged:false};
  G.coins=Math.max(G.coins,300);
  var hint=document.getElementById('hintTip');
  if(hint){ hint.textContent='👆 连点右侧拉杆，抽你的第一只猫！'; hint.style.display='block'; }
  updateHUD();
}
function endGuide(){
  if(!G.guide.active) return;
  G.guide.active=false;
  try{ localStorage.setItem(GUIDE_KEY,'1'); }catch(e){}
  var hint=document.getElementById('hintTip');
  if(hint) hint.style.display='none';
  if(offlinePending){ offlinePending=false; showOfflineModal(); }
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
  soldiers.forEach(function(s){scene.remove(s.g);}); soldiers=[];
  enemies.forEach(function(e){scene.remove(e.g);}); enemies=[];
  projectiles.forEach(function(p){scene.remove(p.g);}); projectiles=[];
  floaters.forEach(function(f){ if(f.g) scene.remove(f.g); }); floaters=[];
  G.over=false; G.running=true; G.wave=0; G.waveActive=false; G.waveIntermit=0;
  G.baseHP=G.baseMaxHP=100; G.coins=60; G.leverCost=10; G.leverPulls=0; G.doubleUntil=0;
  G.chapterPulls=0; G.buffUntil=0; G.chapterPause=false; G.spawnedThisWave=0; G.bossSpawned=false;
  document.getElementById('chapterMask').classList.add('hidden');
  G.up={lever:0,troop:0,base:0}; G.spawnQueue=[];
  overMask.classList.add('hidden');
  leverAnim.active=false; leverAnim.pendingList=[];
  startWave();
  updateHUD();
}

/* ---------- 主循环 ---------- */
var lastT=0;
function loop(ts){
  requestAnimationFrame(loop);
  var t=ts/1000; var dt=Math.min(0.05, t-lastT||0.016); lastT=t;
  G.time+=dt;
  if(G.guide.active){ G.guide.t+=dt; if(G.guide.t>=15) endGuide(); }
  if(!G.over && !G.chapterPause){
    updateWaves(dt);
    updateDeploy(dt);
    updateSoldiers(dt);
    updateEnemies(dt);
    updateProjectiles(dt);
    updateFloaters(dt);
    updateFlashes(dt);
    // 合成弹跳动画
    updateMergeBounce();
    // 自动合成（每 0.3 秒）
    mergeTimer+=dt;
    if(mergeTimer>=0.3){ mergeTimer=0; tryMerge(); }
    // 离线数据节流保存（每 5 秒）
    offlineSaveTimer+=dt;
    if(offlineSaveTimer>=5){ offlineSaveTimer=0; saveOfflineData(); }
  }
  updateLever(dt);
  // 鱼形标志飘动
  if(base.fishFlag) base.fishFlag.rotation.y=Math.sin(G.time*2)*0.15;
  renderer.render(scene,camera);
}

/* ---------- 输入 ---------- */
function attachLeverPress(){
  var holdTimer=null;
  function inZone(ev){
    // 命中区在事件时按当前 W/H 计算（启动时 bindUI 先于 fit，捕获会得到 NaN）
    var x=(ev.touches?ev.touches[0]:ev).clientX, y=(ev.touches?ev.touches[0]:ev).clientY;
    var rct=stage.getBoundingClientRect(); x-=rct.left; y-=rct.top;
    return x>W*0.5 && x<W && y>H*0.5 && y<H;
  }
  function down(ev){
    if(!inZone(ev)) return;
    try{ AudioFX.init(); AudioFX.startBGM(); }catch(e){}
    tryPull(false);
    if(holdTimer) clearInterval(holdTimer);
    holdTimer=setInterval(function(){ tryPull(false); },480);
  }
  function up(){ if(holdTimer){ clearInterval(holdTimer); holdTimer=null; } }
  window.addEventListener('pointerdown',down);
  window.addEventListener('pointerup',up);
  window.addEventListener('pointercancel',up);
}

/* ---------- UI 绑定 ---------- */
function bindUI(){
  document.getElementById('btnStart').addEventListener('click',function(){
    document.getElementById('startMask').classList.add('hidden');
    if(!G.running){ G.running=true; startWave(); }
    if(!guideIsDone()) startGuide();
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
  document.getElementById('btnSignin').addEventListener('click',function(){ renderSignin(); document.getElementById('signinMask').classList.remove('hidden'); });
  document.getElementById('signinClose').addEventListener('click',function(){ document.getElementById('signinMask').classList.add('hidden'); });
  document.getElementById('signinMask').addEventListener('click',function(e){ if(e.target.id==='signinMask') this.classList.add('hidden'); });
  document.getElementById('btnSignClaim').addEventListener('click',function(){ claimSignin(false); });
  document.getElementById('btnSignDouble').addEventListener('click',function(){ if(!canClaimToday()){ showToast('今天已经领过啦'); return; } simulateAd(this,'signin',function(){ claimSignin(true); }); });
  document.getElementById('btnSignMakeup').addEventListener('click',function(){ simulateAd(this,'signin',function(){ makeupSignin(); }); });
  document.getElementById('btnPaw').addEventListener('click',usePaw);
  document.getElementById('btnChapterClaim').addEventListener('click',function(){ claimChapter(1); });
  document.getElementById('btnChapterTriple').addEventListener('click',function(){ simulateAd(this,'chapter',function(){ claimChapter(3); }); });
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
// 离线恢复（在 reset 之后执行一次）
restoreOfflineData();
syncSignToGame();
if(SIGN.goldenLever) applyGoldenLever();
updateHUD();
// 离线弹窗（引导未完成时先压住，引导结束再弹，保证开局 15 秒无弹窗打断）
if(guideIsDone()) showOfflineModal(); else offlinePending=true;
requestAnimationFrame(loop);
window.__CD={G:G,TROOPS:TROOPS,get soldiers(){return soldiers;},get enemies(){return enemies;},spawnSoldier:spawnSoldier,startWave:startWave,tryPull:tryPull,tryMerge:tryMerge,leverPriceNow:leverPriceNow,chapterOf:chapterOf,waveInChapter:waveInChapter,claimChapter:claimChapter,claimSignin:claimSignin,makeupSignin:makeupSignin,usePaw:usePaw,renderSignin:renderSignin,getSIGN:function(){return SIGN;}};
})();