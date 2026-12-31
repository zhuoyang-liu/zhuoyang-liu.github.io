(() => {
  const section = document.getElementById('discussion');
  const comments = section.querySelector('.giscus');
  const status = section.querySelector('.discussion-status');
  const root = document.documentElement;
  const origin = 'https://giscus.app';
  const categoryId = 'DIC_kwDORLxRk84DO1GA';
  const returning = new URLSearchParams(location.search).has('giscus');
  // GitHub redirects to the URL the widget first saw, even if the reader
  // subsequently switched languages without reloading this page.
  const languageKey = 'giscus-language:' + location.pathname;
  if (returning) {
    try {
      const lang = sessionStorage.getItem(languageKey);
      if (lang === 'zh' || lang === 'en') document.querySelector('.language-picker [data-lang="' + lang + '"]').click();
      sessionStorage.removeItem(languageKey);
    } catch {}
  }
  const options = () => ({lang: root.lang, theme: root.dataset.theme === 'dark' ? 'dark' : 'light'});
  const local = (en, zh) => root.lang === 'zh-CN' ? zh : en;
  let state = 'idle', timer, sent;

  function rememberLanguage() {
    try { sessionStorage.setItem(languageKey, local('en', 'zh')); } catch {}
  }

  function display() {
    status.textContent = '';
    if (location.protocol === 'file:') {
      const link = document.createElement('a');
      link.href = 'https://zhuoyang-liu.github.io/blog/2026/' + local('', '?lang=zh') + '#discussion';
      link.textContent = local('Discuss this essay online ↗', '在网页版参与讨论 ↗');
      status.append(link);
    } else if (state === 'loading') {
      status.textContent = local('Loading comments…', '正在加载评论…');
    } else if (state === 'failed') {
      status.textContent = local('Comments couldn’t load. ', '评论区暂时无法加载。');
      const link = document.createElement('a');
      link.href = 'https://github.com/zhuoyang-liu/zhuoyang-liu.github.io/discussions';
      link.textContent = local('View discussions on GitHub ↗', '前往 GitHub 讨论区 ↗');
      status.append(link);
    }
    const frame = comments.querySelector('iframe');
    if (!frame || state !== 'ready') return;
    frame.title = local('Likes and comments', '点赞与评论');
    const next = options();
    if (sent.theme === next.theme && sent.lang === next.lang) return;
    // Resending lang on a theme change can restart the widget's translation.
    const setConfig = {};
    if (sent.lang !== next.lang) {
      rememberLanguage();
      setConfig.lang = next.lang;
    }
    if (sent.theme !== next.theme) setConfig.theme = next.theme;
    frame.contentWindow.postMessage({giscus: {setConfig}}, origin);
    sent = next;
  }

  function clearCallback() {
    if (!returning) return;
    const url = new URL(location.href);
    if (!url.searchParams.has('giscus')) return;
    url.searchParams.delete('giscus');
    history.replaceState(history.state, '', url);
  }

  function fail() {
    clearCallback();
    clearTimeout(timer);
    state = 'failed';
    display();
  }

  function load() {
    if (state !== 'idle') return;
    state = 'loading';
    display();
    rememberLanguage();
    sent = options();
    const script = document.createElement('script');
    script.src = origin + '/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    Object.assign(script.dataset, {
      repo: 'zhuoyang-liu/zhuoyang-liu.github.io', repoId: 'R_kgDORLxRkw',
      category: 'Announcements', categoryId,
      // Use the same key for both languages, index.html and directory URLs.
      mapping: 'specific', term: '2026 in Review: In the Best of Times · 在最好的时代',
      strict: '1', reactionsEnabled: '1', inputPosition: 'top', ...sent
    });
    script.onerror = fail;
    script.onload = clearCallback;
    timer = setTimeout(fail, 15000);
    section.append(script);
  }

  window.addEventListener('message', event => {
    if (event.origin !== origin || event.source !== comments.querySelector('iframe')?.contentWindow) return;
    const msg = event.data?.giscus;
    if (!msg) return;
    if (msg.error && !String(msg.error).includes('Discussion not found')) return fail();
    if (msg.resizeHeight && state !== 'ready') {
      clearTimeout(timer);
      state = 'ready';
      display();
      // The iframe grows after GitHub redirects back to the article.
      if (returning || location.hash === '#discussion') {
        requestAnimationFrame(() => {
          const top = section.getBoundingClientRect().top;
          if (returning || (top > -150 && top < innerHeight)) section.scrollIntoView();
        });
      }
    }
  });
  new MutationObserver(display).observe(root, {attributes: true, attributeFilter: ['lang', 'data-theme']});
  if (location.protocol === 'file:') return display();
  if (returning || !('IntersectionObserver' in window)) return load();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    load();
  }, {rootMargin: '800px 0px'});
  observer.observe(section);
})();
