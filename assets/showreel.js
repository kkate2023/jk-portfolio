/* Project showreels: each panel cycles its own slides; a frosted dock jumps or pauses. */
(function(){
  var DUR=4200, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.stagep').forEach(function(stage){
    var slides=[].slice.call(stage.querySelectorAll('.slide')), i=0, timer=null, visible=false, userPaused=reduce, hover=false;
    stage.style.setProperty('--dur',DUR+'ms');
    var label=document.createElement('span'); label.className='label'; label.setAttribute('aria-live','polite');
    var dock=document.createElement('div'); dock.className='dock'; dock.setAttribute('role','group'); dock.setAttribute('aria-label','Screens');
    var btns=slides.map(function(sl,k){
      var b=document.createElement('button'); b.type='button';
      b.setAttribute('aria-label','Show: '+sl.dataset.label);
      var im=document.createElement('img'); im.src=sl.querySelector('img').src; im.alt=''; im.loading='lazy';
      b.appendChild(im); b.appendChild(document.createElement('i'));
      b.addEventListener('click',function(e){e.preventDefault();go(k,true)});
      dock.appendChild(b); return b;
    });
    var pause=document.createElement('button'); pause.type='button'; pause.className='pause'; pause.setAttribute('aria-label','Pause slideshow');
    pause.innerHTML='<svg class="bars" viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg><svg class="play" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9.5-5.5z"/></svg>';
    pause.addEventListener('click',function(e){e.preventDefault();userPaused=!userPaused;sync();});
    function arrow(dir){
      var b=document.createElement('button'); b.type='button'; b.className='arrow-btn ar-'+dir;
      b.setAttribute('aria-label',dir==='prev'?'Previous screen':'Next screen');
      b.innerHTML=dir==='prev'?'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 5 8l5 5"/></svg>':'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 3 5 5-5 5"/></svg>';
      b.addEventListener('click',function(e){e.preventDefault();go(i+(dir==='prev'?-1:1),true)});
      return b;
    }
    stage.appendChild(label); stage.appendChild(dock); stage.appendChild(pause);
    stage.appendChild(arrow('prev')); stage.appendChild(arrow('next'));
    dock.addEventListener('mouseenter',function(){hover=true;sync()});
    dock.addEventListener('mouseleave',function(){hover=false;sync()});

    function go(k,manual){
      i=(k+slides.length)%slides.length;
      slides.forEach(function(sl,n){sl.classList.toggle('on',n===i)});
      btns.forEach(function(b,n){
        b.classList.toggle('on',n===i); b.setAttribute('aria-current',n===i?'true':'false');
        var bar=b.querySelector('i'); bar.style.animation='none'; void bar.offsetWidth; bar.style.animation='';
      });
      label.textContent=slides[i].dataset.label;
      // preload the next slide's images
      slides[(i+1)%slides.length].querySelectorAll('img').forEach(function(im){im.loading='eager'});
      if(manual){restart();}
    }
    function running(){return visible && !userPaused && !hover && !document.hidden}
    function restart(){clearTimeout(timer); if(running()) timer=setTimeout(function(){go(i+1)},DUR);}
    function sync(){
      stage.classList.toggle('paused',!running());
      pause.setAttribute('aria-label',userPaused?'Play slideshow':'Pause slideshow');
      restart();
    }
    // advance on timer end
    var _go=go; go=function(k,manual){_go(k,manual); if(!manual) restart();};
    new IntersectionObserver(function(es){visible=es[0].isIntersecting; sync();},{threshold:.45}).observe(stage);
    document.addEventListener('visibilitychange',sync);
    go(0); sync();
  });
})();

/* Drag-to-compare sliders */
(function(){
  document.querySelectorAll('.compare').forEach(function(c){
    var r=c.querySelector('input[type=range]'); if(!r) return;
    function set(){c.style.setProperty('--pos',r.value+'%');}
    r.addEventListener('input',set); set();
  });
})();
