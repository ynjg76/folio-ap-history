const $=s=>document.querySelector(s), main=$('main')
const euro=new URLSearchParams(location.search).get('course')==='euro'
const course=euro?euroUnits:units, list=course.slice(1)
const courseTitle=euro?'AP European History':'AP U.S. History'
$('.courses a:'+(euro?'last':'first')+'-child').setAttribute('aria-current','page')
if(euro){
 document.body.classList.add('euro')
 $('footer span').textContent='Folio · Independent AP European History review'
 $('footer a').href='https://apstudents.collegeboard.org/courses/ap-european-history'
}
const marks=euro?['1450','1492','1517','1648','1789','1815','1914','1945','1989','Present']:[...list.map(u=>u.years.slice(0,4)),'Present']

const events=list.flatMap((u,i)=>u.events.map(([date,title,what,why],j)=>({date,title,what,why,id:i+1+'-'+j,n:i+1}))).sort((a,b)=>parseInt(a.date)-parseInt(b.date))
const icons={book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',time:'M1 12H23M5 12V5M12 12V19M19 12V5M3 5H7M10 19H14M17 5H21',right:'M9 5L16 12L9 19',left:'M15 5L8 12L15 19'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const links=n=>`<div class="actions"><a class="solid" href="${n?'#unit/'+n:'#guides'}">${icon('book')}${n?'Study Guide':'Browse Study Guides'}</a><a href="#timeline${n?'/'+n:''}">${icon('time')}${n?'Unit Timeline':'Explore Timeline'}</a></div>`
function home(){
main.innerHTML=`<section class="hero"><div class="flourish" aria-hidden="true">✦</div><h1>${euro?'AP European':'AP U.S.'} <i>History</i></h1><p>Study the people, ideas, and events that shaped ${euro?'Europe':'America'}<br class="wide"> with unit guides and interactive timelines.</p>${links()}</section>
<div class="ruler" aria-label="Jump to a period on the full timeline">${marks.map((year,i)=>`<a href="#timeline/0/${i===9?events.at(-1).id:(events.find(e=>parseInt(e.date)===+year)||events.find(e=>e.date.endsWith('–'+year))||events.find(e=>parseInt(e.date)>+year)).id}" aria-label="${year}, open timeline"><span>${year}</span></a>`).join('')}</div>
<section id="guides"><div class="row"><h2>Study Guides</h2><span class="meta">9 Units</span></div>${list.map((u,i)=>`<a class="unit" href="#unit/${i+1}"><span class="label">Unit ${i+1}</span><strong>${u.title}</strong><span class="years">${u.years}</span>${icon('right')}</a>`).join('')}</section>`
}
function parseNotes(raw,course){
 return raw.trim().split('\n\n').map((block,i)=>{
  const lines=block.split('\n')
  const chapters=lines.slice(0,5).map(line=>{
   const [title,brief,body,ids]=line.split('|')
   return {title,brief,body,ids:ids?ids.split(',').map(Number):[]}
  })
  const [source,prompt,analysis]=lines[5].slice(1).split('|')
  const terms=lines.slice(6).map(line=>line.split('|'))
  course[i+1].events.forEach(([date,title,what])=>terms.push([title,date+' · '+what]))
  terms.sort((a,b)=>a[0].localeCompare(b[0],'en'))
  return {chapters,source,prompt,analysis,terms}
 })
}
const notes=parseNotes(euro?europeNotes:usNotes, course)
function guide(n,mode,part){
 const u=course[n],{chapters,source,prompt,analysis,terms}=notes[n-1]
 const root='#unit/'+n,detail=mode==='detail',gloss=mode==='terms'
 const choice=detail?'detail':gloss?'terms':'review'
 const link=(key,text)=>`<a href="${root}/${key}" ${choice===key?'aria-current="page"':''}>${text}</a>`
 const check=`<section class="practice"><div class="label">Self-check</div><h2>${u.test}</h2><details><summary>Sample answer</summary><p>${u.answer}</p></details></section>`
 function evidence(i){
  const [date,title,what,why]=u.events[i]
  return `<section class="note"><a class="label" href="#timeline/${n}/${n}-${i}" aria-label="View ${date} on the timeline">${date}</a><div><h3>${title}</h3><p>${what} ${why}</p></div></section>`
 }
 const review=()=>`<section class="opening"><h2>${u.q}</h2><p>${u.overview}</p></section><div class="label">Five ideas to remember</div><ol class="keyideas">${chapters.map((c,i)=>`<li><a href="${root}/detail/${i}"><div><h3>${c.title}</h3><p>${c.brief}</p></div>${icon('right')}</a></li>`).join('')}</ol>${check}`
 const full=()=>`<details class="contents" open><summary>In this guide</summary><ol>${[...chapters.map(c=>c.title),'Working with a source'].map((t,i)=>`<li><a href="${root}/detail/${i}">${t}</a></li>`).join('')}</ol></details>
 ${chapters.map((c,i)=>`<section class="chapter" id="part${i}"><h2>${c.title}</h2><p class="lead">${c.brief}</p><p>${c.body}</p>${c.ids.length?'<div class="label evidence">Evidence from the timeline</div>'+c.ids.map(evidence).join(''):''}</section>`).join('')}
 <section class="practice chapter" id="part5"><div class="label">Working with a source</div><h2>${source}</h2><p>${prompt}</p><details><summary>Read the analysis</summary><p>${analysis}</p></details></section>${check}`
 const glossary=()=>`<section class="dictionary"><div class="row"><h2>Unit ${n} terms</h2><span class="meta" id="count">${terms.length} entries</span></div><p>Hover or focus to preview a definition. Select a term to keep it open.</p>
 <div class="row findterm"><input id="termquery" type="search" aria-label="Filter terms" placeholder="Filter terms or definitions"><button id="expand">Show all</button></div>
 <div class="words">${terms.map(([term,definition],i)=>`<div class="word" id="term${i}"><button aria-describedby="def${i}" aria-expanded="false">${term}</button><div id="def${i}" class="definition">${definition}</div></div>`).join('')}</div>
 <p id="empty" hidden>No matching terms. Try another spelling.</p></section>`
 main.innerHTML=`<article class="reading"><div class="row guidebar"><a href="#guides">${icon('left')} Study Guides</a><a href="#timeline/${n}">${icon('time')} Unit Timeline</a></div><div class="label">Unit ${n} &nbsp; / &nbsp; ${u.years} &nbsp; / &nbsp; ${euro?'10–15':[1,9].includes(n)?'4–6':n===2?'6–8':'10–17'}% of exam</div><h1>${u.title}</h1>
 <div class="modes" role="navigation" aria-label="Unit ${n} study options">${link('review','Brief Review')}${link('detail','Detailed Guide')}${link('terms','Terms')}</div>
 ${gloss?glossary():detail?full():review()}
 <div class="row endlinks"><a href="${root}/${detail?'terms':'detail'}">${detail?'Review terms':'Detailed guide'}</a><a href="${n===9?'#timeline':'#unit/'+(n+1)}">${n===9?'Full timeline':'Next unit '+(n+1)} ${icon('right')}</a></div></article>`
 if(gloss){
  const words=[...document.querySelectorAll('.word')]
  function toggle(w,open){
   w.classList.toggle('pinned',open)
   w.querySelector('button').setAttribute('aria-expanded',String(open))
  }
  function update(){
   const visible=words.filter(w=>!w.hidden)
   $('#expand').disabled=!visible.length
   $('#expand').textContent=visible.length&&visible.every(w=>w.classList.contains('pinned'))?'Hide all':'Show all'
   $('#count').textContent=visible.length+(visible.length===1?' entry':' entries')
   $('#empty').hidden=!!visible.length
  }
  words.forEach((w,i)=>{
   toggle(w,part===String(i))
   const btn=w.querySelector('button')
   btn.onclick=()=>{const open=!w.classList.contains('pinned');w.classList.toggle('dismiss',!open);toggle(w,open);update()}
   btn.onkeydown=e=>{if(e.key==='Escape'){toggle(w,false);w.classList.add('dismiss');update()}}
   w.onpointerenter=()=>w.classList.toggle('above',w.getBoundingClientRect().bottom>innerHeight-190)
   w.onpointerleave=()=>w.classList.remove('dismiss')
   btn.onblur=()=>w.classList.remove('dismiss')
  })
  $('#termquery').oninput=e=>{
   const q=normalize(e.target.value.trim())
   words.forEach((w,i)=>w.hidden=!normalize(terms[i].join(' ')).includes(q))
   update()
  }
  $('#expand').onclick=e=>{const open=e.target.textContent==='Show all';words.filter(w=>!w.hidden).forEach(w=>toggle(w,open));update()}
  update()
 }
}
function timeline(n,id){
const arr=events.filter(e=>!n||e.n===n),start=Math.max(0,arr.findIndex(e=>e.id===id))
main.innerHTML=`<section class="timeline"><div class="label">${courseTitle} &nbsp; / &nbsp; ${n?course[n].years:marks[0]+'–Present'}</div><h1>${n?'Unit '+n+' Timeline':'Full Timeline'}</h1>
<div class="row tools"><select aria-label="Timeline scope"><option value="0">All units</option>${list.map((u,i)=>`<option value="${i+1}" ${n===i+1?'selected':''}>Unit ${i+1} · ${u.years}</option>`).join('')}</select><span class="hint">Scroll sideways or select an event to explore.</span><div class="step"><button aria-label="Previous event">${icon('left')}</button><button aria-label="Next event">${icon('right')}</button></div></div>
<div class="track">${arr.map(e=>`<button><span>${e.date}</span>${e.title}</button>`).join('')}</div><section class="info" aria-live="polite"></section></section>`
const track=$('.track'),buttons=[...track.children], [prev,next]=$('.step').children
let current=start,lock=0
function show(i,move=false){
 if(!arr[i])return
 buttons[current].removeAttribute('aria-current')
 current=i
 const b=buttons[i],e=arr[i]
 b.setAttribute('aria-current','true')
 prev.disabled=!i; next.disabled=i===arr.length-1
 $('.info').innerHTML=`<div class="row"><span class="label">${e.date} &nbsp; · &nbsp; Unit ${e.n}</span><span class="meta">${i+1} of ${arr.length}</span></div><h2>${e.title}</h2><p>${e.what}</p><h3>Why it matters</h3><p>${e.why}</p><a class="inline" href="#unit/${e.n}">${icon('book')} Unit ${e.n} Study Guide</a>`
 if(move){lock=Date.now()+450;track.scrollTo({left:b.offsetLeft-(track.clientWidth-b.clientWidth)/2,behavior:move==='smooth'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})}
}
buttons.forEach((b,i)=>{
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&Date.now()>lock)show(i)}
 b.onclick=()=>show(i,'smooth')
 b.onfocus=()=>show(i)
 b.onkeydown=e=>{const target=buttons[i+({ArrowRight:1,ArrowLeft:-1}[e.key])];if(target){e.preventDefault();target.focus({preventScroll:true});show(buttons.indexOf(target),true)}}
})
prev.onclick=()=>show(current-1,'smooth');next.onclick=()=>show(current+1,'smooth')
track.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey){let old=track.scrollLeft;track.scrollLeft+=e.deltaY;if(old!==track.scrollLeft)e.preventDefault()}}
$('select').onchange=e=>location.hash='timeline/'+e.target.value+(+e.target.value===0?'/'+arr[current].id:'')
show(start,true);lock=Date.now()+100
}
const dialog=$('dialog'),input=$('dialog input')
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[–—]/g,'-')
function results(){
const q=normalize(input.value).trim()
const matches=list.flatMap((u,i)=>normalize(['unit '+(i+1),u.title,u.terms,u.years,u.overview].join(' ')).includes(q)?[`<a href="#unit/${i+1}"><small>Unit ${i+1}</small>${u.title}</a>`]:[])
if(q)events.filter(e=>normalize([e.title,e.date,e.what,e.why].join(' ')).includes(q)).sort((a,b)=>Number(normalize(b.title).includes(q))-Number(normalize(a.title).includes(q))).forEach(e=>matches.push(`<a href="#timeline/0/${e.id}"><small>${e.date}</small>${e.title}</a>`))
if(q){
 const hits=[]
 notes.forEach((note,i)=>{
  note.terms.forEach(([term],j)=>{
   if(normalize(term).includes(q)&&!course[i+1].events.some(e=>e[1]===term))hits.push([normalize(term)===q?0:1,`<a href="#unit/${i+1}/terms/${j}"><small>Unit ${i+1} · Term</small>${term}</a>`])
  })
  note.chapters.forEach((c,j)=>{if(normalize([c.title,c.body,c.brief].join(' ')).includes(q))matches.push(`<a href="#unit/${i+1}/detail/${j}"><small>Unit ${i+1} · Guide</small>${c.title}</a>`)})
 })
 matches.unshift(...hits.sort((a,b)=>a[0]-b[0]).map(h=>h[1]))
}
$('#results').innerHTML=matches.join('')||'<p>No matches. Try another name or date.</p>'
}
input.placeholder='Search '+(euro?'AP Euro':'APUSH')+' units, events, or dates'
input.oninput=results
input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#results a')?.click()}}
$('#search').onclick=()=>{input.value='';results();dialog.showModal();input.focus()}
dialog.onclick=e=>{
 const link=e.target.closest('a')
 if(e.target===dialog||link)dialog.close()
 if(link&&link.hash===location.hash)render()
}
document.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').click()}}
if(!/Mac/.test(navigator.platform))$('kbd').textContent='Ctrl K'
const menu=$('#menu')
menu.onclick=()=>menu.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
document.addEventListener('click',e=>{const a=e.target.closest('main a')
if(a&&a.hash===location.hash&&location.hash.startsWith('#unit/'))render()
if(e.target.closest('a')){$('nav').classList.remove('open');menu.setAttribute('aria-expanded','false')}})
function render(){
let [page,num,id,part]=location.hash.slice(1).split('/'),n=course[+num]?+num:0
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='unit'?'guides':page||'home')))
if(page==='timeline')timeline(n,id)
else if(page==='unit'&&n)guide(n,id,part)
else home()
document.title=($('h1').textContent===courseTitle?'':$('h1').textContent+' · ')+courseTitle+' — Folio'
if(page==='guides')$('#guides').scrollIntoView()
else if(page==='unit'&&part&&/^\d+$/.test(part)&&document.getElementById((id==='terms'?'term':'part')+part))document.getElementById((id==='terms'?'term':'part')+part).scrollIntoView()
else scrollTo(0,0)
}
window.onhashchange=render;render()
