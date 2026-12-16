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
function guide(n){
const u=course[n]
main.innerHTML=`<article><a class="back" href="#guides">${icon('left')} Study Guides</a><div class="label">Unit ${n} &nbsp; / &nbsp; ${u.years} &nbsp; / &nbsp; ${euro?'10–15':[1,9].includes(n)?'4–6':n===2?'6–8':'10–17'}% of exam</div><h1>${u.title}</h1><a class="inline" href="#timeline/${n}">${icon('time')} Open Unit ${n} Timeline</a>
<section class="intro"><h2>${u.q}</h2><p>${u.overview}</p><i>${u.terms}</i></section>
<h2>Must-knows</h2>${events.filter(e=>e.n===n).map(e=>`<section class="note"><a class="label" href="#timeline/${n}/${e.id}">${e.date}</a><div><h3>${e.title}</h3><p>${e.what} ${e.why}</p></div></section>`).join('')}
<section class="intro"><div class="label">Self-check</div><h2>${u.test}</h2><details><summary>Sample answer</summary><p>${u.answer}</p></details></section>
<div class="row"><a href="#guides">All study guides</a><a href="${n===9?'#timeline':'#unit/'+(n+1)}">${n===9?'Full timeline':'Next unit '+(n+1)} ${icon('right')}</a></div></article>`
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
const dialog=$('dialog'),input=$('input')
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[–—]/g,'-')
function results(){
const q=normalize(input.value).trim()
const matches=list.flatMap((u,i)=>normalize(['unit '+(i+1),u.title,u.terms,u.years,u.overview].join(' ')).includes(q)?[`<a href="#unit/${i+1}"><small>Unit ${i+1}</small>${u.title}</a>`]:[])
if(q)events.filter(e=>normalize([e.title,e.date,e.what,e.why].join(' ')).includes(q)).sort((a,b)=>Number(normalize(b.title).includes(q))-Number(normalize(a.title).includes(q))).forEach(e=>matches.push(`<a href="#timeline/0/${e.id}"><small>${e.date}</small>${e.title}</a>`))
$('#results').innerHTML=matches.join('')||'<p>No matches. Try another name or date.</p>'
}
input.placeholder='Search '+(euro?'AP Euro':'APUSH')+' units, events, or dates'
input.oninput=results
input.onkeydown=e=>{if(e.key==='Enter')$('#results a')?.click()}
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
document.addEventListener('click',e=>{if(e.target.closest('a')){$('nav').classList.remove('open');menu.setAttribute('aria-expanded','false')}})
function render(){
let [page,num,id]=location.hash.slice(1).split('/'),n=course[+num]?+num:0
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='unit'?'guides':page||'home')))
if(page==='timeline')timeline(n,id)
else if(page==='unit'&&n)guide(n)
else home()
document.title=($('h1').textContent===courseTitle?'':$('h1').textContent+' · ')+courseTitle+' — Folio'
if(page==='guides')$('#guides').scrollIntoView()
else scrollTo(0,0)
}
window.onhashchange=render;render()
