(() => {
  const profiles = document.querySelector('#profiles');
  for (const [name, value] of Object.entries(window.portfolioLinks || {})) {
    const href = String(value).trim();
    if (!href) continue;
    const a = document.createElement('a');
    if (name === 'Email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href)) {
      a.href='mailto:'+href;
    } else {
      try {
        const profile = new URL(href);
        if (!['https:','http:'].includes(profile.protocol)) continue;
        a.href=profile.href;
      } catch { continue; }
      a.target='_blank';
      a.rel='noopener noreferrer';
    }
    a.textContent=name;
    profiles.append(a);
  }
  if (profiles.children.length) document.querySelectorAll('[data-contact]').forEach(el=>el.hidden=false);

  const nav=document.querySelector('#nav');
  const menu=document.querySelector('.menu');
  function openMenu(expanded) {
    nav.classList.toggle('open',expanded);
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label',expanded ? 'Close menu':'Open menu');
    menu.querySelector('use').setAttribute('href',expanded?'#close':'#menu-icon');
  }
  menu.addEventListener('click',event=>{
    const opening=!nav.classList.contains('open');
    openMenu(opening);
    if(opening && event.detail===0) nav.querySelector('a').focus();
  });
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) openMenu(false)});
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) {openMenu(false);menu.focus()}
  });
  document.querySelector('.top').addEventListener('focusout',e=>{
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) openMenu(false);
  });
  document.querySelectorAll('[data-open]').forEach(btn=>{
    btn.setAttribute('aria-haspopup','dialog');
    btn.addEventListener('click',()=>{
      const dialog=document.getElementById(btn.dataset.open);
      dialog.showModal();
      dialog.scrollTop=0;
    });
  });
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if (e.target!==dialog) return;
      const box=dialog.getBoundingClientRect();
      if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dialog.close();
    });
  });
  document.querySelectorAll('#chart a').forEach(a=>a.addEventListener('click',()=>document.querySelector('#chart').close()));
})();
