/* Deterministic world rules. Rendering and online services never own rewards. */
(function(root){'use strict';
const TITLES=['The Farm Nobody Wanted','The Egg That Chose You','A Name Worth Keeping','The First Harvest','The Breeder of Hollow Creek','The Training Grounds','The Merchant Without a Shadow','The Black Mark','The Forest That Remembers','The Village Under Siege','The Council of Ten','The Rival Who Never Loses','The City Beneath the Lake','The Monster Who Refused to Fight','The Fire That Wouldn’t Die','The Betrayal of a Champion','The Egg Thieves','The Ranch That Grew','The Tournament of Silvercrest','The Champion’s Fall','The Missing Guardian','The Kingdom Without Shadows','The Trial of the Forgotten','The Breeder’s Secret','The Monster That Remembered','The False Guardian','The Fall of Mossbell','The Enemy Who Saved You','The Heart Beneath the Farm','The World Begins to Break','The Guardian Beyond the Stars','The Voice in the Darkness','The Village That Never Ages','The Price of Evolution','The Broken Alliance','The First Great War','The Fall of Kael','The Prison of Lost Monsters','The Guardian’s Confession','The Opening of the Hollow Gate','A World Without Elements','The Last Farm','The Ten Ancient Eggs','The Return of the Rival','The City That Disappeared','The Child of the First Heart','The Last Betrayal','The World Eater','The Choice of Aetheria','A New Beginning'];
const CAMPAIGN={title:'Ghost Pocket: Aetheria — The Shattered World',finalBoss:'nythera',finalDungeon:{name:'The Shattered Throne',status:'planned',floors:['Hall of Forgotten Memories','The Broken Guardians','The Endless Labyrinth','Chamber of Two Protectors','The Shattered Throne'],phases:['The Awakening','The Dark Power','The Broken World','The True Form','The Final Bond']},chapters:TITLES.map((title,i)=>({id:'chapter-'+String(i+1).padStart(2,'0'),number:i+1,title,status:i<10?'playable':'planned'}))};
const NPCS={kat:{name:'Kat',role:'Traveling Guide',row:2,personality:'Warm, practical, curious; masks worry with a joke.'},light:{name:'Theia',role:'Light Protector · Ancient Guardian',row:0,personality:'Compassionate, restrained; remembers a truth she fears to tell.'},dark:{name:'Dark Protector',role:'Rival Guardian',row:1,personality:'Blunt and protective; distrusts easy explanations. Not automatically evil.'},nythera:{name:'Nythera',role:'The Forgotten Goddess · ultimate final boss',row:1,personality:'Ceremonial grace hides a claim over every living bond.',planned:true},mara:{name:'Mara',role:'Mossbell caretaker',personality:'Blunt, kind and fiercely protective of the village.'},elian:{name:'Professor Elian',role:'Element researcher',personality:'Patient scientist who records before he judges.'},tobin:{name:'Tobin',role:'Hollow Creek breeder',personality:'Gentle and stubborn about the welfare of every egg.'},seren:{name:'Seren',role:'Training mentor',personality:'Disciplined; values recovery as much as strength.'},vey:{name:'Vey',role:'Traveling merchant',personality:'Witty and evasive; keeps secrets but honors a bargain.'},rovan:{name:'Captain Rovan',role:'Village defender',personality:'Direct and loyal, carrying the cost of a past retreat.'}};
const FACTIONS={nythera:{name:'Nythera',role:'Dark Force · ultimate final enemy'},nullOrder:{name:'Null Order',role:'Agents seeking the First Heart fragments'}};
const FUTURE_NPCS=['Kael','Darius Voss','Princess Nerissa','Queen Selene','Lyra','Caelum','Vesper'];
const rect=(x,z,w,d,h=1.8,type='wall')=>({x,z,w,d,h,type});
const portal=(id,x,z,to,tx,tz,label,gate=null)=>({id,x,z,to,tx,tz,label,gate,type:'portal'});
const village={id:'village',name:'Mossbell Village',kind:'village',size:18,spawn:{x:0,z:8},blocks:[rect(-8,-4,5,5,4,'house'),rect(8,-5,5,6,5,'shrine'),rect(-10,6,4,4,3,'shop'),rect(10,6,4,4,3,'house')],spots:[{id:'mara',x:-5,z:3,type:'npc',npc:'mara',label:'Mara · inheritance'},{id:'kat',x:3,z:3,type:'npc',npc:'kat',label:'Kat · guide'},{id:'vey',x:-7,z:8,type:'shop',npc:'vey',label:'Vey · supplies'},portal('to-ranch',-3,13,'ranch',0,10,'Monster Ranch'),portal('ruins',9,-.5,'ruins1',0,8,'Whispering Ruins') ]};
const ranch={id:'ranch',name:'Moonseed Monster Ranch',kind:'ranch',size:18,spawn:{x:0,z:10},blocks:[rect(-9,11,4,4,3,'house'),rect(-8,-6,5,5,3,'hatchery'),rect(8,-6,5,5,3,'nursery'),rect(-10,5,4,4,2.8,'shop'),rect(8,6,4,4,.4,'training')],spots:[portal('home-door',-9,14,'home',0,5,'Enter your cottage'),{id:'farm-design',x:-3,z:10,type:'design',label:'Design your farm'},{id:'ranch-kat',x:2,z:8,type:'npc',npc:'kat',label:'Kat · guide'},{id:'hatchery',x:-5,z:-2,type:'hatchery',label:'Hatchery · egg care'},{id:'nursery',x:5,z:-2,type:'nursery',label:'Tobin · breeding',npc:'tobin'},{id:'training',x:6,z:3,type:'training',label:'Seren · training',npc:'seren'},{id:'recovery',x:-6,z:5,type:'recovery',label:'Recovery station'},{id:'store',x:-6,z:8,type:'shop',label:'Farm market'},{id:'expansion',x:10,z:11,type:'expansion',label:'Expand your ranch'},portal('village',0,14,'village',-3,10,'Mossbell Village')]};
function dungeon(id,name,spots,blocks=[]){return{id,name,kind:'dungeon',size:12,spawn:{x:0,z:8},blocks:[rect(-8,-2,1.5,11,4,'pillar'),rect(8,-2,1.5,11,4,'pillar'),...blocks],spots};}
const home={id:'home',name:'Your Moonseed Cottage',kind:'home',size:8,spawn:{x:0,z:5},blocks:[rect(-7.7,0,.5,15.5,2.8,'wall'),rect(7.7,0,.5,15.5,2.8,'wall'),rect(0,-7.7,16,.5,3,'wall'),...[-5,5].flatMap(x=>[-3,3].map(z=>rect(x,z,2,2,.15,'display'))),rect(0,-5.5,3,1.2,1,'desk')],spots:[portal('home-exit',0,7,'ranch',-9,14,'Return to the ranch'),{id:'home-design',x:0,z:-3.7,type:'design',label:'Decorating workbench'}]};
const AREAS={village,ranch,home,
ruins1:dungeon('ruins1','Whispering Ruins · Lantern Hall',[portal('out',0,10,'village',7,2,'Village'),{id:'lantern-cache',x:-5,z:4,type:'chest',label:'Explorer cache'},{id:'foyer-wild',x:3,z:0,type:'encounter',enemy:'pebblit',label:'Wild Pebblit'},portal('cistern',0,-8,'ruins2',0,8,'Rootwater Cistern')],[rect(-4,-4,4,2,1.4,'ruin'),rect(4,4,2,3,1.6,'ruin')]),
ruins2:dungeon('ruins2','Whispering Ruins · Rootwater Cistern',[portal('back',0,10,'ruins1',0,-6,'Lantern Hall'),{id:'heart-pump',x:-5,z:-2,type:'switch',label:'Elemental waterwheel'},{id:'cistern-wild',x:4,z:2,type:'encounter',enemy:'dewbell',label:'Corrupted Dewbell'},portal('archive',0,-8,'ruins3',0,8,'Memory Archive','heart-pump')],[rect(0,0,5,3,.3,'water'),rect(-6,5,2,2,1.5,'ruin')]),
ruins3:dungeon('ruins3','Whispering Ruins · Memory Archive',[portal('back',0,10,'ruins2',0,-6,'Rootwater Cistern'),{id:'archive-elite',x:2,z:0,type:'encounter',enemy:'thornox',elite:true,label:'Elite Thornox'},{id:'lost-companion',x:-5,z:-2,type:'rescue',label:'Rescue the trapped companion'},{id:'memory',x:5,z:-5,type:'memory',label:'Guardian memory'},portal('sanctum',0,-8,'ruins4',0,8,'Hollow Sanctum','archive-elite')],[rect(-6,4,3,2,2,'ruin'),rect(6,4,3,2,2,'ruin')]),
ruins4:dungeon('ruins4','Whispering Ruins · Hollow Sanctum',[portal('back',0,10,'ruins3',0,-6,'Memory Archive'),{id:'checkpoint',x:-4,z:6,type:'checkpoint',label:'Sanctum checkpoint'},{id:'hollow-herald',x:0,z:-4,type:'boss',enemy:'hollowherald',label:'Hollow Herald · level 3'},{id:'sanctum-cache',x:5,z:-6,type:'chest',label:'Heart-fragment cache',gate:'hollow-herald'}],[rect(-8,-7,2,2,5,'pillar'),rect(8,-7,2,2,5,'pillar')])};
// An optional branch beyond the Hollow Herald; does not change the main chapter flags.
const BOSS_TRIALS=[
 ['graveclaw','Graveclaw','Forgotten Catacombs',15],
 ['thornmaw','Thornmaw','Ancient Forest',25],
 ['depthstalker','Depthstalker','Abyssal Cavern',35],
 ['mistwraith','Mistwraith','Haunted Citadel',45],
 ['emberhorn','Emberhorn','Volcanic Fortress',46],
 ['skyreaver','Skyreaver','Celestial Ruins',50]
];
AREAS.ruins4.spots.push(portal('to-guardian-trials',4,2,'guardian-trials',0,8,'Guardian Trials','hollow-herald'));
AREAS['guardian-trials']=dungeon('guardian-trials','Guardian Trials',[
 portal('back',0,10,'ruins4',3,4,'Hollow Sanctum'),
 {id:'trials-checkpoint',x:0,z:6,type:'checkpoint',label:'Guardian Trials checkpoint'},
 ...BOSS_TRIALS.map(([id,name,place,level],i)=>portal('trial-door-'+id,i%2?5:-5,4-Math.floor(i/2)*5,'trial-'+id,0,8,place+' · level '+level))
]);
const RESPAWN_MS=120_000;
const packs=[['twiggle','pebblit','dewbell','thornox'],['twiggle','thornox','mirejaw','frostloom'],['dewbell','mirejaw','frostloom','pebblit'],['frostloom','sparkip','dewbell','thornox'],['cindillo','pebblit','sparkip','thornox'],['sparkip','frostloom','cindillo','dewbell']];
const field=(floor,pack,level,points)=>points.map(([x,z,ambush=false],i)=>({id:floor+'-mob-'+(i+1),x,z,type:'encounter',enemy:pack[i%pack.length],level,respawn:true,ambush,label:'Aggro · '+(pack[i%pack.length][0].toUpperCase()+pack[i%pack.length].slice(1))+' · Lv '+level}));
const trialFloors=[['Bone Galleries','Ossuary Walk'],['Root Maze','Briar Terraces'],['Sunken Steps','Drowned Vault'],['Echo Cloister','Veiled Causeway'],['Ash Galleries','Magma Steps'],['Cloud Stair','Windbridges']];
// Alternate corridor gaps by floor. Short branches create alcoves without sealing either stair.
function maze(side,index){
 const z1=7-index%3,z2=-1-(index%2),z3=-8+(index%3===2?1:0);
 const wall=(dir,z,len)=>rect(dir*(16-len/2),z,len,1.2,3,'wall');
 return {blocks:[
  wall(side,z1,23),wall(-side,z2,23),wall(side,z3,23),
  rect(side*6,z1-1.6,1.15,3,2.7,'wall'),
  rect(-side*7,z2-1.7,1.15,3.1,2.7,'wall'),
  rect(side*9,z3-1.65,1.15,3.2,2.7,'wall')
 ],points:[[-side*8,10],[-side*10,z1-1.8,true],[side*10,z2-1.8,true],[-side*9,z3-2.1]]};
}
for(const [i,[id,name,place,level]] of BOSS_TRIALS.entries()){
 const room='trial-'+id,f1=room+'-1',f2=room+'-2',side=i%2?1:-1;
 const base=AREAS['guardian-trials'].spots.find(p=>p.id==='trial-door-'+id);base.to=f1;base.tz=12;base.label=place+' · F1 → F3';
 for(const [j,floor] of [f1,f2].entries()){
  const floorLevel=Math.max(4,level-(j===0?7:3)),prev=j===0?'guardian-trials':f1,next=j===0?f2:room;
  const forwardZ=j===0?-13:-12, layout=maze(j===0?side:-side,i+j);
  AREAS[floor]={id:floor,name:place+' · F'+(j+1)+': '+trialFloors[i][j],kind:'dungeon',size:16,spawn:{x:0,z:12},spots:[
   portal('back',0,14,prev,j===0?base.x:0,j===0?base.z+2:-11,j===0?'Guardian Trials':'Stairs up · F1'),
   portal('down',0,forwardZ,next,0,j===0?12:8,'Stairs down · F'+(j+2)),
   {id:floor+'-camp',x:-3,z:11,type:'checkpoint',label:'Safe checkpoint'},
   ...field(floor,packs[i],floorLevel,layout.points)
  ],blocks:layout.blocks,maze:true};
 }

 AREAS[room]=dungeon(room,place+' · F3: Guardian Chamber',[
  portal('back',0,10,f2,0,-10,'Stairs up · F2'),
  {id:'trial-checkpoint-'+id,x:-3,z:6,type:'checkpoint',label:place+' checkpoint'},
  {id:'guardian-'+id,x:0,z:-3,type:'boss',enemy:id,need:level,name,label:name+' · level '+level},
  {id:'cache-'+id,x:5,z:-7,type:'chest',label:'Guardian cache',gate:'guardian-'+id}
 ],[rect(side*5,0,2,4,1.8,'ruin'),rect(-side*5,-4,2,2,2.5,'pillar')]);
}
for(const [i,points] of [[[-5,0],[6,-3],[-6,-7]],[[-5,2],[6,-2],[6,-6]],[[-5,0],[5,0],[-4,-6]],[[-6,0],[6,0],[-5,-7]]].entries()){
 const a=AREAS['ruins'+(i+1)];a.spots.push(...field(a.id,packs[i],i+1,points));
}
const SPAWN_IDS=new Set(Object.values(AREAS).flatMap(a=>a.spots.filter(p=>p.respawn).map(p=>p.id)));
function remainingSpawn(s,p,now=Date.now()){return p?.respawn?Math.min(RESPAWN_MS,Math.max(0,(s.adventure?.respawns?.[p.id]??0)-now)):0;}
function encounterSpot(b){return AREAS[b?.world?.area]?.spots.find(p=>p.id===b.world.id);}
function foeStats(b,m){
 const p=encounterSpot(b);if(!p?.respawn)return m;
 const level=p.level;
 return {...m,hp:m.hp+Math.floor((level-1)*4.15),atk:m.atk+Math.floor((level-1)*.8),xp:Math.max(24,Math.round(level*13+m.xp*.65)),gold:m.gold+Math.floor(level*.7)};
}
function resolveSpawn(s,b,now=Date.now()){
 const spot=encounterSpot(b);if(!spot?.respawn)return;
 const a=ensure(s);a.respawns??={};a.respawns[spot.id]=now+RESPAWN_MS;
}
const QUESTS=[
{id:'main-01',chapter:1,title:TITLES[0],text:'Speak to Mara in Mossbell, then visit the abandoned ranch.',gold:15,xp:10,ready:s=>has(s,'talk:mara')&&has(s,'visit:ranch')},
{id:'main-02',chapter:2,title:TITLES[1],text:'Choose an elemental affinity, incubate the random egg and hatch your companion.',gold:15,xp:15,ready:s=>!!s.ranch?.starterChosen&&s.stage>=1},
{id:'main-03',chapter:3,title:TITLES[2],text:'Give your companion a name, care for it and earn at least 3 bond.',gold:15,xp:15,ready:s=>!!s.nickname?.trim()&&s.bond>=3},
{id:'main-04',chapter:4,title:TITLES[3],text:'Plant, water and harvest a moonberry crop at the ranch.',gold:20,xp:20,ready:s=>s.ranch?.harvests>=1},
{id:'main-05',chapter:5,title:TITLES[4],text:'Meet Tobin at the nursery. Discover how compatibility protects parent monsters.',gold:15,xp:15,ready:s=>has(s,'talk:tobin')},
{id:'main-06',chapter:6,title:TITLES[5],text:'Meet Seren and finish one targeted stat training session.',gold:20,xp:20,ready:s=>has(s,'talk:seren')&&s.ranch?.trainingCount>=1},
{id:'main-07',chapter:7,title:TITLES[6],text:'Ask Vey about the black mark and buy a basic item from the market.',gold:20,xp:15,ready:s=>has(s,'talk:vey')&&has(s,'market:purchase')},
{id:'main-08',chapter:8,title:TITLES[7],text:'Enter Whispering Ruins and restore the elemental waterwheel.',gold:25,xp:25,ready:s=>has(s,'switch:heart-pump')},
{id:'main-09',chapter:9,title:TITLES[8],text:'Defeat the archive elite, rescue the trapped companion and investigate the Guardian memory.',gold:30,xp:30,ready:s=>has(s,'win:archive-elite')&&has(s,'rescue:lost-companion')&&has(s,'memory:guardian')},
{id:'main-10',chapter:10,title:TITLES[9],text:'Defeat the Hollow Herald before it reaches Mossbell.',gold:50,xp:50,ready:s=>has(s,'win:hollow-herald')},
{id:'side-care',title:'A warm welcome',text:'Care for your first companion until it has 10 bond.',gold:10,xp:10,ready:s=>s.bond>=10},
{id:'farm-helper',title:'Many little hands',text:'Assign a companion as a farm helper and complete two harvests.',gold:15,xp:10,ready:s=>!!s.ranch?.assistant&&s.ranch.harvests>=2},
{id:'nursery-bond',title:'Two hearts, one home',text:'Successfully breed an egg from two eligible adults. Both parents stay.',gold:25,xp:20,ready:s=>has(s,'breeding:complete')},
{id:'ruins-cache',title:'What explorers leave behind',text:'Recover the Lantern Hall explorer cache.',gold:10,xp:10,ready:s=>has(s,'chest:lantern-cache')}
];
function companion(s,id){const r=s.ranch;return r?.active?.species===id?r.active:r?.pets.find(p=>p.meta.species===id)?.meta;}
const PERSONAL=[
 ['lantern','The Missing Lantern','Reach 30 bond and find the Guardian memory.',s=>s.bond>=30&&has(s,'memory:guardian')],
 ['twiggle','The Seed That Remembered','Bring Twiggle home, assign a farm helper and harvest three fields.',s=>!!s.ranch?.assistant&&s.ranch.harvests>=3],
 ['pebblit','Under the Sleeping Hill','Train Pebblit’s DEF to 4 points and explore the cistern.',s=>companion(s,'pebblit')?.training.DEF>=4&&has(s,'visit:ruins2')],
 ['dewbell','A Bell Beneath the Water','Restore the waterwheel and train Dewbell’s SP. ATK to 4 points.',s=>has(s,'switch:heart-pump')&&companion(s,'dewbell')?.training.SPATK>=4],
 ['cindillo','The Last Warm Coal','Win three battles and train Cindillo’s ATK to 4 points.',s=>s.wins>=3&&companion(s,'cindillo')?.training.ATK>=4],
 ['thornox','The Branchless Crown','Expand the ranch and rescue a trapped companion.',s=>s.ranch?.expansions>=1&&has(s,'rescue:lost-companion')],
 ['sparkip','The Broken Storm','Train Sparkip’s SPD to 8 points and recover the Lantern Hall cache.',s=>companion(s,'sparkip')?.training.SPD>=8&&has(s,'chest:lantern-cache')],
 ['mirejaw','The Forgotten Swamp','Restore the cistern and bring in two harvests.',s=>has(s,'switch:heart-pump')&&s.ranch?.harvests>=2],
 ['frostloom','The Frozen Promise','Train Frostloom’s SP. DEF to 8 points and uncover the Guardian memory.',s=>companion(s,'frostloom')?.training.SPDEF>=8&&has(s,'memory:guardian')]
];
for(const [species,title,text,condition]of PERSONAL)QUESTS.push({id:'companion-'+species,title,text,gold:25,xp:20,ready:s=>!!companion(s,species)&&condition(s)});
function ensure(s){if(!s.adventure)s.adventure={version:1,area:'village',x:0,z:8,flags:[],claimed:[],chapter:0,checkpoint:{area:'village',x:0,z:8}};return s.adventure;}
function has(s,key){return !!s.adventure?.flags.includes(key);}
function flag(s,key){const a=ensure(s);if(!a.flags.includes(key))a.flags.push(key);}
function valid(a){return !!a&&a.version===1&&!!AREAS[a.area]&&['x','z'].every(k=>Number.isFinite(a[k])&&Math.abs(a[k])<=20)&&Array.isArray(a.flags)&&a.flags.length<=500&&a.flags.every(x=>typeof x==='string'&&x.length<=100)&&new Set(a.flags).size===a.flags.length&&Array.isArray(a.claimed)&&a.claimed.every(x=>QUESTS.some(q=>q.id===x))&&new Set(a.claimed).size===a.claimed.length&&Number.isInteger(a.chapter)&&a.chapter>=0&&a.chapter<=10&&(a.respawns===undefined||!!a.respawns&&typeof a.respawns==='object'&&!Array.isArray(a.respawns)&&Object.entries(a.respawns).every(([k,v])=>SPAWN_IDS.has(k)&&Number.isSafeInteger(v)&&v>0&&v<=8_640_000_000_000_000))&&!!AREAS[a.checkpoint?.area]&&Number.isFinite(a.checkpoint?.x)&&Number.isFinite(a.checkpoint?.z)&&Math.abs(a.checkpoint.x)<=20&&Math.abs(a.checkpoint.z)<=20;}
function quest(s){const a=ensure(s);return QUESTS.find(q=>q.chapter===a.chapter+1&&!a.claimed.includes(q.id))||null;}
function objective(s){const q=quest(s),a=ensure(s);if(!q)return{action:'journal',label:'Act I complete'};if(q.ready(s))return{action:'journal',label:'Claim your chapter reward'};let destination;
 switch(q.chapter){case 1:destination=!has(s,'talk:mara')?['village','mara']:['ranch','hatchery'];break;case 2:destination=['ranch','hatchery'];break;case 3:return{action:'bag',label:'Name and care for your companion'};case 4:destination=['ranch','crop-0'];break;case 5:destination=['ranch','nursery'];break;case 6:destination=['ranch','training'];break;case 7:destination=['village','vey'];break;case 8:destination=['ruins2','heart-pump'];break;case 9:destination=!has(s,'win:archive-elite')?['ruins3','archive-elite']:!has(s,'rescue:lost-companion')?['ruins3','lost-companion']:['ruins3','memory'];break;case 10:destination=['ruins4','hollow-herald'];break;}
 const [area,id]=destination;if(area===a.area){const spot=AREAS[area].spots.find(p=>p.id===id)||{id:'crop-0',x:-2,z:-5,type:'crop',index:0,label:'Moonberry field 1'};return{area,spot,label:spot.label};}
 const queue=[{area:a.area,first:null}],seen=new Set([a.area]);while(queue.length){const n=queue.shift();for(const p of AREAS[n.area].spots.filter(p=>p.type==='portal')){if(seen.has(p.to))continue;const first=n.first||p;if(p.to===area)return{area:a.area,spot:first,label:'Travel toward '+AREAS[area].name};seen.add(p.to);queue.push({area:p.to,first});}}
 return{action:'journal',label:q.text};}
function claim(s,id,E){const a=ensure(s),q=QUESTS.find(q=>q.id===id);if(!q||a.claimed.includes(id)||q.chapter&&q.chapter!==a.chapter+1||!q.ready(s)||s.battle)return'Quest objective is not complete.';a.claimed.push(id);if(q.chapter&&QUESTS.filter(x=>x.chapter===q.chapter).every(x=>a.claimed.includes(x.id)))a.chapter=q.chapter;s.gold+=q.gold;E.grantXP(s,q.xp);return q.title+' complete. +'+q.gold+' gold, +'+q.xp+' XP.';}
function collides(area,x,z,r=.36){const m=AREAS[area];return !m||Math.abs(x)>m.size-r||Math.abs(z)>m.size-r||m.blocks.some(b=>x+r>b.x-b.w/2&&x-r<b.x+b.w/2&&z+r>b.z-b.d/2&&z-r<b.z+b.d/2);}
function move(area,pos,dx,dz){let {x,z}=pos;const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.2));for(let i=0;i<steps;i++){if(!collides(area,x+dx/steps,z))x+=dx/steps;if(!collides(area,x,z+dz/steps))z+=dz/steps;}return{x,z};}
function conversationStage(area,near,count=1){const candidates=[];for(let x=-10;x<=10;x+=1)for(let z=-8;z<=8;z+=1){if(Array.from({length:count},(_,i)=>x+(i-(count-1)/2)*3.2).every(px=>!collides(area,px,z,1.4)))candidates.push({x,z});}candidates.sort((a,b)=>Math.hypot(a.x-near.x,a.z-near.z)-Math.hypot(b.x-near.x,b.z-near.z));return candidates[0]||{...AREAS[area].spawn};}
function path(area,start,end){
 const map=AREAS[area];if(!map||!end||![end.x,end.z].every(Number.isFinite))return [];
 const snap=p=>{let best=null,d=Infinity;for(let x=Math.round(p.x)-2;x<=Math.round(p.x)+2;x++)for(let z=Math.round(p.z)-2;z<=Math.round(p.z)+2;z++){const n=Math.hypot(x-p.x,z-p.z);if(n<d&&!collides(area,x,z)){best={x,z};d=n;}}return best;};
 const a=snap(start),b=snap(end);if(!a||!b)return [];const key=p=>p.x+','+p.z,ak=key(a),bk=key(b),open=[a],came=new Map(),seen=new Set([ak]);let cursor=0;
 while(cursor<open.length&&cursor<5000){const p=open[cursor++],pk=key(p);if(pk===bk){const result=[b];let k=bk;while(k!==ak){const prev=came.get(k);if(!prev)return [];result.push(prev);k=key(prev);}result.reverse();if(!collides(area,end.x,end.z))result.push({x:end.x,z:end.z});return result;}
 for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const n={x:p.x+dx,z:p.z+dz},nk=key(n);if(!seen.has(nk)&&!collides(area,n.x,n.z)){seen.add(nk);came.set(nk,p);open.push(n);}}}return [];
}
function availableSpots(s,now=Date.now(),includeHidden=false){const a=ensure(s),list=[...AREAS[a.area].spots];if(a.area==='ranch')for(let i=0;i<(s.ranch?.plots.length||3);i++)list.push({id:'crop-'+i,x:-2+(i%3)*2,z:-5+Math.floor(i/3)*2,type:'crop',index:i,label:'Moonberry field '+(i+1)});return list.filter(p=>(includeHidden||!p.ambush)&&!remainingSpawn(s,p,now)&&!has(s,'win:'+p.id)&&!has(s,'rescue:'+p.id)&&!has(s,'chest:'+p.id));}
function nearest(s,max=2.3){const a=ensure(s);return availableSpots(s).map(p=>({...p,distance:Math.hypot(a.x-p.x,a.z-p.z)})).filter(p=>p.distance<=max).sort((p,q)=>p.distance-q.distance)[0]||null;}
function tapSpot(s,point){if(!point||![point.x,point.z].every(Number.isFinite))return null;return availableSpots(s).map(p=>({...p,distance:Math.hypot(point.x-p.x,point.z-p.z)})).filter(p=>p.distance<=(p.type==='boss'?2:1.25)).sort((a,b)=>a.distance-b.distance)[0]||null;}
function encounterBlock(s,spot){if(s.battle)return'Finish the current encounter or retreat first.';if(!spot||!['encounter','boss'].includes(spot.type))return'No encounter is available.';if(remainingSpawn(s,spot))return'This wild monster is respawning.';if(has(s,'win:'+spot.id))return'This guardian is already cleared. Continue to the next room.';if(!s.stage)return'Hatch your starter at the ranch before fighting.';if(s.sleeping)return'Your companion is sleeping. Open Bag to wake it before fighting.';const need=spot.need??(spot.type==='boss'?3:1);if(s.level<need)return'Reach level '+need+' before facing '+(spot.name||'the Hollow Herald')+'. Claim completed quests in the Journal for EXP.';if(s.hp<15||s.energy<8)return'You need at least 15 HP and 8 energy to fight. Open Bag for a potion, energy snack, or rest.';return'';}
function aggro(s,now=Date.now()){
 if(s.battle||!s.stage||s.sleeping||s.hp<15||s.energy<8)return null;
 const a=ensure(s),near=availableSpots(s,now,true).filter(p=>p.respawn).map(p=>({p,d:Math.hypot(p.x-a.x,p.z-a.z)})).filter(v=>v.d<=2.1).sort((x,y)=>x.d-y.d);
 return near.find(({p,d})=>Array.from({length:Math.round(d*5)},(_,i)=>i+1).every((k,_,samples)=>{
  const f=k/(samples.length+1);return !collides(a.area,a.x+(p.x-a.x)*f,a.z+(p.z-a.z)*f,.07);
 }))?.p||null;
}
function gate(s,id){return !id||has(s,'switch:'+id)||has(s,'win:'+id);}
function travel(s,p){if(s.battle||!p||!AREAS[p.to]||!gate(s,p.gate))return'The passage is sealed. Clear its mechanism or guardian first.';const a=ensure(s);a.area=p.to;a.x=p.tx;a.z=p.tz;flag(s,'visit:'+p.to);if(p.to==='ranch'||p.to==='village')a.checkpoint={area:p.to,x:p.tx,z:p.tz};return AREAS[p.to].name;}
function phase(hp,max){return hp>max*2/3?1:hp>max/3?2:3;}
function encounter(s,spot,E){const blocked=encounterBlock(s,spot);if(blocked)return blocked;const index=E.MONSTERS.findIndex(m=>m.id===spot.enemy);if(index<0)return'Encounter data is unavailable.';const msg=E.encounter(s,0,()=>0,index);if(!s.battle)return msg;s.battle.enemy=index;s.battle.world={area:ensure(s).area,id:spot.id};s.battle.hp=foeStats(s.battle,E.MONSTERS[index]).hp;if(spot.type==='boss')s.battle.phase=1;s.battle.log=['The '+E.MONSTERS[index].name+' confronts you.'];return s.battle.log[0];}
function recordWin(s,b){if(b?.world&&!encounterSpot(b)?.respawn&&(b.hp===0||b.capture?.outcome==='caught'))flag(s,'win:'+b.world.id);}
function interact(s,p,E,R){if(!p)return'Walk closer to an object or NPC.';if(s.battle)return'Finish the encounter first.';const a=ensure(s);if(p.type==='portal')return travel(s,p);if(p.gate&&!gate(s,p.gate))return'Clear the guardian first.';if(p.type==='switch'){if(has(s,'switch:'+p.id))return'The waterwheel is already restored.';if(!s.stage)return'Bring your companion. Any starter can restore this mechanism.';if(s.energy<5)return'Your companion needs 5 energy. Rest or use an energy snack.';s.energy-=5;flag(s,'switch:'+p.id);return(s.ranch?.active?.element||'Your companion')+' resonates with the pump. Its hand-crank provides the missing elements. Passage restored.';}
 if(p.type==='chest'){if(has(s,'chest:'+p.id))return'This cache is empty.';flag(s,'chest:'+p.id);s.gold+=12;R.ensure(s).inventory.small++;return'Explorer cache: +12 gold and a small potion.';}
 if(p.type==='rescue'){if(has(s,'rescue:'+p.id))return'The companion is already safe.';if(!has(s,'win:archive-elite'))return'The archive elite blocks the cage. Defeat it first.';const r=R.ensure(s),id=E.MONSTERS.find(m=>!m.boss&&m.id!=='hollowyrm'&&r.active?.species!==m.id&&!r.pets.some(p=>p.meta.species===m.id))?.id;if(!id){flag(s,'rescue:'+p.id);return'Every eligible species is already safe at your ranch. The empty cage is secured.';}if(!R.recruit(s,id))return'Make room at the ranch before rescuing this companion.';flag(s,'rescue:'+p.id);return'Rescued '+E.MONSTERS.find(m=>m.id===id).name+'! This is a one-time quest rescue; wild monsters still require snares.';}
 if(p.type==='memory'){flag(s,'memory:guardian');return'Light and Darkness were witnesses, not the source. A third voice spoke from the First Heart. The name has been erased.';}
 if(p.type==='checkpoint'){a.checkpoint={area:a.area,x:a.x,z:a.z};return'Dungeon checkpoint saved. Retreat returns you here.';}
 if(p.type==='crop'){const c=s.ranch?.plots[p.index];return R.farm(s,p.index,!c?'plant':!c.watered?'water':'harvest');}
 if(p.npc)flag(s,'talk:'+p.npc);return null;
}
function safePosition(area,pos){
 if(!collides(area,pos.x,pos.z))return{x:pos.x,z:pos.z};
 const map=AREAS[area];let best=map.spawn,d=Math.hypot(pos.x-best.x,pos.z-best.z);
 for(let x=-map.size+1;x<map.size;x++)for(let z=-map.size+1;z<map.size;z++){
  const n=Math.hypot(x-pos.x,z-pos.z);
  if(n<d&&!collides(area,x,z)){d=n;best={x,z};}
 }
 return {...best};
}
function restoreCheckpoint(s){const a=ensure(s),p=a.checkpoint;a.area=p.area;Object.assign(a,safePosition(p.area,p));return AREAS[a.area].name;}
function portrait(id,mood='calm'){const art=typeof module!=='undefined'?require('./ui-art.js'):root.GhostIllustrations;if(art?.NPC_ROWS&&Object.hasOwn(art.NPC_ROWS,id))return art.portrait(id,mood,NPCS[id]?.name||id);const p=NPCS[id]||NPCS.kat,row=p.row??2,col=Math.max(0,['calm','happy','determined','worried'].indexOf(mood));return`<span class="canon-portrait" role="img" aria-label="${p.name}, ${mood}" style="background-position:${col*100/3}% ${row*50}%"></span>`;}
function dialogue(s,id){const n=NPCS[id]||NPCS.kat;flag(s,'talk:'+id);const lines={mara:['That farm was left to you, not to the council. Take the south road. Mend one field before you try to mend the world.','A strange mark was found near the ruins. I will keep Mossbell safe while you investigate.'],kat:['Welcome to Mossbell! I’m Kat. Start at the ranch, choose an affinity and care for the egg. Your companion chooses its own shape.','The Null Order is searching the ruins for First Heart fragments. Watch the Herald’s warning: its third attack is the dangerous one.'],tobin:['Parents must be adults, well rested, and compatible. Breeding is a promise to two creatures, not a way to use them up.','Level 5, 30 bond, 30 energy, a matching habitat and a breeding treat. Both parents stay home.'],seren:['Strength without recovery makes a frightened fighter. Choose one stat and practice carefully.','Training points and level EXP grow separately. Do not rush a tired companion.'],vey:['A black mark? I have seen that pattern on crates bound for the Null Order. I would rather sell you food than answers.','Bring basic supplies. Aether Snares need a weakened monster; a knockout cannot recruit one.'],light:['The First Heart broke before our story was written. The Dark Protector remembers the same night differently.','Nythera was a name spoken before this village existed. The Dark Force carries her will; it does not define the Dark Protector.'],dark:['Do not mistake my shadow for corruption. I protect the creatures the Light could not reach.','Nihiloth is a wound in this world. A wound is not always the hand that made it.']};return{id,name:n.name,role:n.role,lines:lines[id]||['The trail ahead is not ready yet.'],expression:id==='dark'?'determined':'calm'};}
const api={safePosition,RESPAWN_MS,remainingSpawn,resolveSpawn,foeStats,aggro,BOSS_TRIALS,TITLES,CAMPAIGN,NPCS,FACTIONS,FUTURE_NPCS,AREAS,QUESTS,ensure,valid,has,flag,quest,objective,claim,collides,move,conversationStage,path,availableSpots,tapSpot,encounterBlock,nearest,gate,travel,phase,encounter,recordWin,interact,restoreCheckpoint,portrait,dialogue};if(typeof module!=='undefined')module.exports=api;else root.GhostWorldCore=api;
})(typeof window!=='undefined'?window:globalThis);
