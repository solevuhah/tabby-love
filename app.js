(() => {
'use strict';
const $ = id => document.getElementById(id);
const tg = window.Telegram?.WebApp;
const API = 'https://tabby-love.sonlebedevv2.workers.dev/api';
const RESET_KEY = 'tabby-love-global-reset-v1';
const catImage = 'assets/cats/tabby_gray_cat_nyasticks/png/file_160931037.png';
const products = [
 {id:'ball',name:'Клубочек',emoji:'🧶',price:80,income:1,click:1},
 {id:'mouse',name:'Игрушечная мышка',emoji:'🐭',price:180,income:2,click:2},
 {id:'scratch',name:'Когтеточка',emoji:'🪵',price:420,income:4,click:3},
 {id:'fountain',name:'Фонтанчик',emoji:'⛲',price:900,income:7,click:4},
 {id:'cushion',name:'Мягкая подушка',emoji:'🛏️',price:1800,income:12,click:6},
 {id:'tower',name:'Игровой комплекс',emoji:'🏰',price:4200,income:24,click:10}
];
const fresh = () => ({version:1,name:'Пончик',coins:120,level:1,xp:0,hunger:85,happy:90,energy:80,clean:95,items:{},totalClicks:0,totalEarned:0,last:Date.now(),needsAt:Date.now(),globalResetAt:0});
let state=null, resetAt=0, ready=false, dirty=false, saving=false, saveTimer=0, toastTimer=0;
function say(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400);}
function gate(message){$('gateText').textContent=message;}
function auth(){const data=tg?.initData;if(!data)throw new Error('Открой игру кнопкой в Telegram-боте, чтобы подключить сохранение.');return data;}
async function request(action,data){
 const response=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,initData:auth(),data:data||null})});
 let result;try{result=await response.json();}catch{throw new Error('Сервер вернул неверный ответ.');}
 if(!response.ok||result?.ok!==true)throw new Error(result?.error||'Ошибка облачного сохранения.');
 return result;
}
function normalize(raw){
 const s={...fresh(),...(raw||{})};
 s.coins=Math.max(0,Math.floor(Number(s.coins)||0));s.level=Math.max(1,Math.floor(Number(s.level)||1));s.xp=Math.max(0,Number(s.xp)||0);
 for(const k of ['hunger','happy','energy','clean'])s[k]=Math.max(0,Math.min(100,Number(s[k]??fresh()[k])));
 s.items=s.items&&typeof s.items==='object'?s.items:{};
 s.totalClicks=Math.max(0,Number(s.totalClicks)||0);s.totalEarned=Math.max(0,Number(s.totalEarned)||0);
 return s;
}
function income(){return 1+products.reduce((n,p)=>n+(Number(state.items[p.id])||0)*p.income,0);}
function clickPower(){return 1+products.reduce((n,p)=>n+(Number(state.items[p.id])||0)*p.click,0);}
function needXP(){return Math.floor(100*Math.pow(1.32,state.level-1));}
function levelUp(amount){state.xp+=amount;while(state.xp>=needXP()){state.xp-=needXP();state.level++;state.coins+=30+state.level*7;}}
function setBar(key,value){$(key+'Val').textContent=Math.round(value)+'%';$(key+'Bar').style.width=value+'%';}
function render(){
 $('coins').textContent=Math.floor(state.coins).toLocaleString('ru-RU');$('petName').textContent=state.name;
 $('level').textContent=state.level;$('xpText').textContent=Math.floor(state.xp)+' / '+needXP()+' опыта';
 $('income').textContent=income()+' 🪙/сек';$('clickValue').textContent='+'+clickPower()+' 🪙';
 setBar('hunger',state.hunger);setBar('happy',state.happy);setBar('energy',state.energy);setBar('clean',state.clean);
 $('mood').textContent=state.hunger<20?'котик проголодался':state.energy<20?'хочет спать':state.happy<25?'немного грустит':'довольный котик ♡';
 $('shop').innerHTML=products.map(p=>{const lv=Number(state.items[p.id])||0,cost=Math.floor(p.price*Math.pow(1.7,lv));return '<div class="shop-row"><div><strong>'+p.emoji+' '+p.name+'</strong><small>Уровень '+lv+' · +'+p.income+' доход/сек</small></div><button data-buy="'+p.id+'" '+(state.coins<cost?'disabled':'')+'>Улучшить · '+cost+' 🪙</button></div>';}).join('');
 document.querySelectorAll('[data-buy]').forEach(b=>b.addEventListener('click',()=>buy(b.dataset.buy)));
}
function scheduleSave(){
 if(!ready)return;dirty=true;$('saveStatus').textContent='☁️ Сохраняем…';
 clearTimeout(saveTimer);saveTimer=setTimeout(flushSave,1800);
}
async function flushSave(){
 if(!ready||saving||!dirty)return;
 saving=true;dirty=false;const snapshot=JSON.parse(JSON.stringify(state));snapshot.last=Math.max(Date.now(),resetAt+1);snapshot.globalResetAt=resetAt;state.last=snapshot.last;
 try{
  await request('save',snapshot);
  $('saveStatus').textContent='☁️ Сохранено в облаке';
 }catch(error){
  dirty=true;$('saveStatus').textContent='⚠️ Нет связи с облаком — прогресс не подтверждён';
  gate('Связь с облаком прервалась. Прогресс не сбрасываем. Проверь соединение и нажми «Повторить».');
  $('retryButton')?.remove();
  const button=document.createElement('button');button.id='retryButton';button.textContent='Повторить';button.className='retry';button.onclick=()=>{button.remove();flushSave();};$('loading').querySelector('.gate-card').append(button);
 }finally{
  saving=false;if(dirty&&ready){clearTimeout(saveTimer);saveTimer=setTimeout(flushSave,4000);}
 }
}
function act(action){
 if(!ready)return;
 if(action==='click'){
  const earned=clickPower();state.coins+=earned;state.totalEarned+=earned;state.totalClicks++;state.energy=Math.max(0,state.energy-1);state.hunger=Math.max(0,state.hunger-.3);levelUp(2);say('+'+earned+' монеток! 🪙');
 }else if(action==='feed'){state.hunger=Math.min(100,state.hunger+35);state.happy=Math.min(100,state.happy+3);}
 else if(action==='play'){if(state.energy<20)return say('Котик устал.');state.energy-=20;state.happy=Math.min(100,state.happy+15);state.hunger=Math.max(0,state.hunger-5);levelUp(8);}
 else if(action==='pet'){state.happy=Math.min(100,state.happy+8);state.energy=Math.max(0,state.energy-2);levelUp(2);}
 else if(action==='wash'){state.clean=Math.min(100,state.clean+45);state.happy=Math.min(100,state.happy+2);}
 else if(action==='sleep'){state.energy=Math.min(100,state.energy+40);state.hunger=Math.max(0,state.hunger-5);}
 render();scheduleSave();
}
function buy(id){
 const p=products.find(x=>x.id===id);if(!p)return;const lv=Number(state.items[id])||0,cost=Math.floor(p.price*Math.pow(1.7,lv));
 if(state.coins<cost)return say('Не хватает монеток.');
 state.coins-=cost;state.items[id]=lv+1;render();scheduleSave();say(p.name+' улучшен!');
}
function decay(ms){const m=Math.max(0,ms)/60000;state.hunger=Math.max(0,state.hunger-m*2.4);state.happy=Math.max(0,state.happy-m*1.4);state.energy=Math.max(0,state.energy-m*1.8);state.clean=Math.max(0,state.clean-m*1.8);}
async function boot(){
 try{
  if(tg){tg.ready();tg.expand();tg.setHeaderColor('#171019');tg.setBackgroundColor('#100d13');}
  const loaded=await request('load');resetAt=Number(loaded.resetAt)||0;
  let saved=loaded.save;
  if(saved&&Number(saved.globalResetAt||0)!==resetAt)saved=null;
  state=saved?normalize(saved):fresh();state.globalResetAt=resetAt;
  const now=Date.now(),elapsed=Math.max(0,Math.min(12*60*60*1000,now-(Number(state.last)||now)));
  if(elapsed>1000){const earned=Math.floor(income()*elapsed/1000);state.coins+=earned;state.totalEarned+=earned;decay(elapsed);}
  state.last=now;state.needsAt=now;
  // Confirm a valid cloud save before showing the playable game.
  const first=JSON.parse(JSON.stringify(state));first.last=Math.max(Date.now(),resetAt+1);first.globalResetAt=resetAt;
  await request('save',first);state.last=first.last;
  ready=true;$('loading').hidden=true;$('app').hidden=false;render();scheduleSave();
 }catch(error){
  gate(error.message+' Ничего не удалено.');const button=document.createElement('button');button.textContent='Повторить';button.className='retry';button.onclick=()=>{button.remove();boot();};$('loading').querySelector('.gate-card').append(button);
 }
}
$('petWrap').addEventListener('click',()=>act('click'));
document.querySelectorAll('[data-care]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.care)));
$('renameBtn').addEventListener('click',()=>{if(!ready)return;const name=prompt('Как назовём котика?',state.name);if(name&&name.trim()){state.name=name.trim().slice(0,18);render();scheduleSave();}});
setInterval(()=>{if(!ready)return;state.coins+=income();state.totalEarned+=income();decay(1000);render();scheduleSave();},1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushSave();});
window.addEventListener('pagehide',()=>{if(ready){dirty=true;flushSave();}});
boot();
})();