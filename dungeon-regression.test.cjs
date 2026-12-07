const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('./engine.js'),R=require('./ranch.js'),W=require('./world-engine.js');
function ready(){const s=E.fresh();R.ensure(s);W.ensure(s);R.choose(s,'Fire',()=>0,Date.now()-20000);s.ranch.egg.warmth=5;R.hatch(s);s.level=10;s.hp=E.maxHP(s);s.energy=100;return s;}
test('all authored dungeon encounters start, survive reload, accept turns and clear exactly once',()=>{for(const area of Object.values(W.AREAS).filter(a=>a.kind==='dungeon'))for(const spot of area.spots.filter(p=>['encounter','boss'].includes(p.type)&&!p.respawn)){let s=ready();Object.assign(s.adventure,{area:area.id,x:spot.x,z:spot.z});if(spot.need){s.level=spot.need;s.ranch.active.training.ATK=120;s.ranch.active.training.DEF=120;s.hp=E.maxHP(s);}assert.equal(W.encounterBlock(s,spot),'');W.encounter(s,spot,E);assert.equal(E.MONSTERS[s.battle.enemy].id,spot.enemy);assert.equal(s.battle.world.area,area.id);assert.ok(E.valid(s));s=JSON.parse(JSON.stringify(s));let turns=0;while(s.battle&&turns++<25){const b=s.battle;E.turn(s,s.hp<E.maxHP(s)*.45&&s.potions?'potion':'attack',()=>0);W.recordWin(s,b);}assert.ok(turns<25,spot.id);assert.ok(W.has(s,'win:'+spot.id),spot.id);const gold=s.gold;assert.ok(!W.availableSpots(s).some(p=>p.id===spot.id));assert.equal(W.tapSpot(s,spot)?.id,undefined);assert.match(W.encounter(s,spot,E),/already cleared/);assert.equal(s.gold,gold);assert.ok(E.valid(s));}});
test('blocked battles explain eggs, sleeping companions, boss levels, HP and energy without spending resources',()=>{const p=W.AREAS.ruins1.spots.find(p=>p.type==='encounter');for(const [change,reason]of [[s=>s.stage=0,/Hatch/],[s=>s.sleeping=true,/sleeping/],[s=>s.hp=14,/15 HP/],[s=>s.energy=7,/8 energy/]]){const s=ready();change(s);const before=JSON.stringify(s);assert.match(W.encounter(s,p,E),reason);assert.equal(JSON.stringify(s),before);}const s=ready();s.level=2;assert.match(W.encounterBlock(s,W.AREAS.ruins4.spots.find(p=>p.type==='boss')),/level 3/);});
test('enemy taps resolve authored targets and defeated encounters disappear from every interaction source',()=>{const s=ready();s.adventure.area='ruins2';const p=W.AREAS.ruins2.spots.find(p=>p.type==='encounter');assert.equal(W.tapSpot(s,{x:p.x+.8,z:p.z})?.id,p.id);assert.equal(W.tapSpot(s,{x:NaN,z:0}),null);assert.equal(W.tapSpot(s,{x:11,z:11}),null);W.flag(s,'win:'+p.id);assert.ok(!W.availableSpots(s).some(x=>x.id===p.id));assert.notEqual(W.tapSpot(s,p)?.id,p.id);});
test('every dungeon target has a collision-safe route into interaction range',()=>{for(const a of Object.values(W.AREAS).filter(x=>x.kind==='dungeon'))for(const spot of a.spots){const path=W.path(a.id,a.spawn,spot);assert.ok(path.length,a.id+':'+spot.id);assert.ok(path.every(p=>!W.collides(a.id,p.x,p.z)));assert.ok(Math.hypot(path.at(-1).x-spot.x,path.at(-1).z-spot.z)<2,a.id+':'+spot.id);}});
test('retreat and loss checkpoints do not award wins or strand the player behind gates',()=>{for(const a of ['ruins1','ruins2','ruins3','ruins4']){const s=ready();s.adventure.area=a;const p=W.AREAS[a].spots.find(p=>p.type==='encounter'||p.type==='boss');W.encounter(s,p,E);const b=s.battle;E.turn(s,'flee');W.recordWin(s,b);W.restoreCheckpoint(s);assert.equal(s.battle,null);assert.equal(s.adventure.area,'village');assert.ok(!W.has(s,'win:'+p.id));assert.ok(!W.collides(s.adventure.area,s.adventure.x,s.adventure.z));}});
test('screen picking hits an enemy head above its floor tile at angled camera positions',()=>{const G=require('./webgl-world'),C=require('./camera-rig');for(const [width,height]of [[390,500],[1200,700]])for(const pitch of [24,32,48]){const f=C.step(C.create(),{x:3,z:0},{pitch},width,height,.016,12),m=G.multiply(G.ortho(f.halfWidth,f.halfHeight),G.lookAt(f.eye,f.target));m[13]+=f.offset;const p={id:'foe',type:'encounter',x:3,z:0},rect={left:10,top:30,width,height},x=10+(m[0]*3+m[4]*1.2+m[12]+1)*width/2,y=30+(1-m[1]*3-m[5]*1.2-m[13])*height/2;assert.equal(G.spotAtScreen([p],m,rect,x,y)?.id,'foe');assert.equal(G.spotAtScreen([p],m,rect,-100,-100),null);}});
test('all six canon trials are reachable only after the Herald gate and keep distinct signatures',()=>{
 const s=ready();s.adventure.area='ruins4';
 const door=W.AREAS.ruins4.spots.find(p=>p.to==='guardian-trials');
 assert.match(W.travel(s,door),/sealed/);
 W.flag(s,'win:hollow-herald');assert.equal(W.travel(s,door),'Guardian Trials');
 const signatures=new Set(),shapes=new Set();
 for(const [id,name,place,level] of W.BOSS_TRIALS){
  const portal=W.AREAS['guardian-trials'].spots.find(p=>p.to==='trial-'+id+'-1');
  assert.match(W.travel(s,portal),/F1/);
  assert.match(W.travel(s,W.AREAS[s.adventure.area].spots.find(p=>p.id==='down')),/F2/);
  assert.match(W.travel(s,W.AREAS[s.adventure.area].spots.find(p=>p.id==='down')),/F3/);
  const area=W.AREAS['trial-'+id],spot=area.spots.find(p=>p.enemy===id),boss=E.MONSTERS.find(m=>m.id===id);
  assert.equal(spot.need,level); assert.ok(boss.boss);assert.equal(boss.phases.length,3);
  signatures.add(E.skills.forEnemy(boss).name);shapes.add(boss.shape);
  assert.equal(R.SPECIES.some(m=>m.id===id),false);
  s.level=level-1;assert.match(W.encounterBlock(s,spot),new RegExp('level '+level));
  assert.match(W.travel(s,area.spots[0]),/F2/);
 }
 assert.equal(signatures.size,6);assert.equal(shapes.size,6);
});
test('canon bosses emit distinct animated 3D geometry in the normal renderer',()=>{
 const G=require('./webgl-world'),counts=new Set();
 for(const [id] of W.BOSS_TRIALS){
  const boss=E.MONSTERS.find(m=>m.id===id),f=()=>new G.Mesh(true);
  const a=f(),b=f();G.monster(a,0,0,0,id,boss.color,2,'1');G.monster(b,0,0,1,id,boss.color,2,'3');
  assert.ok(a.v.length>100, id);
  assert.ok(a.v.every(Number.isFinite),id);
  counts.add(a.v.length);
 }
 assert.ok(counts.size>=4);
});
