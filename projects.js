/* Visual project previews; all case-study copy here is deliberately provisional. */
(() => {
  const content = {
    legends: {number:'01 / VISUAL DESIGN & STORYTELLING',title:'Living Legends',intro:'Bringing a story to life, on screen and on stage.',direction:'A sample visual direction for presenting creative and social media work: expressive typography, movement, and a connected visual identity.',question:'How could digital storytelling help someone feel connected to a performance before they ever take their seat?'},
    makerspace: {number:'02 / UX THINKING & SERVICE DESIGN',title:'BYU Makerspace',intro:'Making the first step feel a little easier.',direction:'An illustrative starting-point experience for students exploring the Makerspace. The interface imagines simple paths into tools, learning, and making.',question:'How could we help a first-time visitor go from having an idea to knowing exactly where to begin?'},
    orra: {number:'03 / PRODUCT STRATEGY & USER EXPERIENCE',title:'Orra Dating',intro:'Exploring what helps people connect.',direction:'A sample product concept built around shared interests and conversation prompts. These screens illustrate a possible case-study presentation, not the existing Orra app.',question:'How could the first few interactions make meeting someone feel more natural and less intimidating?'}
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const entries = document.querySelectorAll('.project-entry');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const observer = new IntersectionObserver(items => items.forEach(item => {
      if(item.isIntersecting){item.target.classList.add('is-visible');observer.unobserve(item.target);}
    }),{threshold:.08});
    document.documentElement.classList.add('project-motion');
    entries.forEach(entry=>observer.observe(entry));
  }
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.project-stage').forEach(stage=>{
    let frame;
    stage.addEventListener('pointermove',event=>{
      if(reduce.matches || !fine.matches) return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const rect=stage.getBoundingClientRect();
        stage.style.setProperty('--mx',((event.clientX-rect.left)/rect.width-.5)*14+'px');
        stage.style.setProperty('--my',((event.clientY-rect.top)/rect.height-.5)*10+'px');
      });
    });
    stage.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);stage.style.setProperty('--mx','0px');stage.style.setProperty('--my','0px');});
  });
  // Living Legends stage light (home and work pages): opens on the dancer's face, then works like a follow spot
  // as you scroll, travelling down the dancer and widening a little. Runs only while on screen.
  if(!reduce.matches) document.querySelectorAll('.legends-stage').forEach(stage=>{
    const photo=stage.querySelector('.ll-photo');
    if(!photo) return;
    // On the small home card the light stays on the face; the follow spot travels only on the work page.
    const isHome=!!stage.closest('.selected-work--home');
    let x=null,y=null,r=0,tx=0,ty=0,visible=false,raf=0,openAt=0;
    // The light starts closed and opens on the face the first time the card is seen.
    stage.style.setProperty('--sr','0px');
    const baseR=()=>stage.clientHeight<360?185:stage.clientWidth<500?220:270;
    // 0 when the card's top enters at the bottom of the screen, 1 when its bottom leaves at the top.
    const scrollProgress=()=>{const b=stage.getBoundingClientRect(),vh=window.innerHeight;return Math.min(1,Math.max(0,(vh-b.top)/(vh+b.height)));};
    // Where the face is in the original photo (fractions of its width and height).
    const FACE_X=.405,FACE_Y=.235;
    const head=t=>{
      const s=stage.getBoundingClientRect(),d=photo.getBoundingClientRect();
      const W=photo.naturalWidth||1334,H=photo.naturalHeight||2000;
      const k=Math.max(d.width/W,d.height/H); // object-fit: cover
      const pos=getComputedStyle(photo).objectPosition.split(' ').map(v=>parseFloat(v)/100);
      const ox=(d.width-W*k)*pos[0],oy=(d.height-H*k)*pos[1];
      const loop=Math.min(22,d.width*.05);
      // Down the dancer as the card scrolls up past the middle of the screen.
      const travel=isHome?0:Math.max(0,scrollProgress()-.45)*H*k*.55;
      return [d.left-s.left+ox+FACE_X*W*k+Math.cos(t/1400)*loop, d.top-s.top+oy+FACE_Y*H*k+travel+Math.sin(t/1100)*loop*.7];
    };
    // Dust drifting through the beam: drawn inside the lit layer, so the spotlight mask hides it elsewhere.
    const dust=document.createElement('canvas');
    dust.className='ll-dust';
    stage.querySelector('.ll-lit').appendChild(dust);
    const ctx=dust.getContext('2d');
    let dw=0,dh=0;
    const sizeDust=()=>{
      const dpr=Math.min(2,window.devicePixelRatio||1);
      dw=stage.clientWidth;dh=stage.clientHeight;
      dust.width=dw*dpr;dust.height=dh*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    sizeDust();
    window.addEventListener('resize',sizeDust);
    const motes=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.00012,vy:-(.00008+Math.random()*.00022),r:.5+Math.random()*1.2,a:.2+Math.random()*.5,p:Math.random()*6.28}));
    const drawDust=t=>{
      ctx.clearRect(0,0,dw,dh);
      ctx.fillStyle='#fff4e8';
      for(const m of motes){
        m.x=(m.x+m.vx+1)%1;m.y=(m.y+m.vy+1)%1;
        ctx.globalAlpha=m.a*(.6+.4*Math.sin(t/900+m.p));
        ctx.beginPath();ctx.arc(m.x*dw,m.y*dh,m.r,0,6.283);ctx.fill();
      }
    };
    const tick=t=>{
      drawDust(t);
      [tx,ty]=head(t);
      if(x===null){x=tx;y=ty;}
      x+=(tx-x)*.07;y+=(ty-y)*.07;
      if(!openAt)openAt=t+350;
      if(t>openAt){r+=(baseR()*(.92+.28*scrollProgress())-r)*.03;stage.classList.add('is-lit');}
      stage.style.setProperty('--sx',x+'px');
      stage.style.setProperty('--sy',y+'px');
      stage.style.setProperty('--sr',r+'px');
      raf=visible?requestAnimationFrame(tick):0;
    };
    const start=()=>{if(!raf&&visible)raf=requestAnimationFrame(tick);};
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();}).observe(stage);
    }else{visible=true;start();}
  });
  const dialog=document.querySelector('.project-dialog');
  if(!dialog) return;
  let opener, previousOverflow;
  document.querySelectorAll('[data-open-project]').forEach(button=>button.addEventListener('click',()=>{
    const item=content[button.dataset.openProject];
    if(!item)return;
    opener=button;
    dialog.querySelector('.dialog-number').textContent=item.number;
    dialog.querySelector('#dialog-title').textContent=item.title;
    dialog.querySelector('.dialog-intro').textContent=item.intro;
    dialog.querySelector('.dialog-direction').textContent=item.direction;
    dialog.querySelector('.dialog-question').textContent=item.question;
    previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    dialog.showModal();
    dialog.scrollTop=0;
  }));
  dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    const r=dialog.getBoundingClientRect();
    if(event.target===dialog && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom))dialog.close();
  });
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow||'';opener?.focus({preventScroll:true});});
})();
