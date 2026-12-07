/* Local tactics: bounded per-companion experience and telegraphed encounter counters. */
(function(root){'use strict';
const MOVES=['attack','skill','guard'], TURNS=6, MEMORY=24;
const bounded=(value,max,check)=>value===undefined||Array.isArray(value)&&value.length<=max&&Array.from(value).every(check);
const validTurns=value=>bounded(value,TURNS,k=>MOVES.includes(k));
const validMemory=value=>bounded(value,MEMORY,row=>row&&MOVES.includes(row.move)&&Number.isInteger(row.result)&&Math.abs(row.result)<=2);
function intent(b){
 if(b.turn%3===2)return 'signature';
 const moves=b.tactics||[];
 if(moves.length<3)return 'normal';
 const recent=moves.slice(-4);
 for(const k of MOVES)if(recent.filter(x=>x===k).length>=3)return {attack:'brace',skill:'ward',guard:'feint'}[k];
 return 'normal';
}
const tell={signature:'Signature skill incoming.',brace:'Bracing for another Quick Strike. Try a skill.',ward:'Warding against another skill. Try a Quick Strike.',feint:'Feinting around a repeated Guard. An attack interrupts it.',normal:''};
function observe(b,a){if(MOVES.includes(a))b.tactics=[...(b.tactics||[]),a].slice(-TURNS);}
function learn(p,move,result){
 if(p&&MOVES.includes(move))p.battleMemory=[...(p.battleMemory||[]),{move,result:Math.min(2,Math.max(-2,Math.round(result)))}].slice(-MEMORY);
}
function recommend(s,E){
 const b=s.battle;if(!b)return null;
 const foe=E.world.foeStats(b,E.MONSTERS[b.enemy]),p=s.ranch?.active,k=E.skills.forPet(p),max=E.maxHP(s),hp=s.hp/max;
 const read=intent(b),mult=E.ranch?.matchup(p,foe.id==='mirejaw'?'Mud':[foe.kind,foe.secondary].filter(Boolean))||1;
 const usable=b.focus>0&&!E.skills.remaining(b), stats=E.ranch&&p?E.ranch.stats(s):null;
 const bias=a=>{
   const rows=(p?.battleMemory||[]).filter(r=>r.move===a);
   const learned=rows.reduce((sum,row)=>sum+row.result,0)/(rows.length+3)*8;
   return learned+(({Brave:{attack:3},Curious:{skill:3},Gentle:{guard:3},Playful:{attack:1,skill:2}})[p?.personality]?.[a]||0);
 };
 const hit=8+(stats?.ATK??s.level*3)+Math.max(0,s.stage-1)*3;
 const shield=E.skills.mitigation(b.skills?.player||{},b.skills?.enemy||{});
 const quick=hit*mult*shield*(read==='brace'?.7:1);
 const strike=(8+(stats?.[k.stat]??s.level*3)+Math.max(0,s.stage-1)*3+8)*k.power*mult*shield*(read==='ward'?.7:1);
 const candidates=[
  {action:'attack',score:quick+bias('attack')+(read==='feint'?8:0)+(quick>=b.hp?25:0),label:'Quick Strike',risk:read==='brace'?'The opponent is braced against it.':'Leaves you open to the counter.'},
  {action:'guard',score:quick*.45+bias('guard')+(b.focus===0?quick*.35:0)+(read==='signature'?quick*(hp<.65?2.7:1.7):0)-(read==='feint'?quick:0),label:'Guard',risk:read==='feint'?'The feint partly bypasses Guard.':'Restores focus but deals no direct damage.'}
 ];
 if(usable)candidates.push({action:'skill',score:strike*.82+bias('skill')+(k.heal||0)*max*(1-hp)+((k.shield||0)+(k.weaken||0))*foe.atk+(strike>=b.hp?25:0)-(read==='signature'&&hp<.65?quick*.35:0),label:k.name,risk:read==='ward'?'The opponent is warded against it.':'Uses focus and starts cooldown.'});
 if(s.potions>0&&hp<=.35)candidates.push({action:'potion',score:Math.max(...candidates.map(x=>x.score))+1,label:'Potion',risk:'Uses one tonic. The enemy still gets a turn.'});
 const best=candidates.reduce((a,c)=>c.score>a.score?c:a);
 return {...best,telegraph:tell[read],autoSafe:hp>.35&&best.action!=='potion'};
}
const api={validTurns,validMemory,intent,tell,observe,learn,recommend};
if(typeof module!=='undefined')module.exports=api;else root.GhostTactics=api;
})(typeof window!=='undefined'?window:globalThis);
