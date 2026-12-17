(function(){
var $=function(i){return document.getElementById(i)},mk=GO.mk,P=[],tag='',qs='',curPl=null;
function on(){return P.filter(function(p){return p&&p.on!==false&&p.slug})}
var RIO=null;
function reveal(root,sel){if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
 if(!RIO)RIO=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;var e=x.target;RIO.unobserve(e);e.classList.add('in');
  var d=parseInt(e.style.getPropertyValue('--d'))||0;setTimeout(function(){e.classList.remove('rv','in');e.style.removeProperty('--d')},1400+d)})},{threshold:.12});
 [].forEach.call((root||document).querySelectorAll(sel),function(e){if(e.classList.contains('rv')||e.dataset.rv)return;e.dataset.rv=1;
  var i=e.parentNode?[].indexOf.call(e.parentNode.children,e):0;e.style.setProperty('--d',Math.min(i,8)*70+'ms');e.classList.add('rv');RIO.observe(e)})}
function tvStop(){var b=document.querySelector('.player');if(b&&b._rest)b._rest()}
function listView(){var g=$('grid'),ch=$('chips'),all=on(),tags=[];all.forEach(function(p){if(p.tag&&tags.indexOf(p.tag)<0)tags.push(p.tag)});
 ch.textContent='';if(tags.length){['Wszystkie'].concat(tags).forEach(function(t){var b=mk('button','',t);b.type='button';if((t==='Wszystkie'&&!tag)||t===tag)b.className='on';b.onclick=function(){tag=t==='Wszystkie'?'':t;listView()};ch.append(b)})}
 var q=qs.trim().toLowerCase(),list=all.filter(function(p){return(!tag||p.tag===tag)&&(!q||(p.title+' '+(p.desc||'')+' '+(p.tag||'')).toLowerCase().indexOf(q)>=0)});
 g.textContent='';if(!list.length)return g.append(mk('p','empty',all.length?'Nic nie znaleziono.':'Programy pojawią się wkrótce.'));
 list.forEach(function(p){g.append(GO.card(p))});reveal(g,'.pcard')}
