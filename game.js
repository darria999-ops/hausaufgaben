{
const L=window.LESSON;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const img=k=>`https://images.unsplash.com/${L.photos[k].id}?w=700&h=700&q=80&auto=format&fit=crop&crop=entropy`;
let voice=null;
function pickVoice(){try{voice=speechSynthesis.getVoices().find(v=>/^de/i.test(v.lang))||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function say(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=.82;if(voice)u.voice=voice;speechSynthesis.speak(u)}catch(e){}}
function media(q){return q.photo?`<img class="photo" src="${img(q.photo)}" alt="">`:q.big?`<div class="big">${esc(q.big)}</div>`:q.swatch?`<div class="sw ${q.shape==='flag'?'flag':'blob'}" style="background:${esc(q.swatch)}"></div>`:''}
const PRAISE=['Super!','Richtig!','Toll!','Prima!','Klasse!'];
let stars=0,lvl=0,round=0,lock=false,max=0;
L.levels.forEach(l=>max+=l.type==='see'||l.type==='hear'?l.keys.length:l.items.length);
function addStar(){stars++;$('#stars').textContent='⭐ '+stars}
function drawMap(){$('#map').innerHTML=L.levels.map((l,i)=>`<span class="${i<lvl?'done':i===lvl?'on':''}">${i+1}. ${esc(l.name)}</span>`).join('')}
function head(l){return `<span class="lvl">Рівень ${lvl+1} з ${L.levels.length}</span><h2>${esc(l.title)}</h2><p class="hint">${esc(l.hint)}</p>`}
function good(el,word,done){lock=true;el.classList.add('ok');addStar();$('#fb').textContent=shuf(PRAISE)[0]+' ⭐';if(word)say(word);setTimeout(()=>{lock=false;done()},1150)}
function bad(el){el.classList.add('no');$('#fb').textContent='Ще раз!';setTimeout(()=>el.classList.remove('no'),420)}
function tapes(opts,right,done,spoken){
  $('#opts').innerHTML=opts.map((o,i)=>`<button class="tape" data-i="${i}">${esc(o)}</button>`).join('');
  $('#opts').onclick=e=>{const b=e.target.closest('.tape');if(!b||lock)return;const v=opts[+b.dataset.i];v===right?good(b,spoken===false?'':v,done):bad(b)};
}
const RUN={
 see(l){const keys=shuf(l.keys);const step=()=>{if(round>=keys.length)return nextLvl();const k=keys[round];const p=L.photos[k];
   const opts=shuf([p.de,...shuf(l.keys.filter(x=>x!==k)).slice(0,3).map(x=>L.photos[x].de)]);
   $('#game').innerHTML=head(l)+`<img class="photo" src="${img(k)}" alt=""><div class="tapes" id="opts"></div><div class="fb" id="fb"></div>`;
   tapes(opts,p.de,()=>{round++;step()})};step()},
 hear(l){const keys=shuf(l.keys);const step=()=>{if(round>=keys.length)return nextLvl();const k=keys[round];const p=L.photos[k];
   const opts=shuf([k,...shuf(l.keys.filter(x=>x!==k)).slice(0,3)]);
   $('#game').innerHTML=head(l)+`<button class="say" id="sb">🔊 Hör zu!</button><div class="grid" id="opts">${opts.map(o=>`<button class="pick" data-k="${o}"><img src="${img(o)}" alt=""></button>`).join('')}</div><div class="fb" id="fb"></div>`;
   $('#sb').onclick=()=>say(p.de);setTimeout(()=>say(p.de),350);
   $('#opts').onclick=e=>{const b=e.target.closest('.pick');if(!b||lock)return;b.dataset.k===k?good(b,p.de,()=>{round++;step()}):bad(b)}};step()},
 quiz(l){const items=shuf(l.items);const step=()=>{if(round>=items.length)return nextLvl();const q=items[round];
   $('#game').innerHTML=head(l)+media(q)+`<p class="center"><span class="label">${esc(q.q)}</span></p><div class="tapes" id="opts"></div><div class="fb" id="fb"></div>`;
   tapes(shuf(q.o),q.a,()=>{say(q.say||q.a);round++;step()},false)};step()},
 listen(l){const items=shuf(l.items);const step=()=>{if(round>=items.length)return nextLvl();const q=items[round];
   $('#game').innerHTML=head(l)+media(q)+`<button class="say" id="sb">🔊 Hör zu!</button><div class="tapes" id="opts"></div><div class="fb" id="fb"></div>`;
   $('#sb').onclick=()=>say(q.say);setTimeout(()=>say(q.say),350);
   tapes(shuf(q.o),q.a,()=>{round++;step()},false)};step()},
 build(l){const items=shuf(l.items);const step=()=>{if(round>=items.length)return nextLvl();const s=items[round];const words=s.de.split(' ');let got=[];const mix=shuf(words.map((w,i)=>({w,i})));
   $('#game').innerHTML=head(l)+`<p class="uk">«${esc(s.uk)}»</p><div class="row" id="row"></div><div class="pool" id="pool"></div><div class="fb" id="fb"></div>`;
   const draw=()=>{$('#row').innerHTML=got.map(x=>`<span class="tape">${esc(x.w)}</span>`).join('');
     $('#pool').innerHTML=mix.filter(x=>!got.includes(x)).map(x=>`<button class="tape" data-i="${x.i}">${esc(x.w)}</button>`).join('')};draw();
   $('#pool').onclick=e=>{const b=e.target.closest('.tape');if(!b||lock)return;const x=mix.find(m=>m.i===+b.dataset.i);
     if(x.w===words[got.length]){got.push(x);draw();if(got.length===words.length){addStar();lock=true;$('#fb').textContent=shuf(PRAISE)[0]+' ⭐';say(s.de);setTimeout(()=>{lock=false;round++;step()},1600)}}
     else bad(b)}};step()}
};
function start(){drawMap();round=0;RUN[L.levels[lvl].type](L.levels[lvl])}
function nextLvl(){lvl++;round=0;drawMap();if(lvl>=L.levels.length)return end();
  $('#game').innerHTML=`<div class="end"><p class="center"><span class="label">Рівень ${lvl} пройдено!</span></p><h2>Далі: ${esc(L.levels[lvl].name)}</h2><button class="next" id="go">Weiter! ▶</button></div>`;
  $('#go').onclick=()=>RUN[L.levels[lvl].type](L.levels[lvl])}
function end(){$('#game').innerHTML=`<div class="end"><p class="center"><span class="label">${esc(L.done)}</span></p><h2>⭐ ${stars} з ${max}</h2><p class="hint">Зроби скрін цього екрана і надішли вчительці!</p><button class="next" id="again">Ще раз</button></div>`;
  say('Super! Tschüss!');const cols=['#e06fa5','#f9f5b8','#b2abca','#f3c4ce'];
  for(let i=0;i<36;i++){const c=document.createElement('div');c.className='conf';c.style.background=cols[i%4];c.style.left=Math.random()*100+'vw';c.style.animationDelay=Math.random()*1.2+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),4300)}
  $('#again').onclick=()=>{stars=0;$('#stars').textContent='⭐ 0';lvl=0;start()}}
$('#ttl').textContent=L.title;document.title=L.title;
$('#credit').innerHTML='Фото: <a href="https://unsplash.com" target="_blank" rel="noopener">Unsplash</a>';
start();
}
