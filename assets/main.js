(function(){
function $$(s){return [].slice.call(document.querySelectorAll(s))}
function mk(tag,txt,st){var e=document.createElement(tag);e.textContent=txt||'';if(st)e.style.display=st;return e}
function mins(t){var m=/^(\d{1,2})[:.](\d{2})/.exec((t||'').trim());return m?(+m[1])*60+(+m[2]):null}
function tick(){var lis=$$('.sched li');if(!lis.length)return;var d=new Date(),m=d.getHours()*60+d.getMinutes(),idx=-1,best=-1,mx=-1,mi=-1;
 lis.forEach(function(li,i){var x=mins(li.querySelector('time').textContent);if(x==null)return;if(x<=m&&x>=best){best=x;idx=i}if(x>mx){mx=x;mi=i}});
 if(idx<0)idx=mi;lis.forEach(function(li,i){li.classList.toggle('now',i===idx)});
 var n=document.getElementById('nowTitle');if(n&&idx>=0)n.textContent=lis[idx].querySelector('strong').textContent}
function texts(C){if(!C.texts)return;$$('[data-k]').forEach(function(e){var v=C.texts[e.dataset.k];if(v==null)return;e.textContent=v;if(e.tagName==='A'&&/@/.test(v))e.href='mailto:'+v})}
function lists(C){
 var n=document.querySelector('.news');if(n&&C.news){n.textContent='';C.news.forEach(function(x){var a=document.createElement('article');a.append(mk('time',x.t),mk('h3',x.h),mk('p',x.p));n.append(a)})}
 var s=document.getElementById('sched');if(s&&C.sched){s.textContent='';C.sched.forEach(function(x){var li=document.createElement('li'),d=document.createElement('div');d.append(mk('strong',x.h,'block'),mk('small',x.p));li.append(mk('time',x.t),d);s.append(li)})}
 var h=document.querySelector('.shows');if(h&&C.shows){h.textContent='';C.shows.forEach(function(x){var c=document.createElement('div'),t=document.createElement('div');c.className='show';t.className='th';t.append(mk('span',x.h));c.append(t,mk('p',x.p));h.append(c)})}}
function imgs(C){if(!C.imgv)return;$$('img[src^="/assets/"]').forEach(function(i){i.src=i.getAttribute('src').split('?')[0]+'?v='+C.imgv})}
function ytId(u){var m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})(?![\w-])/.exec(u);return m?m[1]:null}
function hlsLib(done,fail){if(window.Hls)return done();var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';s.onload=done;s.onerror=function(){s.remove();fail()};document.head.append(s)}
function start(url){var box=document.querySelector('.player'),note=document.getElementById('nowSmall');
 function say(t){if(note)note.textContent=t}
 function show(e){if(box.hls){box.hls.destroy();box.hls=null}box.textContent='';box.classList.add('on');box.append(e)}
 if(!url)return say('Transmisja ruszy wkrótce');
 var id=ytId(url),ch=/youtube\.com\/(?:embed\/live_stream\?channel=|channel\/)(UC[\w-]+)/.exec(url);
 if(id||ch){var f=document.createElement('iframe');f.src='https://www.youtube.com/embed/'+(id?id+'?autoplay=1':'live_stream?channel='+ch[1]+'&autoplay=1');f.title='Transmisja Lëtz';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';return show(f)}
 var v=document.createElement('video');v.controls=true;v.autoplay=true;v.playsInline=true;
 function go(){var p=v.play();if(p)p.catch(function(){})}
 if(!/\.m3u8($|\?)/i.test(url)||v.canPlayType('application/vnd.apple.mpegurl')){v.src=url;show(v);return go()}
 say('Ładuję transmisję…');
 hlsLib(function(){if(!Hls.isSupported())return say('Ta przeglądarka nie odtworzy transmisji');var h=new Hls();h.loadSource(url);h.attachMedia(v);show(v);box.hls=h;go()},function(){say('Nie udało się wczytać odtwarzacza. Spróbuj ponownie.')})}
function menu(C){var cta=document.querySelector('.pill nav a.cta');if(!cta)return;(C.pages||[]).forEach(function(p){if(!p.menu||!p.slug)return;var a=document.createElement('a');a.href='/'+p.slug+'/';a.textContent=p.h;cta.before(a)})}
function slot(C){var d=new Date(),m=d.getHours()*60+d.getMinutes(),cur=null,best=-1,last=null,mx=-1;
 ((C&&C.sched)||[]).forEach(function(x){var t=mins(x.t);if(t==null)return;if(t<=m&&t>=best){best=t;cur=x}if(t>mx){mx=t;last=x}});return cur||last}
function source(C){var x=slot(C),v=x&&(x.v||'').trim();return v||((C&&C.texts&&C.texts.stream)||'').trim()}
function link(u){u=(u||'').trim();if(/^(https?:|mailto:|\/)/i.test(u))return u;if(/^[^\/\s]+\.[a-z]{2,}(\/|$)/i.test(u))return 'https://'+u;return '/'+(u?u.replace(/\/$/,'')+'/':'')}
function tiles(C){var main=document.querySelector('main');if(!document.getElementById('na-zywo')||!main||!C.tiles||!C.tiles.length)return;
 var s=document.createElement('section'),g=document.createElement('div');s.className='sec';g.className='tiles';
 C.tiles.forEach(function(x,i){var a=document.createElement('a');a.className='tile t'+(i%3);a.href=link(x.url);a.append(mk('h3',x.h),mk('p',x.p));g.append(a)});s.append(g);main.prepend(s)}
function ticker(C){var here=location.pathname.replace(/index\.html$/,'').replace(/\/?$/,'/');
 var list=(C.bars||[]).filter(function(x){return (x.text||'').trim()&&(!x.page||x.page===here)});if(!list.length)return;
 var bar=document.createElement('div'),run=document.createElement('div'),move=document.createElement('div'),len=0;bar.className='ticker';run.className='run';move.className='move';
 if((list[0].tag||'').trim())bar.append(mk('b',list[0].tag));
 list.forEach(function(x){var e=mk(x.url?'a':'span',x.text);if(x.url)e.href=link(x.url);move.append(e);len+=x.text.length});
 move.style.animationDuration=Math.max(14,len*.22+8)+'s';run.append(move);bar.append(run);document.body.prepend(bar)}
function vote(C){if(location.pathname.replace(/index\.html$/,'').replace(/\/?$/,'/')!=='/vote/')return;
 var host=document.querySelector('main .page');if(!host)return;
 var api=((C&&C.voteApi)||'').trim().replace(/\/$/,''),opts=((C&&C.votes)||[]).filter(function(x){return x&&x.id&&(x.n||'').trim()});
 var box=document.createElement('div');box.className='vote';host.append(box);
 if(!opts.length)return box.append(mk('p','Głosowanie jeszcze się nie rozpoczęło.'));
 if(!api)return box.append(mk('p','Głosowanie jeszcze nie zostało uruchomione.'));
 var sel=null,list=document.createElement('div'),btn=mk('button','Oddaj głos'),msg=mk('p','');
 list.className='opts';list.setAttribute('role','radiogroup');btn.type='button';btn.className='btn';btn.disabled=true;msg.className='vmsg';msg.setAttribute('role','status');
 opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.className='opt';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');if(/^\/assets\/vote\//.test(o.img||'')){var im=document.createElement('img');im.src=o.img;im.alt='';im.loading='lazy';b.append(im)}b.append(mk('strong',o.n));if((o.s||'').trim())b.append(mk('small',o.s));
  b.onclick=function(){sel=o.id;[].forEach.call(list.children,function(x){x.setAttribute('aria-checked',x===b?'true':'false')});btn.disabled=false};list.append(b)});
 function done(t){list.remove();btn.remove();msg.textContent=t}
 function mark(){try{localStorage.setItem('letz_voted','1')}catch(e){}}
 box.append(list,btn,msg);
 try{if(localStorage.getItem('letz_voted'))done('Twój głos został już oddany. Dziękujemy!')}catch(e){}
 fetch(api+'/status').then(function(r){return r.json()}).then(function(j){if(j&&j.voted){mark();done('Twój głos został już oddany. Dziękujemy!')}}).catch(function(){});
 btn.onclick=function(){if(!sel)return;btn.disabled=true;msg.textContent='Wysyłam…';
  fetch(api+'/vote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:sel})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {s:r.status,e:j&&j.error||''}})}).then(function(x){
   if(x.s===200){mark();return done('Dziękujemy! Twój głos został oddany.')}
   if(x.s===409){mark();return done('Z tego połączenia internetowego oddano już głos.')}
   throw x}).catch(function(x){msg.textContent='Nie udało się oddać głosu ('+(x&&x.s?'błąd '+x.s+(x.e?': '+x.e:''):'brak połączenia z serwerem głosowania')+'). Spróbuj ponownie.';btn.disabled=false})}}
function icon(){if(document.querySelector('link[rel~="icon"]'))return;var l=document.createElement('link');l.rel='icon';l.href='/icon.png';document.head.append(l)}
function init(C){tick();setInterval(tick,30000);
 var p=document.getElementById('play');if(p)p.onclick=function(){var cur=source(C);start(cur);if(cur)setInterval(function(){var n=source(C);if(n&&n!==cur){cur=n;start(n)}},15000)};
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  $$('.sec h2,.strip h2,.sched,.news article,.show,.contact div,footer .cols>div').forEach(function(e){e.style.setProperty('--d',Math.min([].indexOf.call(e.parentNode.children,e),6)*80+'ms');e.classList.add('rv');io.observe(e)})}}
icon();
fetch('/content.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(C){if(C){try{texts(C);lists(C);imgs(C);menu(C);tiles(C);ticker(C);vote(C)}catch(e){}}init(C)});
})();