/* Lëtz Go – wspólne funkcje (strona publiczna + podgląd w panelu) */
(function(w){
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function yt(u){u=u||'';var l=/[?&]list=([\w-]+)/.exec(u),i=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})(?![\w-])/.exec(u);return{id:i?i[1]:null,list:l?l[1]:null}}
function embed(u,auto){var y=yt(u);if(!y.id&&!y.list)return '';var q='rel=0&modestbranding=1&playsinline=1'+(auto?'&autoplay=1':'');
 return 'https://www.youtube.com/embed/'+(y.list?(y.id||'videoseries')+'?list='+y.list+'&':y.id+'?')+q}
function thumb(e){var y=yt(e.v);return e.th||(y.id?'https://i.ytimg.com/vi/'+y.id+'/hqdefault.jpg':'')}
function rgb(h){h=(h||'').replace('#','');if(h.length==3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16);return isNaN(n)?[0,0,0]:[n>>16&255,n>>8&255,n&255]}
function ink(h){var c=rgb(h);return (.299*c[0]+.587*c[1]+.114*c[2])>150?'#111':'#fff'}
var KEYS=['--csz','--pbg','--acc','--acc-ink','--ptx','--ov','--tsz','--tx','--ty','--tszm','--txm','--tym','--cx','--cy'];
function vars(p,el){var t=p.theme||{},a=t.accent||'#FF0050';el.style.setProperty('--pbg',t.bg||'#14070b');el.style.setProperty('--acc',a);el.style.setProperty('--acc-ink',ink(a));
 el.style.setProperty('--ptx',t.text||'#ffffff');el.style.setProperty('--ov',String((t.overlay==null?55:t.overlay)/100));el.style.setProperty('--tsz',String(p.titleSize||100));el.style.setProperty('--csz',String(p.cardSize||100));el.style.setProperty('--cx',String(p.cardX||0));el.style.setProperty('--cy',String(p.cardY||0));el.style.setProperty('--tx',String(p.titleX||0));el.style.setProperty('--ty',String(p.titleY||0));el.setAttribute('data-ta',p.titleAlign||'left');
 var m=p.mob;if(m){el.style.setProperty('--tszm',String(m.titleSize||100));el.style.setProperty('--txm',String(m.titleX||0));el.style.setProperty('--tym',String(m.titleY||0));el.setAttribute('data-tam',m.titleAlign||'left')}
 else{el.style.removeProperty('--tszm');el.style.removeProperty('--txm');el.style.removeProperty('--tym');el.removeAttribute('data-tam')}}
function unvars(el){KEYS.forEach(function(k){el.style.removeProperty(k)});el.removeAttribute('data-ta');el.removeAttribute('data-tam')}
function norm(p){if(p.seasons&&p.seasons.length)return p.seasons;var by={},out=[];(p.episodes||[]).forEach(function(e){var k=(e.s||'').trim();if(!by[k]){by[k]={name:k,episodes:[]};out.push(by[k])}by[k].episodes.push(e)});return out}
/* wygląd sezonu: sezon może nadpisać kolory, tło i grafikę tytułu programu (puste pole = jak w programie) */
function skin(p,s){if(!s||!p)return p;var q=Object.assign({},p);
 if(s.theme)q.theme=Object.assign({},p.theme||{},s.theme);
 if(s.bgImg)q.bgImg=s.bgImg;
 if(s.titleImg){q.titleImg=s.titleImg;q.textTitle=false}
 if(s.mob)q.mob=s.mob;
 if(s.tag)q.tag=s.tag;
 if(s.year)q.year=s.year;
 if(s.desc)q.desc=s.desc;
 if(norm(p).length>1)q.epCount=(s.episodes||[]).length;
 if(s.titleAlign)q.titleAlign=s.titleAlign;
 if(s.titleSize)q.titleSize=s.titleSize;
 if(s.titleX!=null)q.titleX=s.titleX;
 if(s.titleY!=null)q.titleY=s.titleY;
 return q}
function hasSkin(s){return !!(s&&(s.mob||s.theme||s.bgImg||s.titleImg||s.tag||s.year||s.desc||s.titleAlign||s.titleSize||s.titleX!=null||s.titleY!=null))}
function count(p){return norm(p).reduce(function(n,s){return n+(s.episodes||[]).length},0)}
function ttl(p,res,tag){if(p.titleImg&&!p.textTitle){var i=mk('img','ptitle');i.src=res(p.titleImg);i.alt=p.title||'';i.onerror=function(){var t=mk(tag||'div','ptitle txt',p.title||'Bez tytułu');if(i.parentNode)i.parentNode.replaceChild(t,i)};return i}return mk(tag||'div','ptitle txt',p.title||'Bez tytułu')}
function card(p,res,href){res=res||function(x){return x};var a=mk('a','pcard');a.href=href||'#'+p.slug;vars(p,a);
 var src=p.poster||p.bgImg;if(src){var im=mk('img','pc-img');im.src=res(src);im.alt='';im.loading='lazy';im.onerror=function(){im.remove()};a.append(im)}
 a.append(mk('i','pc-sh'));var t=mk('div','pc-t');t.append(ttl(p,res));a.append(t);return a}
function hero(p,res){res=res||function(x){return x};var d=mk('div','dh');vars(p,d);
 var bg=mk('div','dh-bg');if(p.bgImg){var bu=res(p.bgImg),pi=new Image();pi.onload=function(){bg.style.backgroundImage='url("'+bu+'")'};pi.src=bu}d.append(bg,mk('div','dh-ov'),mk('div','dh-fade'));
 var in_=mk('div','dh-in');in_.append(ttl(p,res,'h1'));var tx=heroText(p);tx.forEach(function(e){in_.append(e)});d.append(in_);return d}
function heroText(p){var out=[],m=mk('div','dh-meta'),n=p.epCount!=null?p.epCount:count(p);
 [p.tag,p.year,n?n+' odc.':''].forEach(function(x){if(x)m.append(mk('span','chip',x))});
 if(m.children.length)out.push(m);if(p.desc)out.push(mk('p','dh-desc',p.desc));return out}
w.GO={heroText:heroText,skin:skin,hasSkin:hasSkin,norm:norm,count:count,mk:mk,yt:yt,embed:embed,thumb:thumb,ink:ink,vars:vars,unvars:unvars,card:card,hero:hero,title:ttl}
})(window);
