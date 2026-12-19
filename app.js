const $ = id => document.getElementById(id);
const paths = {
  chart:'M5 20V11M12 20V4M19 20V8',
  filter:'M3 7H7M11 7H21M3 17H13M17 17H21M7 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  save:'M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z',
  left:'M20 12H4M11 5L4 12L11 19', right:'M4 12H20M13 5L20 12L13 19',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  close:'M6 6L18 18M6 18L18 6', check:'M4 12L10 18L20 6', down:'M7 10L12 15L17 10'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const subjects=['All subjects','History','Culture','Governance','Quantitative Aptitude','History & Culture'];
const modes=['All questions','Bookmarked','Missed','Unseen'];
const levels=['Medium & Hard','Medium','Hard'];
const key='recall-punjab-v1';
const state={lang:0,id:null,answers:{},saved:{},mode:0,subject:0,level:0};
try { Object.assign(state,JSON.parse(localStorage.getItem(key))); } catch {}
const dialog=document.querySelector('dialog'), panel=$('panel');
let queue, index, current, pick;
function persist(){
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch { $('number').textContent+=' · Storage unavailable'; }
}
function matches(q,mode=state.mode){
  return [true,state.saved[q.id],state.answers[q.id]==='wrong',!state.answers[q.id]][mode];
}
function filter(keep=false){
  queue=bank.filter(q=>(!state.subject||(state.subject===5?(q.s===1||q.s===2):q.s===state.subject))&&(!state.level||q.d===levels[state.level])&&matches(q));
  const found=keep?queue.findIndex(q=>q.id===state.id):-1;
  go(Math.max(0,found));
}
function go(i){
  index=i;
  current=queue[i];
  if(current) state.id=current.id;
  pick=null;
  draw();
  window.scrollTo(0,0);
}
function draw(){
  $('language').textContent=state.lang?'English':'ਪੰਜਾਬੀ';
  $('filters').classList.toggle('active',!!(state.subject||state.level||state.mode));
  $('filters').innerHTML=icon('filter')+(state.mode?modes[state.mode]:'Filters');
  const bar=document.querySelector('progress');
  bar.max=queue.length||1;
  bar.value=current?index+1:0;
  $('position').innerHTML='Question '+bar.value+' <span>of '+queue.length.toLocaleString('en-US')+'</span>'+icon('down');
  $('position').disabled=!current;
  document.querySelector('article').hidden=document.querySelector('nav').hidden=!current;
  $('empty').hidden=!!current;
  if(!current) return persist();
  const q=current, shown=pick!==null;
  const local=pair=>pair[state.lang]||pair[1-state.lang];
  $('level').textContent=q.d;
  $('level').classList.toggle('hard',q.d==='Hard');
  $('subject').textContent=subjects[q.s];
  $('subject').classList.toggle('long',q.s===4);
  $('number').textContent='Question ID · '+q.id;
  $('save').setAttribute('aria-pressed',!!state.saved[q.id]);
  $('prompt').textContent=local(q.q);
  $('prompt').lang=$('options').lang=state.lang?'pa':'en';
  $('options').replaceChildren();
  q.a.forEach((pair,i)=>{
    const b=document.createElement('button');
    b.className='choice';
    b.innerHTML='<b>'+ 'ABCD'[i]+'</b><span></span>';
    b.lastChild.textContent=local(pair);
    b.disabled=shown;
    b.onclick=()=>answer(i);
    if(shown&&(i===q.c||i===pick)){
      b.classList.add(i===q.c?'good':'bad');
      b.insertAdjacentHTML('beforeend',icon(i===q.c?'check':'close'));
    }
    $('options').append(b);
  });
  const feedback=$('feedback');
  feedback.replaceChildren();
  if(shown){
    const msg=document.createElement('strong');
    msg.textContent=pick===q.c?'Correct!':(pick===-1?'':'Incorrect. ')+'Answer · '+'ABCD'[q.c];
    feedback.append(msg,local(q.e));
  }
  $('back').disabled=index===0;
  $('reveal').innerHTML=shown?'Try again':icon('eye')+'Reveal';
  $('next').innerHTML=(index===queue.length-1?'Finish':'Next')+icon('right');
  persist();
}
function answer(i){
  pick=i;
  if(i!==null){
    if(i!==-1) state.answers[current.id]=i===current.c?'correct':'wrong';
    else state.answers[current.id]??='revealed';
  }
  draw();
  if(i!==null) $('feedback').scrollIntoView({block:'nearest'});
}
$('save').onclick=()=>{
  if(state.saved[current.id]) delete state.saved[current.id];
  else state.saved[current.id]=true;
  draw();
};
$('language').onclick=()=>{state.lang=1-state.lang;draw()};
$('reveal').onclick=()=>answer(pick===null?-1:null);
$('back').onclick=()=>go(index-1);
$('next').onclick=()=>index+1<queue.length?go(index+1):stats(true);
function openPanel(title,html){
  $('title').textContent=title;
  panel.innerHTML=html;
  dialog.showModal();
}
$('close').onclick=()=>dialog.close();
function apply(subject=0,level=0,mode=0){
  Object.assign(state,{subject,level,mode});
  dialog.close();
  filter();
}
$('all').onclick=()=>apply();
$('filters').onclick=()=>{
  const select=(name,label,items)=>'<label>'+label+'<select id="'+name+'">'+items.map(item=>'<option>'+item+'</option>').join('')+'</select></label>';
  openPanel('Practice filters',select('topic','Subject',subjects)+select('difficulty','Difficulty',levels)+select('mode','Practice set',modes)+'<small>Practice sets refresh when you apply filters or reload.</small><button class="primary" id="apply">Apply filters</button><button id="reset">Clear filters</button>');
  $('mode').selectedIndex=state.mode;
  $('topic').selectedIndex=state.subject;
  $('difficulty').selectedIndex=state.level;
  $('apply').onclick=()=>apply($('topic').selectedIndex,$('difficulty').selectedIndex,$('mode').selectedIndex);
  $('reset').onclick=()=>apply();
};
$('position').onclick=()=>{
  openPanel('Jump to question','<form><label>Position in this set (1–'+queue.length+')<input type="number" inputmode="numeric" required min="1" max="'+queue.length+'" value="'+(index+1)+'"></label><button class="primary" style="width:100%;margin-top:16px">Go</button></form>');
  panel.querySelector('form').onsubmit=e=>{e.preventDefault();dialog.close();go(panel.querySelector('input').valueAsNumber-1)};
};
function stats(end=false){
  const count=type=>Object.values(state.answers).filter(a=>a===type).length;
  const rows={'Total questions':bank.length,Correct:count('correct'),Missed:count('wrong'),'Revealed only':count('revealed'),Unseen:bank.filter(q=>matches(q,3)).length,Bookmarked:Object.keys(state.saved).length};
  openPanel(end?'End of set':'Your progress',Object.entries(rows).map(([label,n])=>'<div class="line">'+label+'<b>'+n.toLocaleString('en-US')+'</b></div>').join('')+'<small>Latest result per question across all subjects, saved in this browser.</small>'+(rows.Missed?'<button id="review">Review missed questions</button>':'')+(end?'<button class="primary" id="restart">Restart set</button>':''));
  if(rows.Missed) $('review').onclick=()=>apply(0,0,2);
  if(end) $('restart').onclick=()=>{dialog.close();filter()};
}
$('stats').onclick=()=>stats();
filter(true);