function detail(p){var v=$('v-detail');v.textContent='';document.title=p.title+' – Lëtz Go';
 var seas=GO.norm(p).filter(function(s){return s&&(s.episodes||[]).length}),si=0,pl=null,now=null,sk=GO.skin(p,seas[0]),sig=JSON.stringify([sk.theme,sk.bgImg,sk.titleImg,sk.textTitle,sk.titleAlign,sk.titleSize,sk.titleX,sk.titleY,sk.tag,sk.year,sk.desc,sk.epCount,sk.mob]);
 GO.vars(sk,document.body);var hero=GO.hero(sk);v.append(hero);var w=mk('div','wrap');
 /* przełączenie sezonu = przełączenie szaty graficznej (kolory, tło, logo) */
 function applySkin(){var q=GO.skin(p,seas[si]),s2=JSON.stringify([q.theme,q.bgImg,q.titleImg,q.textTitle,q.titleAlign,q.titleSize,q.titleX,q.titleY,q.tag,q.year,q.desc,q.epCount,q.mob]);if(s2===sig)return;
  var old=JSON.parse(sig);sig=s2;GO.vars(q,document.body);GO.vars(q,hero);
  var bg=hero.querySelector('.dh-bg');
  if(bg&&old[1]!==q.bgImg){bg.style.opacity=0;setTimeout(function(){if(!q.bgImg){bg.style.backgroundImage='none';bg.style.opacity=1;return}
   var u=q.bgImg,im=new Image();im.onload=im.onerror=function(){bg.style.backgroundImage='url("'+u+'")';bg.style.opacity=1};im.src=u},260)}
  var t=hero.querySelector('.ptitle');if(t&&(old[2]!==q.titleImg||old[3]!==q.textTitle||old[4]!==q.titleAlign||old[5]!==q.titleSize)){var nt=GO.title(q,function(x){return x},'h1');t.parentNode.replaceChild(nt,t)}
  if(old[8]!==q.tag||old[9]!==q.year||old[10]!==q.desc||old[11]!==q.epCount){[].forEach.call(hero.querySelectorAll('.dh-meta,.dh-desc'),function(e){e.remove()});var tt=hero.querySelector('.ptitle'),tx=GO.heroText(q);for(var i=tx.length-1;i>=0;i--)tt.after(tx[i])}}
 var stage=mk('div','stage');stage.hidden=true;var sw=mk('div','stabs'),eg=mk('div','eg');
 function nextOf(a,b){if(b+1<seas[a].episodes.length)return[a,b+1];if(a+1<seas.length)return[a+1,0];return null}
 function play(a,b,scroll){var e=seas[a].episodes[b];if(!e)return;now=[a,b];if(pl)pl.destroy();stage.textContent='';var nx=nextOf(a,b);
  pl=GO.player(e.v,{autoplay:true,title:e.t||p.title,onNext:nx?function(){si=nx[0];tiles();play(nx[0],nx[1],false)}:null});
  if(!pl){stage.append(mk('p','empty','Ten odcinek ma niepoprawny link do YouTube.'));stage.hidden=false;return}
  curPl=pl;stage.append(pl.el);var inf=mk('div','stage-i'),d=mk('div');d.append(mk('h3','',e.t||'Odcinek '+(b+1)));if(e.d)d.append(mk('p','',e.d));inf.append(d);stage.append(inf);stage.hidden=false;
  [].forEach.call(eg.querySelectorAll('.et'),function(x){x.classList.toggle('on',+x.dataset.s===a&&+x.dataset.i===b)});if(scroll)stage.scrollIntoView({behavior:'smooth',block:'start'});pl.el.focus({preventScroll:true})}
 function tiles(){applySkin();eg.textContent='';var eps=(seas[si]&&seas[si].episodes)||[];
  [].forEach.call(sw.children,function(x,k){x.classList.toggle('on',k===si)});
  eps.forEach(function(e,i){var a=mk('a','et'),th=mk('div','th'),t=GO.thumb(e);a.href='#'+p.slug;a.dataset.s=si;a.dataset.i=i;if(now&&now[0]===si&&now[1]===i)a.classList.add('on');
   if(t){var im=mk('img');im.src=t;im.alt='';im.loading='lazy';th.append(im)}th.append(mk('span','no','Odc. '+(i+1)));
   a.append(th,mk('strong','',e.t||'Odcinek '+(i+1)));if(e.d)a.append(mk('small','',e.d));a.onclick=function(ev){ev.preventDefault();play(si,i,true)};eg.append(a)});reveal(eg,'.et')}
 var hb=v.querySelector('.dh-in');
 if(seas.length){var b=mk('button','btn','▶ Oglądaj');b.type='button';b.onclick=function(){si=0;tiles();play(0,0,true)};hb.append(b)}
 var back=mk('a','back','← Wszystkie programy');back.href='#programy';hb.append(document.createElement('br'),back);
 w.append(stage);
 if(!seas.length)w.append(mk('p','empty','Odcinki pojawią się wkrótce.'));
 else{if(seas.length>1||(seas[0].name||'').trim()){seas.forEach(function(s,k){var b=mk('button','',(s.name||'').trim()||'Sezon '+(k+1));b.type='button';if(s.theme&&s.theme.accent)b.style.setProperty('--sa',s.theme.accent);b.onclick=function(){si=k;tiles()};sw.append(b)});w.append(sw)}else w.append(mk('h2','sec','Odcinki'));
  w.append(eg);tiles()}
 v.append(w)}
function route(){if(curPl){curPl.destroy();curPl=null}var h=decodeURIComponent((location.hash||'#tv').slice(1))||'tv',view='tv',p=null;
 if(h==='tv')view='tv';else if(h==='programy')view='list';else{p=on().filter(function(x){return x.slug===h})[0];view=p?'detail':'list'}
 if(view!=='tv')tvStop();if(view!=='detail')$('v-detail').textContent='';
 ['tv','list','detail'].forEach(function(k){$('v-'+k).classList.toggle('on',k===view)});
 if(view!=='detail'){GO.unvars(document.body);if(view==='tv')document.title='Lëtz Go – Lëtz TV';}
 [].forEach.call(document.querySelectorAll('.tabs a'),function(a){a.classList.toggle('on',(a.dataset.t==='tv'&&view==='tv')||(a.dataset.t==='programy'&&view!=='tv'))});
 if(view==='list'){document.title='Programy – Lëtz Go';listView()}
 if(view==='detail')detail(p);
 reveal(document,'h2.sec,.stabs');scrollTo(0,0)}
$('q').oninput=function(){qs=this.value;listView()};
addEventListener('hashchange',route);
fetch('/go/programs.json?'+Date.now(),{cache:'no-cache'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}).then(function(j){P=(j&&j.programs)||[];route()});
})();
