/* Lëtz Go – własny odtwarzacz na nakładce (YouTube w tle, sterowanie nasze) */
(function(w){
var mk=GO.mk,IC={
 play:'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
 vol:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>',
 mute:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zm13.6 3 2.4-2.4-1.4-1.4-2.4 2.4-2.4-2.4-1.4 1.4 2.4 2.4-2.4 2.4 1.4 1.4 2.4-2.4 2.4 2.4 1.4-1.4z"/></svg>',
 fs:'<svg viewBox="0 0 24 24"><path d="M5 5h5v2H7v3H5V5zm9 0h5v5h-2V7h-3V5zM5 14h2v3h3v2H5v-5zm12 0h2v5h-5v-2h3v-3z"/></svg>',
 next:'<svg viewBox="0 0 24 24"><path d="M6 6l9 6-9 6V6zm10 0h2v12h-2V6z"/></svg>',
 re:'<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>'};
function ic(n){var b=document.createElement('button');b.type='button';b.className='gp-b';b.innerHTML=IC[n];return b}
function fmt(s){s=Math.max(0,Math.floor(s||0));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+(m<10?'0':''):'')+m+':'+(x<10?'0':'')+x}
function make(url,o){o=o||{};var y=GO.yt(url);if(!y.id&&!y.list)return null;
 var box=mk('div','gp'),stage=mk('div','gp-v'),f=document.createElement('iframe'),S={cur:0,dur:0,ps:-1,vol:100,mut:false},drag=false,idle=0,gone=false;
 box.tabIndex=0;
 var q=['controls=0','disablekb=1','fs=0','rel=0','modestbranding=1','iv_load_policy=3','cc_load_policy=0','playsinline=1','enablejsapi=1','origin='+encodeURIComponent(location.origin)];if(o.autoplay)q.push('autoplay=1');
 f.src='https://www.youtube.com/embed/'+(y.list?(y.id||'videoseries')+'?list='+y.list+'&':y.id+'?')+q.join('&');
 f.title=o.title||'Odtwarzacz';f.allow='autoplay; encrypted-media; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';stage.append(f);
 var hit=mk('div','gp-hit'),big=ic('play'),top=mk('div','gp-top'),bar=mk('div','gp-bar'),end=mk('div','gp-end');big.className='gp-big';big.setAttribute('aria-label','Odtwórz');
 top.append(mk('span','',o.title||''));
 var pp=ic('play'),tc=mk('span','gp-t','0:00'),sk=document.createElement('input'),td=mk('span','gp-t','0:00'),mt=ic('vol'),vl=document.createElement('input'),fb=ic('fs');
 sk.type='range';sk.min=0;sk.max=1000;sk.value=0;sk.className='gp-sk';sk.setAttribute('aria-label','Pozycja');vl.type='range';vl.min=0;vl.max=100;vl.value=100;vl.className='gp-vl';vl.setAttribute('aria-label','Głośność');
 pp.setAttribute('aria-label','Odtwórz / pauza');mt.setAttribute('aria-label','Wycisz');fb.setAttribute('aria-label','Pełny ekran');
 bar.append(pp,tc,sk,td,mt,vl,fb);
 var re=ic('re'),nx=ic('next');re.className=nx.className='gp-eb';re.append(' Od nowa');nx.append(' Następny odcinek');end.append(re);if(o.onNext)end.append(nx);
 box.append(stage,hit,top,big,bar,end);
 function cmd(fn,a){try{f.contentWindow.postMessage(JSON.stringify({event:'command',func:fn,args:a||[]}),'*')}catch(e){}}
 function toggle(){S.ps===1?cmd('pauseVideo'):(S.ps===0?(cmd('seekTo',[0,true]),cmd('playVideo')):cmd('playVideo'))}
 function seekBy(d){cmd('seekTo',[Math.max(0,Math.min(S.dur||1e9,S.cur+d)),true])}
 function draw(){var pl=S.ps===1;box.classList.toggle('playing',pl);box.classList.toggle('ended',S.ps===0);box.classList.toggle('started',S.ps!==-1&&S.ps!==5);
  pp.innerHTML=pl?IC.pause:IC.play;big.innerHTML=IC.play;mt.innerHTML=(S.mut||!S.vol)?IC.mute:IC.vol;
  if(!drag){sk.value=S.dur?Math.round(S.cur/S.dur*1000):0;tc.textContent=fmt(S.cur)}td.textContent=fmt(S.dur);
  sk.style.setProperty('--p',(sk.value/10)+'%');if(document.activeElement!==vl)vl.value=S.mut?0:S.vol;vl.style.setProperty('--p',vl.value+'%')}
 function wake(){box.classList.remove('idle');clearTimeout(idle);idle=setTimeout(function(){if(S.ps===1)box.classList.add('idle')},2600)}
 function msg(ev){if(gone||ev.source!==f.contentWindow)return;var d=ev.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(e){return}}if(!d||d.info==null)return;var i=d.info;
  if(typeof i==='number'){if(d.event==='onStateChange')S.ps=i}else if(typeof i==='object'){if(typeof i.playerState==='number')S.ps=i.playerState;if(i.currentTime!=null)S.cur=i.currentTime;if(i.duration>0)S.dur=i.duration;if(i.volume!=null)S.vol=i.volume;if(i.muted!=null)S.mut=!!i.muted}else return;
  var was=box.classList.contains('ended');draw();if(S.ps===0&&!was&&o.onEnd)o.onEnd();wake()}
 addEventListener('message',msg);
 f.onload=function(){try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*');cmd('addEventListener',['onStateChange'])}catch(e){}};
 hit.onclick=toggle;big.onclick=toggle;pp.onclick=toggle;re.onclick=toggle;if(o.onNext)nx.onclick=o.onNext;
 mt.onclick=function(){if(S.mut||!S.vol){cmd('unMute');cmd('setVolume',[S.vol||60]);S.mut=false;if(!S.vol)S.vol=60}else{cmd('mute');S.mut=true}draw()};
 vl.oninput=function(){var v=+vl.value;S.vol=v;S.mut=v===0;cmd('setVolume',[v]);cmd(v?'unMute':'mute');draw()};
 sk.oninput=function(){drag=true;tc.textContent=fmt(sk.value/1000*S.dur);sk.style.setProperty('--p',(sk.value/10)+'%')};
 sk.onchange=function(){cmd('seekTo',[sk.value/1000*S.dur,true]);S.cur=sk.value/1000*S.dur;drag=false;draw()};
 function fs(){var d=document,on=d.fullscreenElement||d.webkitFullscreenElement||box.classList.contains('pfs');
  if(on){box.classList.remove('pfs');(d.exitFullscreen||d.webkitExitFullscreen||function(){}).call(d)}
  else{var r=box.requestFullscreen||box.webkitRequestFullscreen;if(r){var p=r.call(box);if(p&&p.catch)p.catch(function(){box.classList.add('pfs')})}else box.classList.add('pfs')}}
 fb.onclick=fs;hit.ondblclick=fs;
 box.onkeydown=function(e){if(e.target===sk||e.target===vl)return;var k=e.key;if(k===' '||k==='k'){e.preventDefault();toggle()}else if(k==='ArrowRight'){e.preventDefault();seekBy(5)}else if(k==='ArrowLeft'){e.preventDefault();seekBy(-5)}else if(k==='m')mt.onclick();else if(k==='f')fs()};
 ['mousemove','touchstart','click'].forEach(function(n){box.addEventListener(n,wake,{passive:true})});
 draw();
 return{el:box,destroy:function(){gone=true;clearTimeout(idle);removeEventListener('message',msg);try{if(document.fullscreenElement===box)document.exitFullscreen()}catch(e){}box.remove()},toggle:toggle}}
w.GO.player=make})(window);
