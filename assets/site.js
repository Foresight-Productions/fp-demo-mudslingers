(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],D=document,TEL='(509) 750-0011';
const nav=$('#nav'),tg=$('.nav-toggle');if(tg){const set=o=>{nav.classList.toggle('open',o);tg.setAttribute('aria-expanded',o);tg.setAttribute('aria-label',o?'Close menu':'Open menu')};
tg.onclick=()=>set(!nav.classList.contains('open'));$$('.nav-links a').forEach(a=>a.addEventListener('click',()=>set(false)));addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);tg.focus()}})}
const bar=$('#bar'),form=$('#form'),plan=$('.send');if(bar){const look=()=>{let on=scrollY>innerHeight*.35;for(const x of[form,plan])if(x){const r=x.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>(x===plan?0:-9e9))on=false}bar.classList.toggle('on',on)};addEventListener('scroll',look,{passive:true});addEventListener('resize',look);look()}
// posted hours, Pacific time
const op=$('#open');if(op)try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date).map(x=>[x.type,x.value])),m=+p.hour*60+ +p.minute,d=p.weekday,on=d==='Sun'?0:d==='Sat'?(m>=480&&m<720?'noon':0):(m>=360&&m<1020?'5 pm':0);op.textContent=(on?`Open now, until ${on}. `:'Closed right now. ')+op.textContent}catch(e){}
if(form)form.addEventListener('submit',e=>{e.preventDefault();$('#note').textContent=`This is a preview, so the form is not connected yet. Call ${TEL}.`});
// the sentence
const what=$('#what');if(!what)return;const how=$('#how'),a=$('#a'),b=$('#b'),town=$('#town'),box=$('#jobbox'),fin=$('#fin');let auto='';
const grow=s=>{if(CSS.supports('field-sizing','content'))return;const c=grow.c||(grow.c=D.createElement('canvas').getContext('2d')),q=getComputedStyle(s);c.font=`${q.fontWeight} ${q.fontSize} ${q.fontFamily}`;s.style.width=c.measureText(s.options[s.selectedIndex].text).width*.985+parseFloat(q.fontSize)*.95+'px'};
const inch=v=>{const w=Math.floor(v),f=Math.round((v-w)*4)/4,t={0:'',.25:'1/4',.5:'1/2',.75:'3/4',1:''}[f],n=w+(f===1?1:0);return(n||!t?n:'')+(n&&t?' ':'')+t+(n===1&&!t||(!n&&t)?' inch':' inches')};
const no={'a block wall':1,'a foundation':1,'a repair':1};
const go=user=>{const w=what.value,f=no[w]?'':how.value,x=Math.max(1,+a.value||0),y=Math.max(1,+b.value||0),slab=!no[w]&&w!=='steps';fin.hidden=!!no[w];grow(what);grow(how);
 const k=w==='a foundation'?'found':w==='steps'?'steps':no[w]?'':/red/.test(f)?'red':/stamped/.test(f)?'gray':/plain/.test(f)?'plain':'';
 $$('#shot img').forEach(i=>i.classList.toggle('on',i.dataset.k===k));$('#shot').classList.toggle('none',!k);
 $('#cap').textContent={found:'Ours, for a duplex.',steps:'Ours, three rounds down.',red:'Ours, in oxblood.',gray:'Ours, in slate gray.',plain:'Ours, around a pond.'}[k]||(w==='a repair'?'Take a photo of the damage and send it along. It answers most of our questions.':no[w]?'No photo of a block wall here yet. Ask to see one when you call.':'No photo of that finish here yet. Ask to see one when you call.');
 $('#fh').textContent=slab?`It will drop about ${inch(x*.24)}`:'We will measure it with you';
 $('#ft').textContent=slab?`Concrete by a house should lean away from it. We recommend 2%, drawn above at its true angle. Over ${x} feet that is about ${inch(x*.24)}${w==='a driveway'?', unless your lot already falls on its own':', enough to keep a puddle off the far edge'}.`:'Rough numbers are fine for a first call. We come out, measure and give you a free estimate.';
 const t=`I want ${w}${f?(/not picked/.test(f)?', finish not picked yet':' with '+f):''}, about ${x} by ${y} feet${town.value.trim()?', in '+town.value.trim():''}.`;
 $('#wa').href='https://wa.me/15097500011?text='+encodeURIComponent(t);go.t=t;if(user&&box&&auto&&box.value===auto){box.value=t;auto=t}};
$('#mad').addEventListener('input',()=>go(true));$('#put').addEventListener('click',()=>{if(box&&(!box.value.trim()||box.value===auto)){box.value=go.t;auto=go.t}});
go();D.fonts&&D.fonts.ready.then(()=>go())})();
