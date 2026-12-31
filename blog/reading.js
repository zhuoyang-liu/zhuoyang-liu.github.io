(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const local = (en, zh) => root.lang === 'zh-CN' ? zh : en;
  const theme = $('.sun-moon');
  const syncTheme = () => {
    const label = root.dataset.theme === 'dark' ? local('Use light theme', '切换至浅色') : local('Use dark theme', '切换至深色');
    theme.title = label;
    theme.setAttribute('aria-label', label);
  };
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('zl-writing-theme', root.dataset.theme); } catch {}
    syncTheme();
  });
  syncTheme();
  document.addEventListener('site-language', syncTheme);
  const nav = $('aside');
  if (!nav) return;

  const menu = $('.menu');
  const openClass = 'toc-open';
  const mobile = matchMedia('(max-width:939px)');
  let anchors, headings;
  const progress = $('.reading-progress');
  let prev = -1;
  const reveal = node => {
    if (!node || !nav.clientHeight) return;
    const y = node.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (y < 0 || y + node.offsetHeight > nav.clientHeight)
      nav.scrollTop += y - nav.clientHeight / 2;
  };
  const menuVisible = open => {
    root.classList.toggle(openClass, open);
    menu.setAttribute('aria-expanded', String(open));
    const label = open ? local('Close', '收起') : local('Contents', '目录');
    menu.querySelector('span').textContent = label;
    menu.setAttribute('aria-label', label);
    if (open) {
      const a = anchors[prev] || anchors[0];
      reveal(a); a.focus({preventScroll:true});
    }
  };
  menu.onclick = () => menuVisible(!root.classList.contains(openClass));
  $('.shade').onclick = () => menuVisible(false);
  nav.onclick = e => {
    const a = e.target.closest('a');
    if (a && mobile.matches) {
      menuVisible(false);
      const h=document.getElementById(a.hash.slice(1));
      if (h) { h.setAttribute('tabindex','-1'); h.focus({preventScroll:true}); }
    }
  };
  mobile.addEventListener('change', () => menuVisible(false));
  document.addEventListener('keydown', e => {
    if (e.key==='Escape' && root.classList.contains(openClass)){
      menuVisible(false);menu.focus({preventScroll:true});
    }
  });
  let queued = false;
  function update(){
    queued=false;
    const length=Math.max(root.scrollHeight-innerHeight,1);
    // Loading more comments shouldn't undo reading progress.
    const end = headings[headings.length - 1];
    const readingLength = end.id === 'discussion' ? Math.max(1, end.getBoundingClientRect().top + scrollY - innerHeight) : length;
    const ratio=Math.min(1,Math.max(0,scrollY/readingLength));
    progress.style.transform='scaleX('+ratio+')';
    let index=0;
    for(let i=0;i<headings.length;i++){
      if(headings[i].getBoundingClientRect().top>115)break;
      index=i;
    }
    if(length-scrollY<5)index=headings.length-1;
    if (prev!==index) {
      if(prev>=0)anchors[prev].removeAttribute('aria-current');
      anchors[index].setAttribute('aria-current','location');
      if(!mobile.matches)reveal(anchors[index]);
      prev=index;
    }
  }
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('pageshow',schedule);
  const viewer=$('dialog.viewer');
  function syncReader() {
    anchors = Array.from(nav.querySelectorAll('.outline a'));
    headings = anchors.map(a => document.getElementById(a.hash.slice(1)));
    anchors.forEach(a => a.removeAttribute('aria-current'));
    prev = -1;
    menuVisible(false);
    viewer.setAttribute('aria-label', local('View full image', '查看原图'));
    viewer.querySelector('.close').setAttribute('aria-label', local('Close image', '关闭图片'));
    update();
  }
  document.addEventListener('site-language', syncReader);
  syncReader();
  const large=document.createElement('img');
  $('.reading').addEventListener('click', e => {
    const btn = e.target.closest('.zoom');
    if (!btn) return;
    const source=btn.querySelector('img');
    viewer.querySelector('figure').append(large);
    large.alt=source.alt;
    large.src=source.src;
    viewer.classList.remove('full');
    viewer.showModal();
    viewer.scrollTo(0,0);
  });
  viewer.onclick=e=>{
    if(e.target!==large){viewer.close();return}
    const box=large.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    if(viewer.classList.toggle('full')){
      viewer.scrollTo(large.offsetLeft+x*large.offsetWidth-innerWidth/2,large.offsetTop+y*large.offsetHeight-innerHeight/2);
    }else{viewer.scrollTo(0,0)}
  };
  viewer.addEventListener('close',()=>{large.remove();large.removeAttribute('src');viewer.classList.remove('full')});
})();
