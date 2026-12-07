const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('./engine'),R=require('./ranch'),W=require('./world-engine');
const zero=()=>0,T=E.tactics;
function ready(){const s=E.fresh();s.stage=1;s.level=10;R.ensure(s);s.hp=E.maxHP(s);W.ensure(s);return s;}
function boss(){const s=ready();E.encounter(s,0,zero,9);return s;}
test('companion gives a risk and recommendation without taking a turn, uses focus rules and pauses auto at low HP',()=>{
 const s=boss(),before=JSON.stringify(s),move=T.recommend(s,E);assert.ok(move.risk);
 assert.equal(JSON.stringify(s),before);
 s.battle.focus=0;assert.notEqual(T.recommend(s,E).action,'skill');
 s.hp=5;assert.equal(T.recommend(s,E).action,'potion');assert.equal(T.recommend(s,E).autoSafe,false);
 s.potions=0;assert.equal(T.recommend(s,E).autoSafe,false);
});
test('enemy reads prior choices, still telegraphs signature moves, and counters before the next action',()=>{
 const s=boss();s.battle.turn=3;const neutral=structuredClone(s);
 s.battle.tactics=['attack','attack','attack'];assert.equal(T.intent(s.battle),'brace');
 assert.match(T.recommend(s,E).telegraph,/Bracing/);
 E.turn(s,'attack',zero); E.turn(neutral,'attack',zero);assert.ok(s.battle.skills.dealt<neutral.battle.skills.dealt);
 s.battle.turn=5;assert.equal(T.intent(s.battle),'signature');
 s.battle.turn=6;s.battle.tactics=['guard','guard','guard'];const variation=structuredClone(s),ordinary=structuredClone(s);ordinary.battle.tactics=[];
 assert.equal(T.intent(s.battle),'feint');E.turn(s,'guard',zero);E.turn(ordinary,'guard',zero);E.turn(variation,'attack',zero);
 assert.ok(s.battle.skills.taken>ordinary.battle.skills.taken);assert.match(variation.battle.log.join(' '),/interrupted the feint/);
});
test('individual experience changes scores without sharing across identical species, follows ranch switches, and is bounded',()=>{
 const s=boss(),p=s.ranch.active,m=structuredClone(p);
 p.personality=m.personality='Brave';m.id='second';
 const baseline=T.recommend(s,E).score;
 for(let i=0;i<50;i++){T.learn(p,'attack',2);T.learn(p,'skill',2);T.observe(s.battle,'guard');}
 assert.equal(p.battleMemory.length,24);assert.equal(s.battle.tactics.length,6);
 s.battle.tactics=[];assert.ok(T.recommend(s,E).score>baseline);
 s.ranch.active=m;assert.equal(T.recommend(s,E).score,baseline);s.ranch.active=p;
 assert.ok(E.valid(structuredClone(s)));p.battleMemory.push({move:'attack',result:2});assert.equal(E.valid(s),false);
});
test('all 60 repeatable dungeon spawns persist their own exact 120-second cooldown and grant XP again after respawn',async()=>{
 const areas=Object.values(W.AREAS),mobs=areas.flatMap(a=>a.spots.filter(p=>p.respawn).map(p=>[a,p]));
 assert.equal(new Set(mobs.map(([,p])=>p.id)).size,60);
 for(const [a,p] of mobs){const s=ready();Object.assign(s.adventure,{area:a.id,x:p.x,z:p.z});
  s.level=p.level;s.hp=E.maxHP(s);
  W.encounter(s,p,E);const b=s.battle;assert.equal(b.hp,W.foeStats(b,E.MONSTERS[b.enemy]).hp);
  assert.ok(E.valid(structuredClone(s)));b.hp=1;const gold=s.gold;E.turn(s,'attack',zero);W.recordWin(s,b);
  const end=s.adventure.respawns[p.id];assert.ok(end-Date.now()>119_000);
  assert.ok(s.gold>gold);assert.equal(s.battle,null);assert.equal(W.has(s,'win:'+p.id),false);
  assert.match(W.encounter(s,p,E),/respawning/);assert.ok(!W.availableSpots(s,end-1,true).includes(p));assert.ok(W.availableSpots(s,end,true).includes(p));
  const restored=structuredClone(s);assert.ok(E.valid(restored));assert.equal(W.remainingSpawn(restored,p,end-1),1);
  restored.adventure.respawns[p.id]=Date.now()-1;W.encounter(restored,p,E);const reward=restored.gold;restored.battle.hp=1;E.turn(restored,'attack',zero);
  assert.ok(restored.gold>reward);
 }
});
test('aggro ignores dead spawns, walls, distant targets, uncared or unhatched companions',()=>{
 const s=ready(),area=W.AREAS.ruins1,p=area.spots.find(p=>p.respawn);s.adventure.area=area.id;
 Object.assign(s.adventure,{x:p.x,z:p.z+1});assert.equal(W.aggro(s)?.id,p.id);
 const now=Date.now();W.resolveSpawn(s,{world:{area:area.id,id:p.id}},now);assert.equal(W.aggro(s,now+119999),null);assert.equal(W.aggro(s,now+120000)?.id,p.id);
 s.hp=5;assert.equal(W.aggro(s,now+120000),null);s.hp=E.maxHP(s);s.sleeping=true;assert.equal(W.aggro(s,now+120000),null);
 s.sleeping=false;s.stage=0;assert.equal(W.aggro(s,now+120000),null);s.stage=1;
 Object.assign(s.adventure,{x:0,z:8});assert.equal(W.aggro(s,now+120000),null);
 area.blocks.push({x:p.x,z:p.z+.5,w:2,d:.25});
 try{Object.assign(s.adventure,{x:p.x,z:p.z+1});assert.equal(W.aggro(s,now+120000),null);}finally{area.blocks.pop();}
});
test('all 12 trial mazes force detours, keep both stairs open, and have concealed ambushes off the safe spawn',()=>{
 const maps=Object.values(W.AREAS).filter(a=>a.maze);assert.equal(maps.length,12);
 for(const a of maps){
  const s=ready();Object.assign(s.adventure,{area:a.id,...a.spawn});
  const down=a.spots.find(p=>p.id==='down'),up=a.spots.find(p=>p.id==='back');
  const route=W.path(a.id,a.spawn,down);assert.ok(route.length>45,a.id);
  assert.ok(W.path(a.id,down,up).length>45,a.id);
  assert.equal(W.aggro(s),null);
  const traps=a.spots.filter(p=>p.ambush);assert.equal(traps.length,2);
  for(const p of traps){
   assert.ok(!W.availableSpots(s).includes(p));
   assert.ok(!W.availableSpots(s,Date.now(),true).every(v=>v.id!==p.id));
   assert.ok(W.path(a.id,a.spawn,p).length>0);
   Object.assign(s.adventure,{x:p.x,z:p.z});assert.equal(W.aggro(s)?.id,p.id);
   assert.notEqual(W.tapSpot(s,p)?.id,p.id);
  }
  const wall=a.blocks[0];assert.ok(W.collides(a.id,wall.x,wall.z));
  const safe=W.safePosition(a.id,wall);assert.ok(!W.collides(a.id,safe.x,safe.z));
  assert.deepEqual(W.safePosition(a.id,a.spawn),a.spawn);
 }
});
