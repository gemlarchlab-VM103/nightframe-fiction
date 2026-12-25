/* Keep the central reading links and sidebar in sync, including newly published articles. */
(() => {
  const mount = document.querySelector('[data-editorial-feature]');
  const archive = document.querySelector('[data-editorial-inline-index]');
  const latestLink = document.querySelector('[data-editorial-latest-link]');
  if (!mount && !archive && !latestLink) return;
  const idx = document.querySelector('aside.index nav');
  if (!idx) return;
  const entries = [...idx.querySelectorAll('a[href]')].map(a => {
    let u;
    try { u = new URL(a.getAttribute('href'), location.href); } catch { return null; }
    const id = u.pathname.match(/\/(\d{3})\/$/)?.[1];
    if (!id || u.origin !== location.origin) return null;
    const badge = a.querySelector('.resource-tag')?.textContent.trim() || '';
    const clean = a.cloneNode(true);
    clean.querySelectorAll('.num,.resource-tag').forEach(el => el.remove());
    const title = clean.textContent.trim().replace(/^\d{3}\s*[｜|·：:]\s*/, '').trim();
    return title ? {id, title, href:u.href, badge, current:a.getAttribute('aria-current') === 'page'} : null;
  }).filter(Boolean).sort((a,b) => b.id.localeCompare(a.id));
  if (!entries.length) return;
  const [latest, ...older] = entries;
  const link = entry => {
    const a = document.createElement('a');
    a.href = entry.href;
    a.textContent = entry.title;
    return a;
  };
  if (mount) {
    const article = document.createElement('article');
    article.className = 'editorial-latest';
    const code = document.createElement('div');
    code.className = 'code';
    code.textContent = latest.id + ' · 最新刊出';
    const h = document.createElement('h2');
    h.append(link(latest));
    const deck = document.createElement('p');
    deck.className = 'editorial-deck';
    const label = document.createElement('small');
    label.className = 'editorial-excerpt-label';
    label.textContent = '專欄自介摘句';
    deck.append(label, document.createElement('br'), document.createTextNode(mount.dataset.deck || ''));
    const btn = link(latest);
    btn.className = 'btn';
    btn.textContent = latest.badge ? '閱讀文章與下載資源' : '閱讀最新文章';
    article.append(code,h,deck,btn);
    const ul = document.createElement('ul');
    ul.className = 'editorial-recent';
    for (const e of older) {
      const li = document.createElement('li'), num = document.createElement('span'), div = document.createElement('div');
      num.className = 'code';
      num.textContent = e.id;
      div.append(link(e));
      if (e.badge) {
        const small = document.createElement('small');
        small.textContent = e.badge;
        div.append(small);
      }
      li.append(num,div);
      ul.append(li);
    }
    mount.replaceChildren(article, ...(older.length ? [ul] : []));
    mount.hidden = false;
  }
  if (latestLink) {
    latestLink.href = latest.href;
    latestLink.textContent = '閱讀最新文章 ' + latest.id;
  }
  if (archive) {
    const label = document.createElement('span');
    label.textContent = '全部已刊文章：';
    const links = [...entries].reverse().map(e => {
      const a = link(e);
      a.textContent = e.id + (e.id === latest.id ? '（最新）' : '');
      a.setAttribute('aria-label', e.id + '｜' + e.title + (e.id === latest.id ? '（最新）' : ''));
      if (e.current) a.setAttribute('aria-current','page');
      return a;
    });
    archive.replaceChildren(label, ...links);
  }
})();
