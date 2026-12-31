// English is the default. A shared Chinese link carries its language in the URL.
(() => {
  const root = document.documentElement;
  const picker = document.querySelector('.language-picker');
  const copy = document.querySelector('#other-language')?.content;
  const title = document.title;
  const description = document.querySelector('meta[name="description"]');
  const originalDescription = description?.content;
  const blocks = () => document.querySelectorAll('article > :not(.bibliography), .bibliography h2, .works > li, #discussion');

  function swapText(chinese, keepPosition) {
    if (!copy) return;
    const line = document.querySelector('.toolbar').offsetHeight + 26;
    let index = -1, fraction = 0;
    if (keepPosition && scrollY > 0) {
      // Match a passage even when it spans several paragraphs in translation.
      for (const block of blocks()) {
        const rect = block.getBoundingClientRect();
        if (rect.top > line) break;
        index++;
        fraction = (line - rect.top) / Math.max(rect.height, 1);
      }
    }
    root.lang = chinese ? 'zh-CN' : 'en';
    const pictures = document.querySelectorAll('article img');
    copy.querySelectorAll('article img:not([src])').forEach((img, i) => {
      img.src = pictures[i].getAttribute('src');
    });
    // Keep the inactive language inert, including all its fragment identifiers.
    for (const next of Array.from(copy.children)) {
      const current = document.querySelector('[data-part="' + next.dataset.part + '"]');
      current.replaceWith(next);
      copy.append(current);
    }
    if (index >= 0) {
      const rect = blocks()[index].getBoundingClientRect();
      window.scrollBy(0, rect.top + rect.height * fraction - line);
    }
  }
  function display(chinese, initial = false) {
    if (!initial && chinese === (root.lang === 'zh-CN')) return;
    if (chinese || !initial) swapText(chinese, !initial);
    const lang = chinese ? 'zh' : 'en';
    root.lang = chinese ? 'zh-CN' : 'en';
    document.title = chinese ? root.dataset.titleZh : title;
    if (description) description.content = chinese ? description.dataset.zh : originalDescription;
    picker.setAttribute('aria-label', chinese ? '页面语言' : 'Language');
    picker.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });
    document.querySelectorAll('a[href]:not(.author)').forEach(link => {
      const href = link.getAttribute('href');
      if (!/^(?:\.\.\/|\w+\/)*index\.html(?:\?lang=zh)?(?:#.*)?$/.test(href)) return;
      link.setAttribute('href', href.replace(/index\.html(?:\?lang=zh)?/, 'index.html' + (chinese ? '?lang=zh' : '')));
    });
    if (!initial) {
      const url = new URL(location.href);
      if (chinese) url.searchParams.set('lang','zh');
      else url.searchParams.delete('lang');
      try { history.replaceState(history.state, '', url); } catch { /* Some local file viewers disallow this. */ }
    }
    document.dispatchEvent(new Event('site-language'));
  }
  picker.addEventListener('click', e => {
    const button = e.target.closest('[data-lang]');
    if (button) display(button.dataset.lang === 'zh');
  });
  display(new URLSearchParams(location.search).get('lang') === 'zh', true);
})();
