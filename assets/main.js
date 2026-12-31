(function(){
function $$(s){return [].slice.call(document.querySelectorAll(s))}
function mk(tag,txt,st){var e=document.createElement(tag);e.textContent=txt||'';if(st)e.style.display=st;return e}
/* własne adresy stron (panel, zakładka „Strony”): RT[adres pierwotny] = adres nowy */
var RT={};
function npath(p){return p.replace(/index\.html$/,'').replace(/\/?$/,'/')}
function canon(p){p=npath(p);for(var k in RT)if(RT[k]===p)return k;return p}
function here(){return canon(location.pathname)}
function pub(u){var m=/^(\/[^?#]*)([?#].*)?$/.exec(u||'');if(!m)return u;var n=npath(m[1]);return RT[n]?RT[n]+(m[2]||''):u}
function relink(){$$('a[href^="/"]').forEach(function(a){a.setAttribute('href',pub(a.getAttribute('href')))})}
/* każda strona pod adresem /lets/… ma logo i tło z drugiego głosowania */
function letsLook(){if(npath(location.pathname).indexOf('/lets/')!==0)return;
 $$('img[src^="/assets/logo.png"],img[src^="/assets/pat.jpg"]').forEach(function(i){i.src=i.getAttribute('src').replace('/assets/logo.png','/assets/lets/logo.png').replace('/assets/pat.jpg','/assets/lets/bg.jpg')})}
function mins(t){var m=/^(\d{1,2})[:.](\d{2})/.exec((t||'').trim());return m?(+m[1])*60+(+m[2]):null}
/* losowa ramówka: plan doby z kolejki i przypięć z panelu (silnik /assets/plan.js), ten sam u każdego widza */
var GEN=false,GP=null,GK='',CC=null,GOM={};
function genOn(C){var R=C&&C.ram;return !!(R&&R.on&&window.Plan&&(C.lib||[]).some(function(p){return p&&p.d>0&&p.on!==false}))}
function genPlan(C){var R=C.ram,k=Plan.today();if(GP&&GK===k)return GP;GK=k;
 GP=Plan.build({tracks:C.lib||[],order:R.daily?[]:(R.order||[]),slots:R.slots||[],seed:(R.seed||'letz')+(R.daily?'|'+k:'')});
 /* sezon i odcinek: losowane raz na pozycję planu (ten sam wynik u każdego widza) */
 GP.forEach(function(it){it.pk=null;if(it.t){try{it.pk=Plan.episode(it.t,k,it.s,GOM)}catch(e){}}});return GP}
/* programy z Lëtz Go podpięte do ramówki: sezony i odcinki biorą się z /go/programs.json */
function needGo(C,cb){if(!(C.lib||[]).some(function(p){return p&&p.go})){return cb()}
 fetch('/go/programs.json?'+Date.now(),{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(j){
  GOM={};((j&&j.programs)||[]).forEach(function(g){if(g&&g.slug&&g.on!==false)GOM[g.slug]=g});cb()})}
function needPlan(cb){if(window.Plan)return cb();var s=document.createElement('script');s.src='/assets/plan.js?v=2';s.onload=function(){cb()};s.onerror=function(){s.remove();cb()};document.head.append(s)}
function renderSched(C){var s=document.getElementById('sched');if(!s)return;
 if(GEN){s.textContent='';genPlan(C).forEach(function(it){if(!it.t)return;var x=it.t,li=document.createElement('li'),d=document.createElement('div'),st=mk('strong','','block');
  st.append(lk(C,x.url,x.h));d.append(st,mk('small',x.p));
  if(it.pk&&it.pk.label){var eb=mk('span',it.pk.label);eb.className='ep';d.append(eb);li.dataset.ep=it.pk.label;if(it.pk.title){var et=mk('small',it.pk.title);et.className='ept';d.append(et)}}
  li.dataset.s=it.s;li.dataset.d=it.d;li.append(mk('time',Plan.fmt(it.s)),d);s.append(li)});return}
 if(!C.sched)return;s.textContent='';C.sched.forEach(function(x){var li=document.createElement('li'),d=document.createElement('div');var st=mk('strong','','block');st.append(lk(C,x.url,x.h));d.append(st,mk('small',x.p));li.append(mk('time',x.t),d);s.append(li)})}
function scrollNow(){var s=document.getElementById('sched'),n=s&&s.querySelector('li.now');if(!n)return;var r=n.getBoundingClientRect(),q=s.getBoundingClientRect();s.scrollLeft+=r.left-q.left-22}
function tick(){if(GEN&&CC&&GK&&GK!==Plan.today()){renderSched(CC);GK=Plan.today()}
 var lis=$$('.sched li');if(!lis.length)return;var d=new Date(),m=d.getHours()*60+d.getMinutes(),idx=-1,best=-1,mx=-1,mi=-1;
 if(GEN){var w=Plan.warsaw();lis.forEach(function(li,i){var a=+li.dataset.s,l=+li.dataset.d;if(w>=a&&w<a+l)idx=i})}
 else{lis.forEach(function(li,i){var x=mins(li.querySelector('time').textContent);if(x==null)return;if(x<=m&&x>=best){best=x;idx=i}if(x>mx){mx=x;mi=i}});
  if(idx<0)idx=mi}
 lis.forEach(function(li,i){li.classList.toggle('now',i===idx)});
 var n=document.getElementById('nowTitle');if(n&&idx>=0){var cl=lis[idx];n.textContent=cl.querySelector('strong').textContent+(cl.dataset.ep?' · '+cl.dataset.ep:'')}}
function texts(C){if(!C.texts)return;$$('[data-k]').forEach(function(e){var v=C.texts[e.dataset.k];if(v==null)return;e.textContent=v;if(e.tagName==='A'&&/@/.test(v))e.href='mailto:'+v});
 $$('.contact>div').forEach(function(b,i){var u=(C.texts['f'+(i+1)+'u']||'').trim(),h=b.querySelector('h3');if(!u||!h||dead(C,u))return;var t=h.textContent;h.textContent='';h.append(lk(C,u,t))})}
function lists(C){
 var n=document.querySelector('.news');if(n&&C.news){n.textContent='';C.news.forEach(function(x){var a=document.createElement('article'),h=mk('h3');h.append(lk(C,x.url,x.h));a.append(mk('time',when(x.d)||x.t),h,mk('p',x.p));n.append(a)})}
 renderSched(C);
 var h=document.querySelector('.shows');if(h&&C.shows){h.textContent='';C.shows.forEach(function(x){var c=document.createElement('div'),t=document.createElement('div');c.className='show';t.className='th';var sp=mk('span');sp.append(lk(C,x.url,x.h));t.append(sp);c.append(t,mk('p',x.p));h.append(c)})}
 var ar=document.querySelector('.arts');if(ar){ar.textContent='';var al=(C.articles||[]).filter(function(x){return !x.off&&x.slug});
  if(!al.length)ar.append(mk('p','Nie ma jeszcze żadnych artykułów.'));
  al.forEach(function(x,i){var a=document.createElement('a'),b=document.createElement('div');a.className='art-card t'+(i%3);a.href=pub('/artykuly/'+x.slug+'/');
   if(/^\/assets\/articles\//.test(x.img||'')){var im=document.createElement('img');im.src=x.img;im.alt='';im.loading='lazy';a.append(im)}
   b.append(mk('time',when(x.d)||x.t),mk('h3',x.h),mk('p',x.p));a.append(b);ar.append(a)})}}
function imgs(C){window.LV=C.imgv||'';if(!C.imgv)return;$$('img[src^="/assets/"]:not([src^="/assets/articles/"])').forEach(function(i){i.src=i.getAttribute('src').split('?')[0]+'?v='+C.imgv})}
function ytList(u){var m=/[?&]list=([\w-]+)/.exec(u||'');return m&&/youtube\.com|youtu\.be/.test(u)?m[1]:null}
function ytId(u){var m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})(?![\w-])/.exec(u);return m?m[1]:null}
function hlsLib(done,fail){if(window.Hls)return done();var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';s.onload=done;s.onerror=function(){s.remove();fail()};document.head.append(s)}
function seedRng(str){for(var i=0,h=1779033703^str.length;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);var a=(h^h>>>16)>>>0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function start(url,shuf,off,lst){off=off>0?off:0;var t0=Date.now();
 /* wspólna kolejka: ta sama losowa kolejność filmów i to samo miejsce w filmie u każdego widza */
 var slotKey=url+'|'+Math.round((Date.now()/1000-off)/60);
 function where(shift){var n=lst.length,T=0,i,c,prev=-1,ord;lst.forEach(function(x){T+=x[1]});
  var el=off+(Date.now()-t0)/1000+(shift||0),cyc=Math.floor(el/T),r=el-cyc*T;
  for(c=0;c<=cyc;c++){var rg=seedRng(slotKey+'#'+c);ord=[];for(i=0;i<n;i++)ord.push(i);
   for(i=n-1;i>0;i--){var j=Math.floor(rg()*(i+1)),x=ord[i];ord[i]=ord[j];ord[j]=x}
   if(n>1&&ord[0]===prev){var y=ord[0];ord[0]=ord[1];ord[1]=y}prev=ord[n-1]}
  for(i=0;i<n;i++){var d=lst[ord[i]][1];if(r<d)return{id:lst[ord[i]][0],pos:r,left:d-r};r-=d}
  return{id:lst[ord[0]][0],pos:0,left:lst[ord[0]][1]}}
var box=document.querySelector('.player'),note=document.getElementById('nowSmall');
 function say(t){if(note)note.textContent=t}
 function show(e,nolive){if(box.hls){box.hls.destroy();box.hls=null}if(box._msg){removeEventListener('message',box._msg);box._msg=null}if(!box._orig)box._orig=[].slice.call(box.childNodes);box.textContent='';box.classList.add('on');box.append(e);if(nolive)return;
  var lv=document.createElement('div');lv.className='live';lv.textContent='NA ŻYWO';
  var wm=document.createElement('img');wm.src='/assets/watermark.png'+(window.LV?'?v='+window.LV:'');wm.alt='';wm.setAttribute('aria-hidden','true');
  wm.style.cssText='position:absolute;inset:auto;top:12px;right:14px;width:15%;max-width:88px;height:auto;object-fit:contain;pointer-events:none;opacity:.92';
  box.append(lv,wm)}
 function rest(){if(!box._orig)return;if(box._msg){removeEventListener('message',box._msg);box._msg=null}box.textContent='';box.classList.remove('on');box._orig.forEach(function(n){box.append(n)})}
 box._rest=rest;if(!url){if(GEN){var bi=document.createElement('img');bi.src='/assets/niedostepny.jpg';bi.alt='Program niedostępny w Twoim regionie';bi.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';show(bi,true);return}return say('Transmisja ruszy wkrótce')}
 var id=ytId(url),pl=ytList(url),ch=/youtube\.com\/(?:embed\/live_stream\?channel=|channel\/)(UC[\w-]+)/.exec(url);
 if(id||ch||pl){var seq=!!(shuf&&pl&&lst&&lst.length),w0=seq?where(0):null,curId=seq?w0.id:null,lastNext=0;var f=document.createElement('iframe');f.src='https://www.youtube.com/embed/'+(seq?w0.id+'?start='+Math.floor(w0.pos)+'&autoplay=1':pl?(id||'videoseries')+'?list='+pl+'&loop=1&autoplay=1':id?id+'?autoplay=1&loop=1&playlist='+id:'live_stream?channel='+ch[1]+'&autoplay=1')+'&rel=0&playsinline=1&enablejsapi=1&controls=0&modestbranding=1&iv_load_policy=3&fs=0&disablekb=1&cc_load_policy=0&origin='+encodeURIComponent(location.origin);f.title='Transmisja Lëtz';f.allow='autoplay; encrypted-media; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';
  f.style.cssText='inset:auto;top:-30%;left:0;width:100%;height:160%';
  show(f);
  var playing=false,dur=0,ov=null,pb=document.createElement('button'),
   IP='<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
   IQ='<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  pb.type='button';pb.style.cssText='position:absolute;left:14px;bottom:14px;width:42px;height:42px;padding:0;border:0;border-radius:50%;background:rgba(17,17,17,.72);cursor:pointer;align-items:center;justify-content:center;display:none';
  function cmd(fn,a){try{f.contentWindow.postMessage(JSON.stringify({event:'command',func:fn,args:a||[]}),'*')}catch(e){}}
  var mixed=true,det=!!(shuf&&pl&&!seq),pick=-1,slotKey=url+'|'+Math.round((Date.now()/1000-off)/60);
  function live(){return dur>1?((off+(Date.now()-t0)/1000)%dur):0}
  function nextFilm(){if(Date.now()-lastNext<1500)return;lastNext=Date.now();var w=where(0);if(w.id===curId)w=where(w.left+.2);curId=w.id;cmd('loadVideoById',[{videoId:w.id,startSeconds:Math.floor(w.pos)}])}
  function toggle(){if(!playing&&seq){var w=where(0);if(w.id===curId)cmd('seekTo',[w.pos,true]);else{curId=w.id;cmd('loadVideoById',[{videoId:w.id,startSeconds:Math.floor(w.pos)}])}}if(!playing&&dur>1&&((id&&!pl)||(det&&pick>=0)))cmd('seekTo',[live(),true]);cmd(playing?'pauseVideo':'playVideo')}
  function sync(){pb.innerHTML=playing?IQ:IP;pb.setAttribute('aria-label',playing?'Pauza':'Wznów')}
  pb.onclick=function(e){e.stopPropagation();toggle()};sync();box.append(pb);
  var msg=function(ev){if(ev.source!==f.contentWindow)return;var d=ev.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(e){return}}if(!d)return;
   if(id&&!pl&&!dur&&d.info&&d.info.duration>1){dur=d.info.duration;cmd('seekTo',[live(),true]);cmd('playVideo')}
   if(det&&d.info&&d.info.playlist&&d.info.playlist.length&&pick<0){pick=Math.floor(seedRng(slotKey)()*d.info.playlist.length);cmd('setShuffle',[false]);cmd('playVideoAt',[pick])}
   if(det&&pick>=0&&!dur&&d.info&&d.info.duration>1&&d.info.playlistIndex===pick){dur=d.info.duration;cmd('seekTo',[live(),true]);cmd('playVideo')}
   var st=d.event==='onStateChange'?d.info:(d.event==='infoDelivery'&&d.info&&typeof d.info.playerState==='number'?d.info.playerState:null);
   if(!mixed&&typeof st==='number'){mixed=true;setTimeout(function(){cmd('setShuffle',[true]);cmd('nextVideo')},700)}
   if(st===1||st===2){playing=st===1;sync();pb.style.display='flex';
    if(!ov){ov=document.createElement('div');ov.style.cssText='position:absolute;inset:0;cursor:pointer';ov.onclick=toggle;box.insertBefore(ov,f.nextSibling)}
    f.style.pointerEvents='none'}
   if(seq&&st===0)nextFilm();
   if(st===0&&((id&&!pl)||(det&&pick>=0))){cmd('seekTo',[0,true]);cmd('playVideo')}};
  addEventListener('message',msg);box._msg=msg;
  f.onload=function(){try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*');f.contentWindow.postMessage(JSON.stringify({event:'command',func:'addEventListener',args:['onStateChange']}),'*')}catch(e){}};
  return}
 var v=document.createElement('video');v.controls=true;v.autoplay=true;v.playsInline=true;
 function go(){var p=v.play();if(p)p.catch(function(){})}
 if(!/\.m3u8($|\?)/i.test(url)||v.canPlayType('application/vnd.apple.mpegurl')){v.src=url;show(v);return go()}
 say('Ładuję transmisję…');
 hlsLib(function(){if(!Hls.isSupported())return say('Ta przeglądarka nie odtworzy transmisji');var h=new Hls();h.loadSource(url);h.attachMedia(v);show(v);box.hls=h;go()},function(){say('Nie udało się wczytać odtwarzacza. Spróbuj ponownie.')})}
function menu(C){var nav=document.querySelector('.pill nav'),cta=nav&&nav.querySelector('a.cta'),o=C.off||{};if(!nav)return;
 function add(a){if(cta&&cta.parentNode)cta.before(a);else nav.append(a)}
 (C.pages||[]).forEach(function(p){if(!p.menu||!p.slug||p.off)return;var a=document.createElement('a');a.href=pub('/'+p.slug+'/');a.textContent=p.h;add(a)});
 if(C.artMenu&&!o.artykuly&&(C.articles||[]).some(function(x){return !x.off&&x.slug})){var ar=document.createElement('a');ar.href=pub('/artykuly/');ar.textContent='Artykuły';add(ar)}
 ['ramowka','wiadomosci','programy','kontakt'].forEach(function(k){if(o[k])$$('.pill nav a').forEach(function(a){if(canon(a.getAttribute('href')||'')==='/'+k+'/')a.remove()})});
 if(o.artykuly)$$('.artback').forEach(function(a){a.remove()})}
function slot(C){
 if(GEN){var P=genPlan(C),it=P[Plan.at(P,Plan.warsaw())];if(!it)return null;var x=it.t;if(!x)return{t:Plan.fmt(it.s),h:'',v:'',_s:it.s,_g:1};
  var pk=it.pk&&it.pk.go?it.pk:null;/* program z Lëtz Go: gra link wylosowanego odcinka */
  return{t:Plan.fmt(it.s),h:x.h,p:x.p,v:pk?pk.v:(x.v||'').trim(),shuf:pk?false:!!x.shuf,url:x.url,list:pk?null:x.list,listFor:pk?null:x.listFor,_s:it.s,_g:1}}
 var d=new Date(),m=d.getHours()*60+d.getMinutes(),cur=null,best=-1,last=null,mx=-1;
 ((C&&C.sched)||[]).forEach(function(x){var t=mins(x.t);if(t==null)return;if(t<=m&&t>=best){best=t;cur=x}if(t>mx){mx=t;last=x}});return cur||last}
function offsetSec(x){if(x&&x._g){var o=Plan.warsaw()-x._s;return o<0?0:o}var t=x?mins(x.t):null;if(t==null)return 0;var d=new Date(),o=d.getHours()*3600+d.getMinutes()*60+d.getSeconds()-t*60;return o<0?o+86400:o}
function key(C){var x=slot(C);return x?(x._g?x._s:x.t)+'|'+source(C):source(C)}
function listOf(C){var x=slot(C),l=x&&x.list;if(!x||!Array.isArray(l)||x.listFor!==ytList((x.v||'').trim()))return null;l=l.filter(function(e){return e&&/^[\w-]{11}$/.test(e[0])&&e[1]>1});return l.length?l:null}
function shufOf(C){var x=slot(C);return !!(x&&(x.v||'').trim()&&x.shuf)}
function source(C){var x=slot(C),v=x&&(x.v||'').trim();if(x&&x._g)return v;return v||((C&&C.texts&&C.texts.stream)||'').trim()}
var MON=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
function when(d){var m=/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(d||'');if(!m)return '';var y=+m[1],mo=+m[2]-1,da=+m[3],hm=m[4]+':'+m[5],n=new Date(),
 k=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(y,mo,da))/864e5);
 if(k===0)return 'Dziś, '+hm;if(k===1)return 'Wczoraj, '+hm;var s=da+' '+MON[mo]+(y!==n.getFullYear()?' '+y:'');return k<0?s+', '+hm:s}
function dates(){$$('time[data-d]').forEach(function(e){var v=when(e.getAttribute('data-d'));if(v)e.textContent=v})}
function norm(p){return p.replace(/index\.html$/,'').replace(/\/?$/,'/')}
function offSet(C){var s={},o=C.off||{};['ramowka','wiadomosci','programy','kontakt','artykuly'].forEach(function(k){if(o[k])s['/'+k+'/']=1});if(o.letsvote)s['/lets/vote/']=1;
 (C.pages||[]).forEach(function(p){if(p.off&&p.slug)s['/'+p.slug+'/']=1});(C.articles||[]).forEach(function(a){if(a.off&&a.slug)s['/artykuly/'+a.slug+'/']=1});return s}
function dead(C,u){u=(u||'').trim();if(!u)return false;var x;try{x=new URL(link(u),location.href)}catch(e){return false}
 return x.hostname===location.hostname&&!!offSet(C)[canon(x.pathname)]}
function lk(C,u,t){u=(u||'').trim();if(!u||dead(C,u))return document.createTextNode(t||'');var a=document.createElement('a'),h=link(u),x;a.className='card-link';a.href=h;a.textContent=t||'';
 try{x=new URL(h,location.href);if(/^https?:$/.test(x.protocol)&&x.hostname!==location.hostname){a.target='_blank';a.rel='noopener'}}catch(e){}return a}
function gate(C){var k=here().replace(/\//g,''),o=C.off||{};if(['ramowka','wiadomosci','programy','kontakt','artykuly','letsvote'].indexOf(k)<0||!o[k])return;
 document.title='Strona niedostępna – Lëtz';var m=document.createElement('meta');m.name='robots';m.content='noindex,nofollow';document.head.append(m);
 var h=document.querySelector('.intro.sub h1'),p=document.querySelector('.intro.sub p'),main=document.querySelector('main');
 if(h){h.removeAttribute('data-k');h.textContent='Ta strona jest niedostępna'}if(p){p.removeAttribute('data-k');p.textContent='Strona jest obecnie wyłączona.'}
 if(main){main.textContent='';var s=document.createElement('section'),a=mk('a','Strona główna');s.className='sec off';a.className='btn';a.href='/';s.append(a);main.append(s)}}
function link(u){return pub(rawLink(u))}
function rawLink(u){u=(u||'').trim();if(/^(https?:|mailto:|\/)/i.test(u))return u;if(/^[^\/\s]+\.[a-z]{2,}(\/|$)/i.test(u))return 'https://'+u;return '/'+(u?u.replace(/\/$/,'')+'/':'')}
function tiles(C){var main=document.querySelector('main');var tl=(C.tiles||[]).filter(function(x){return !dead(C,x.url)});if(!document.getElementById('na-zywo')||!main||!tl.length)return;
 var s=document.createElement('section'),g=document.createElement('div');s.className='sec';g.className='tiles';
 tl.forEach(function(x,i){var a=document.createElement('a');a.className='tile t'+(i%3);a.href=link(x.url);a.append(mk('h3',x.h),mk('p',x.p));g.append(a)});s.append(g);main.prepend(s)}
function ticker(C){var at=here();
 var list=(C.bars||[]).filter(function(x){return (x.text||'').trim()&&(!x.page||x.page===at)&&!dead(C,x.url)});if(!list.length)return;
 var bar=document.createElement('div'),run=document.createElement('div'),move=document.createElement('div'),len=0;bar.className='ticker';run.className='run';move.className='move';
 if((list[0].tag||'').trim())bar.append(mk('b',list[0].tag));
 list.forEach(function(x){var e=mk(x.url?'a':'span',x.text);if(x.url)e.href=link(x.url);move.append(e);len+=x.text.length});
 move.style.animationDuration=Math.max(14,len*.22+8)+'s';run.append(move);bar.append(run);document.body.prepend(bar)}
var JD={au:null,cur:null,fade:0,raf:0,mute:false};
function jdAu(){if(!JD.au){JD.au=new Audio();JD.au.loop=true;JD.au.preload='auto';JD.au.muted=JD.mute;
 document.addEventListener('visibilitychange',function(){var A=JD.au;if(document.hidden)A.pause();else if(JD.cur&&JD.cur.dataset.au)A.play().catch(function(){})})}return JD.au}
// Przeglądarka pozwala na dźwięk dopiero po kliknięciu, więc "odblokowujemy" odtwarzacz ciszą w chwili kliknięcia
function jdUnlock(){var A=jdAu();if(!A.paused)return;A.removeAttribute('data-s');A.src='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';A.play().catch(function(){})}
function jdSound(box,hover){var t=mk('button',''),g=null;t.type='button';t.className='snd';
 function label(){t.textContent=JD.mute?'🔇 Dźwięk wyłączony':'🔊 Dźwięk włączony';t.setAttribute('aria-pressed',JD.mute?'false':'true')}
 function set(on){JD.mute=!on;if(on)jdUnlock();if(JD.au)JD.au.muted=JD.mute;label();if(g){g.remove();g=null}}
 t.onclick=function(){set(JD.mute)};label();box.prepend(t);
 if(hover){g=document.createElement('div');g.className='sndgate';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');
  var c=document.createElement('div'),y=mk('button','🔊 Włącz dźwięk'),n=mk('button','Wejdź bez dźwięku');y.type=n.type='button';y.className='btn';n.className='snd';
  c.append(mk('p','Na tej stronie gra muzyka po najechaniu na wybraną opcję.'),y,n);g.append(c);document.body.append(g);
  y.onclick=function(){set(true)};n.onclick=function(){set(false)};y.focus()}
 return function(){t.remove();if(g){g.remove();g=null}}}
function okp(x){return /^\/assets\/vote\//.test(x||'')}
function jdOn(b,src){var J=JD;J.cur=b;b.classList.add('fx');
 if(src&&okp(src)){jdAu();
  var ch=J.au.getAttribute('data-s')!==src;if(ch){J.au.src=src;J.au.setAttribute('data-s',src)}
  if(ch||J.au.paused){J.au.currentTime=0;J.au.play().catch(function(){})}}
 if(!J.raf)J.raf=requestAnimationFrame(jdLoop)}
function jdOff(b){b.classList.remove('fx');b.style.removeProperty('--b');b.style.removeProperty('--r');if(JD.cur===b)JD.cur=null}
function jdLoop(t){var J=JD,b=J.cur,A=J.au;
 if(A){J.fade+=((b&&b.dataset.au?1:0)-J.fade)*.12;A.volume=Math.max(0,Math.min(1,J.fade));if(!b&&J.fade<.02&&!A.paused)A.pause()}
 if(b){// bujanie w tempie BPM wpisanego w panelu; przy muzyce liczone od początku pliku mp3
  var bpm=parseFloat(String(b.dataset.bpm||'').replace(',','.'))||110,sec=(A&&b.dataset.au&&!A.paused&&A.readyState>2&&A.currentTime>0)?A.currentTime:t/1000,x=sec*bpm/60,v=Math.pow(1-x%1,2.2),n=Math.floor(x);
  b.style.setProperty('--b',v.toFixed(3));b.style.setProperty('--r',((n%2?1:-1)*v*2).toFixed(2)+'deg')}
 if(b||(A&&!A.paused))J.raf=requestAnimationFrame(jdLoop);else J.raf=0}
function vote(C){var at=here(),two=at==='/lets/vote/';if(!two&&at!=='/vote/')return;if(two&&C&&C.off&&C.off.letsvote)return;
 if(two&&C){var h1=document.querySelector('.intro.sub h1'),p1=document.querySelector('.intro.sub p');if((C.letsTitle||'').trim()){h1.textContent=C.letsTitle;document.title=C.letsTitle+' – Lëtz'}if(p1&&C.letsDesc!=null)p1.textContent=C.letsDesc}
 var host=document.querySelector('main .page');if(!host)return;
 var end=C&&C[two?'letsVoteEnd':'voteEnd'];
 if(end){var res=(C.results||[]).filter(function(r){return r.slug===end.slug})[0];
  if(res&&end.redirect)return location.replace(pub('/'+res.slug+'/'));
  var eb=mk('div');eb.className='vote';eb.append(mk('p','Głosowanie zostało zakończone.'));
  if(res){var ea=mk('a','Zobacz wyniki');ea.className='btn';ea.href=pub('/'+res.slug+'/');eb.append(ea)}
  return host.append(eb)}
 var api=((C&&C.voteApi)||'').trim().replace(/\/$/,''),opts=((C&&(two?C.letsVotes:C.votes))||[]).filter(function(x){return x&&x.id&&(x.n||'').trim()});
 if(two&&api)api+='/lets';
 var box=document.createElement('div');box.className='vote';host.append(box);
 if(!opts.length)return box.append(mk('p','Głosowanie jeszcze się nie rozpoczęło.'));
 if(!api)return box.append(mk('p','Głosowanie jeszcze nie zostało uruchomione.'));
 var sel=[],max=1,keep=null,back=0,list=document.createElement('div'),btn=mk('button','Oddaj głos'),msg=mk('p','');
 list.className='opts';list.setAttribute('role','radiogroup');btn.type='button';btn.className='btn';btn.disabled=true;msg.className='vmsg';msg.setAttribute('role','status');
 var hv=matchMedia('(hover:hover)').matches,rmo=matchMedia('(prefers-reduced-motion:reduce)').matches,fx=!rmo;
 opts.forEach(function(o){var fxo=!rmo,b=document.createElement('button');b.type='button';b.className='opt';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');var pic=document.createElement('div');pic.className='pic';if(okp(o.img)){var im=document.createElement('img');im.src=o.img;im.alt='';im.loading='lazy';pic.append(im)}if(pic.firstChild||okp(o.cut))b.append(pic);if(okp(o.cut)){var ct=document.createElement('img');ct.className='cut';ct.onload=function(){try{var cv=document.createElement('canvas');cv.width=cv.height=16;var cx=cv.getContext('2d');cx.drawImage(ct,0,0,16,16);var d=cx.getImageData(0,0,16,16).data,i,t=0;for(i=3;i<d.length;i+=4)if(d[i]<250)t=1;if(!t){b.classList.remove('hascut');ct.remove()}}catch(e){}};ct.src=o.cut;ct.alt='';b.append(ct);b.classList.add('hascut')}if(okp(o.audio))b.dataset.au=o.audio;b.dataset.bpm=o.bpm||'';b.append(mk('strong',o.n));if((o.s||'').trim())b.append(mk('small',o.s));
  function go(){clearTimeout(back);[].forEach.call(list.children,function(x){if(x!==b)jdOff(x)});jdOn(b,o.audio)}
  function rest(){if(keep===b)return;clearTimeout(back);back=setTimeout(function(){if(b.matches(':hover'))return;jdOff(b);if(keep)jdOn(keep,keep.dataset.au)},200)}
  b.onclick=function(){var i=sel.indexOf(o.id),stop;
   if(max>1){if(i>=0){sel.splice(i,1);b.setAttribute('aria-checked','false');stop=true}
    else{if(sel.length>=max){msg.textContent='Możesz wybrać maksymalnie '+max+'. Odznacz coś, żeby zmienić wybór.';return}sel.push(o.id);b.setAttribute('aria-checked','true')}
    count()}
   else{stop=keep===b;sel=[o.id];[].forEach.call(list.children,function(x){x.setAttribute('aria-checked',x===b?'true':'false')})}
   btn.disabled=!sel.length;
   if(!fxo)return;if(stop){if(keep===b)keep=null;jdOff(b)}else{keep=b;go()}};
  if(fxo&&hv){b.onmouseenter=go;b.onmouseleave=rest;b.onfocus=function(){if(b.matches(':focus-visible'))go()};b.onblur=rest}list.append(b)});
 var quiet=fx&&opts.some(function(o){return okp(o.audio)})?jdSound(box,hv):null;
 function done(t){if(quiet)quiet();keep=null;clearTimeout(back);[].forEach.call(list.children,jdOff);list.remove();btn.remove();msg.textContent=t}
 function count(){msg.textContent='Wybrano '+sel.length+' z '+max+'.'}
 function setMax(n){n=Math.min(Math.floor(+n)||1,opts.length);if(n<2)return;max=n;list.setAttribute('role','group');[].forEach.call(list.children,function(x){x.setAttribute('role','checkbox')});count()}
 function mark(){}
 box.append(list,btn,msg);
 try{localStorage.removeItem('letz_voted')}catch(e){}
 fetch(api+'/status').then(function(r){return r.json()}).then(function(j){if(j&&j.voted){mark();done('Twój głos został już oddany. Dziękujemy!')}else if(j)setMax(j.max)}).catch(function(){});
 btn.onclick=function(){if(!sel.length)return;btn.disabled=true;msg.textContent='Wysyłam…';
  fetch(api+'/vote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:sel[0],ids:sel})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {st:r.status,j:j||{}}})}).then(function(x){
   if(x.st===200&&x.j.ok===true)return done('Dziękujemy! Twój głos został oddany.');
   if(x.st===409)return done('Z tego połączenia internetowego oddano już głos.');
   throw new Error('błąd '+x.st+(x.j.error?': '+x.j.error:''))}).catch(function(e){var m=(e&&e.message)||'';msg.textContent='Nie udało się oddać głosu ('+(m.indexOf('błąd')===0?m:'brak połączenia z serwerem')+'). Spróbuj ponownie.';btn.disabled=false})}}
function casting(C){if(here()!=='/looking-for-you/')return;
 var host=document.querySelector('main .page');if(!host)return;
 var api=((C&&C.castingApi)||'').trim().replace(/\/$/,''),mail=((C&&C.texts&&C.texts.f1b)||'').trim();
 var f=document.createElement('form'),msg=mk('p',''),btn=mk('button','Wyślij zgłoszenie');f.className='cast';f.noValidate=false;
 function fld(label,el,id){var l=document.createElement('label');l.htmlFor=id;l.append(mk('span',label));el.id=id;el.name=id;el.required=true;l.append(el);return l}
 var dc=document.createElement('input');dc.type='text';dc.maxLength=60;dc.autocomplete='off';dc.placeholder='np. banshee#0001 albo banshee';
 var age=document.createElement('input');age.type='number';age.min=18;age.max=99;age.inputMode='numeric';age.placeholder='min. 18';
 var ab=document.createElement('textarea');ab.rows=5;ab.maxLength=600;ab.placeholder='Kilka zdań o sobie: kim jesteś, czego szukasz, dlaczego chcesz wziąć udział?';
 var hp=document.createElement('input');hp.type='text';hp.name='website';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');hp.style.cssText='position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
 btn.type='submit';btn.className='btn';msg.className='vmsg';msg.setAttribute('role','status');
 f.append(fld('Nazwa na Discordzie',dc,'discord'),fld('Wiek (casting tylko dla osób pełnoletnich)',age,'age'),fld('Krótki opis o sobie',ab,'about'),hp,btn,msg);
 var box=document.createElement('div');box.className='vote';box.append(f);host.append(box);
 function done(t){f.textContent='';msg.textContent=t;f.append(msg)}
 f.onsubmit=function(e){e.preventDefault();if(hp.value)return;
  var d={discord:dc.value.trim(),age:parseInt(age.value,10),about:ab.value.trim()};
  if(!d.discord||!d.about)return msg.textContent='Wypełnij wszystkie pola.';
  if(!(d.age>=18))return msg.textContent='W castingu mogą wziąć udział tylko osoby pełnoletnie (18+).';
  if(!api){if(!mail)return msg.textContent='Zgłoszenia nie zostały jeszcze uruchomione.';
   location.href='mailto:'+mail+'?subject='+encodeURIComponent('Casting: Looking for Hookups')+'&body='+encodeURIComponent('Nazwa na Discordzie: '+d.discord+'\nWiek: '+d.age+'\n\nO mnie:\n'+d.about);
   return msg.textContent='Otwieram program pocztowy. Jeśli nic się nie stało, napisz na '+mail+'.'}
  btn.disabled=true;msg.textContent='Wysyłam…';
  fetch(api+'/casting',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {st:r.status,j:j||{}}})}).then(function(x){
   if(x.st===200&&x.j.ok===true)return done('Dziękujemy! Twoje zgłoszenie zostało wysłane. Odezwiemy się na Discordzie.');
   throw new Error('błąd '+x.st)}).catch(function(){msg.textContent='Nie udało się wysłać zgłoszenia. Spróbuj ponownie.';btn.disabled=false})}}
function icon(){if(document.querySelector('link[rel~="icon"]'))return;var l=document.createElement('link');l.rel='icon';l.href='/icon.png';document.head.append(l)}
function countUp(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 $$('.results [data-count]').forEach(function(e){var to=+e.getAttribute('data-count'),wait=(parseFloat(e.closest('tr').style.getPropertyValue('--d'))||0)*1000,t0=null;e.textContent='0';
  setTimeout(function(){requestAnimationFrame(function step(t){if(t0==null)t0=t;var p=Math.min(1,(t-t0)/900);e.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)})},wait)})}
function init(C){countUp();tick();if(GEN)scrollNow();setInterval(tick,30000);
 var p=document.getElementById('play');var cur=null,timer=null;if(p)p.onclick=function(){cur=key(C);start(source(C),shufOf(C),offsetSec(slot(C)),listOf(C));if((source(C)||GEN)&&!timer)timer=setInterval(function(){var n=key(C);if((source(C)||GEN)&&n!==cur){cur=n;if(document.querySelector('.player.on'))start(source(C),shufOf(C),offsetSec(slot(C)),listOf(C))}},5000)};
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  $$('.sec h2,.strip h2,.sched,.news article,.art-card,.show,.contact div,footer .cols>div').forEach(function(e){e.style.setProperty('--d',Math.min([].indexOf.call(e.parentNode.children,e),6)*80+'ms');e.classList.add('rv');io.observe(e)})}}
icon();
fetch('/content.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(C){
 RT=(C&&C.routes)||{};
 /* strona 404: stary adres przeniesionej strony prowadzi na nowy */
 if(document.body.hasAttribute('data-404')){var to=RT[npath(location.pathname)];if(to)return location.replace(to+location.search+location.hash)}
 function boot(){if(C){try{gate(C)}catch(e){}try{texts(C);lists(C);imgs(C);menu(C);tiles(C);ticker(C);vote(C)}catch(e){}}try{dates()}catch(e){}try{casting(C||{})}catch(e){}try{relink()}catch(e){}try{letsLook()}catch(e){}init(C)}
 if(C&&C.ram&&C.ram.on&&(C.lib||[]).length)needPlan(function(){GEN=genOn(C);CC=C;if(GEN)needGo(C,boot);else boot()});else boot()});
})();