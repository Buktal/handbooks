(function () {
  'use strict';
  var root = document.documentElement;
  var chapters = Array.from(document.querySelectorAll('section.chapter'));
  var toc = document.getElementById('chapter-navigation');
  var chapterLinks = Array.from(toc.querySelectorAll('a[href^="#ch"]'));
  var outline = document.getElementById('section-outline');
  var mobile = window.matchMedia('(max-width: 1023px)');
  var announcement = document.getElementById('manual-announcement');
  var searchRecords = [];
  var icons = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    bulb: '<path d="M9 18h6m-5 3h4M8.5 14.5a6 6 0 1 1 7 0L15 18H9Z"/>',
    warning: '<path d="m12 3 10 17H2L12 3Zm0 6v5m0 3v.1"/>',
    box: '<path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10 9-5M3 8l9 5v9M7.5 5.5l9 5"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrowRight: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H5m6-6-6 6 6 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    tool: '<path d="M14 5a6 6 0 0 0-7 7l-5 5 5 5 5-5a6 6 0 0 0 7-7l-4 4-4-4 4-4Z"/>',
    harness: '<path d="M5 4v16m14-16v16M5 12h14"/><circle cx="12" cy="12" r="3"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>';
  }
  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function cleanLabel(text) { return text.replace(/^[\s\p{Extended_Pictographic}\uFE0F]+/u, '').trim(); }
  function chapterTitle(chapter) {
    var heading = chapter.querySelector('h2').cloneNode(true);
    heading.querySelector('.chapter-no').remove();
    return heading.textContent.trim();
  }
  function navigate(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var detail = target.closest('details');
    if (detail) detail.open = true;
    if (location.hash === '#' + id) target.scrollIntoView();
    else location.hash = id;
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  // 先索引原始教材内容，避免把界面按钮写入搜索结果。
  chapters.forEach(function (chapter) {
    var current;
    var h3Index = 0;
    Array.from(chapter.children).forEach(function (child) {
      if (child.matches('h2,h3')) {
        if (!child.id) child.id = chapter.id + (child.matches('h2') ? '-title' : '-s' + (++h3Index));
        current = { id: child.id, title: child.textContent.trim(), chapter: chapterTitle(chapter), body: '' };
        searchRecords.push(current);
      } else if (current) current.body += ' ' + child.textContent;
    });
    chapter.querySelectorAll('h3').forEach(function (heading) {
      var anchor = element('a', 'heading-anchor', '#');
      anchor.href = '#' + heading.id;
      anchor.setAttribute('aria-label', '链接到' + heading.textContent);
      heading.append(anchor);
    });
    var selftest = chapter.querySelector('details.selftest');
    if (selftest) selftest.id = chapter.id + '-selftest';
  });
  document.querySelectorAll('.callout-title,.repo-box-title').forEach(function (title) {
    var kind = title.matches('.repo-box-title') ? 'box' : title.closest('.warn') ? 'warning' : title.closest('.tip') ? 'bulb' : 'info';
    var text = cleanLabel(title.textContent);
    title.innerHTML = icon(kind);
    title.append(document.createTextNode(text));
  });
  document.querySelectorAll('.chapter svg text').forEach(function (label) { label.textContent = cleanLabel(label.textContent); });
  document.querySelectorAll('.msg .role').forEach(function (role) {
    var text = role.textContent;
    var kind = role.closest('.m-user') ? 'user' : role.closest('.m-tool') ? 'tool' : role.closest('.m-assistant') ? 'harness' : 'info';
    role.innerHTML = icon(kind);
    role.append(document.createTextNode(text));
  });
  document.querySelectorAll('.msg').forEach(function (message) {
    var walker = document.createTreeWalker(message, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      var node = walker.currentNode;
      if (!node.parentElement.closest('code,.role')) node.textContent = node.textContent.replace(/[🔧✅]\s*/gu, '');
    }
  });

  // 所有代码内容保持原样。复制优先用剪贴板 API，并兼容本地文件。
  function fallbackCopy(text) {
    var active = document.activeElement;
    var input = element('textarea', 'sr-only');
    input.value = text;
    input.setAttribute('readonly', '');
    document.body.append(input);
    input.select();
    var success = document.execCommand('copy');
    input.remove();
    if (active) active.focus({ preventScroll: true });
    if (!success) throw new Error('copy failed');
  }
  document.querySelectorAll('pre').forEach(function (pre) {
    var code = pre.querySelector('code');
    var text = code ? code.textContent : pre.textContent;
    if (code) {
      var tokens = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:async|await|const|let|var|function|return|if|else|while|for|try|catch|throw|new|true|false|null|undefined|string|number|boolean)\b|\b\d+(?:\.\d+)?\b/g;
      var cursor = 0, match;
      code.replaceChildren();
      while ((match = tokens.exec(text)) !== null) {
        code.append(document.createTextNode(text.slice(cursor, match.index)));
        var token = match[0];
        var kind = token.startsWith('//') || token.startsWith('/*') ? 'comment' : /^["']/.test(token) ? 'string' : /^\d/.test(token) ? 'number' : 'keyword';
        code.append(element('span', 'syntax-' + kind, token));
        cursor = tokens.lastIndex;
      }
      code.append(document.createTextNode(text.slice(cursor)));
    }
    var wrap = element('div', 'code-block');
    var toolbar = element('div', 'code-toolbar');
    var label = element('span', 'code-label');
    label.innerHTML = icon('code');
    label.append(document.createTextNode(text.trim().startsWith('{') && text.includes('"') ? 'JSON' : /await|function|const |ToolDefinition/.test(text) ? 'TypeScript · 伪代码' : '代码与流程'));
    var copy = element('button', 'copy-code');
    copy.type = 'button';
    copy.innerHTML = icon('copy') + '<span>复制代码</span>';
    toolbar.append(label, copy);
    pre.before(wrap);
    wrap.append(toolbar, pre);
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', '代码示例，可横向滚动');
    copy.addEventListener('click', async function () {
      copy.disabled = true;
      try {
        try {
          if (!navigator.clipboard) throw new Error('clipboard unavailable');
          await navigator.clipboard.writeText(text);
        } catch (_) { fallbackCopy(text); }
        copy.innerHTML = icon('check') + '<span>已复制</span>';
        copy.classList.add('copied');
        announcement.textContent = '代码已复制';
      } catch (_) {
        copy.innerHTML = icon('copy') + '<span>请选中代码复制</span>';
        announcement.textContent = '无法访问剪贴板，请选中代码后复制';
      }
      copy.disabled = false;
      window.setTimeout(function () {
        copy.innerHTML = icon('copy') + '<span>复制代码</span>';
        copy.classList.remove('copied');
      }, 2000);
    });
  });
  var scrollRegions = [];
  document.querySelectorAll('table').forEach(function (table, index) {
    var wrap = element('div', 'table-wrap');
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', '数据表格 ' + (index + 1) + '，可横向滚动');
    table.before(wrap);
    wrap.append(table);
    scrollRegions.push(wrap);
  });
  document.querySelectorAll('.chapter figure > svg').forEach(function (svg) {
    var wrap = element('div', 'figure-scroll');
    var hint = element('div', 'figure-hint', '左右滑动查看完整示意图 ↔');
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', svg.getAttribute('aria-label') + '，可横向滚动');
    svg.before(hint, wrap);
    wrap.append(svg);
    wrap._hint = hint;
    scrollRegions.push(wrap);
  });
  chapters.forEach(function (chapter, index) {
    var nav = element('nav', 'chapter-navigation');
    nav.setAttribute('aria-label', '章节翻页');
    function pageLink(target, next) {
      var link = element('a', next ? 'next-chapter' : 'previous-chapter');
      link.href = '#' + target.id;
      var text = element('div');
      text.append(element('span', '', next ? '下一章' : '上一章'), element('strong', '', chapterTitle(target)));
      if (!next) link.innerHTML = icon('arrowLeft');
      link.append(text);
      if (next) link.insertAdjacentHTML('beforeend', icon('arrowRight'));
      return link;
    }
    if (index > 0) nav.append(pageLink(chapters[index - 1], false));
    if (index < chapters.length - 1) nav.append(pageLink(chapters[index + 1], true));
    chapter.append(nav);
  });

  // 抽屉目录：焦点约束、背景隔离和返回焦点。
  var menu = document.getElementById('toc-toggle');
  var backdrop = document.getElementById('toc-backdrop');
  var drawerOpen = false;
  var drawerOverflow = '';
  var background = Array.from(document.querySelectorAll('.site-header,main,.page-outline,.site-footer'));
  function closeDrawer(restoreFocus) {
    if (!drawerOpen) return;
    drawerOpen = false;
    toc.classList.remove('is-open');
    toc.removeAttribute('role');
    toc.removeAttribute('aria-modal');
    if (mobile.matches) toc.setAttribute('aria-hidden', 'true');
    menu.setAttribute('aria-expanded', 'false');
    backdrop.hidden = true;
    background.forEach(function (node) { node.inert = false; });
    document.body.style.overflow = drawerOverflow;
    if (restoreFocus) menu.focus({ preventScroll: true });
  }
  menu.addEventListener('click', function () {
    if (drawerOpen) { closeDrawer(true); return; }
    drawerOpen = true;
    drawerOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    toc.classList.add('is-open');
    toc.removeAttribute('aria-hidden');
    toc.setAttribute('role', 'dialog');
    toc.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-expanded', 'true');
    backdrop.hidden = false;
    background.forEach(function (node) { node.inert = true; });
    document.getElementById('toc-close').focus({ preventScroll: true });
  });
  document.getElementById('toc-close').addEventListener('click', function () { closeDrawer(true); });
  backdrop.addEventListener('click', function () { closeDrawer(true); });
  toc.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (link && drawerOpen) {
      event.preventDefault();
      closeDrawer(false);
      navigate(link.hash.slice(1));
    }
  });
  document.addEventListener('keydown', function (event) {
    if (!drawerOpen) return;
    if (event.key === 'Escape') { event.preventDefault(); closeDrawer(true); }
    if (event.key === 'Tab') {
      var focusable = Array.from(toc.querySelectorAll('a,button')).filter(function (node) { return node.getClientRects().length; });
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  function syncDrawer() {
    if (!mobile.matches) closeDrawer(false);
    if (mobile.matches && !drawerOpen) toc.setAttribute('aria-hidden', 'true');
    else toc.removeAttribute('aria-hidden');
  }
  mobile.addEventListener('change', syncDrawer);

  // 阅读位置和右侧小节目录共用一次滚动调度。
  var activeChapter = null;
  var activeHeadingId = '';
  var chapterPositions = [];
  var headingPositions = [];
  var scheduled = false;
  var initialPosition;
  try { initialPosition = localStorage.getItem('harness-reading-location'); } catch (_) { /* 无持久存储也能阅读。 */ }
  var savedTarget = initialPosition && document.getElementById(initialPosition);
  if (savedTarget && savedTarget.closest('.chapter')) {
    var start = document.getElementById('start-reading');
    start.href = '#' + savedTarget.id;
    start.querySelector('span').textContent = '继续阅读';
    start.title = '继续：' + chapterTitle(savedTarget.closest('.chapter'));
  }
  function refreshPositions() {
    chapterPositions = chapters.map(function (chapter) { return { node: chapter, top: chapter.getBoundingClientRect().top + window.scrollY }; });
    headingPositions = Array.from(document.querySelectorAll('.chapter h3')).map(function (heading) { return { node: heading, top: heading.getBoundingClientRect().top + window.scrollY }; });
    scrollRegions.forEach(function (region) {
      var overflows = region.scrollWidth > region.clientWidth + 1;
      if (overflows) region.tabIndex = 0; else region.removeAttribute('tabindex');
      if (region._hint) region._hint.hidden = !overflows;
    });
    queueReading();
  }
  function buildOutline(chapter) {
    outline.replaceChildren();
    document.getElementById('outline-chapter').textContent = chapterTitle(chapter);
    chapter.querySelectorAll('h3').forEach(function (heading) {
      var text = heading.firstChild.textContent.trim().replace(/^\d+\.\d+\s*/, '');
      var link = element('a', '', text);
      link.href = '#' + heading.id;
      outline.append(link);
    });
    var test = chapter.querySelector('details.selftest');
    var testLink = document.getElementById('chapter-selftest');
    testLink.hidden = !test;
    if (test) testLink.href = '#' + test.id;
  }
  document.getElementById('chapter-selftest').addEventListener('click', function (event) {
    event.preventDefault();
    var target = document.getElementById(this.hash.slice(1));
    target.open = true;
    navigate(target.id);
  });
  function updateReading() {
    scheduled = false;
    if (!chapterPositions.length) return;
    var line = window.scrollY + parseFloat(getComputedStyle(root).getPropertyValue('--header-height')) + 50;
    var current = chapterPositions[0].node;
    chapterPositions.forEach(function (item) { if (item.top <= line) current = item.node; });
    if (current !== activeChapter) {
      activeChapter = current;
      chapterLinks.forEach(function (link) {
        var active = link.hash === '#' + current.id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      });
      buildOutline(current);
      if (!mobile.matches || drawerOpen) {
        var activeLink = toc.querySelector('a.active');
        if (activeLink) {
          var bounds = activeLink.getBoundingClientRect(), navBounds = toc.getBoundingClientRect();
          if (bounds.bottom > navBounds.bottom || bounds.top < navBounds.top) toc.scrollTop += bounds.top - navBounds.top - toc.clientHeight / 2;
        }
      }
    }
    var sectionHeadings = headingPositions.filter(function (item) { return item.node.closest('.chapter') === current; });
    var heading = null;
    sectionHeadings.forEach(function (item) { if (item.top <= line) heading = item.node; });
    var readingId = heading ? heading.id : current.id;
    outline.querySelectorAll('a').forEach(function (link) {
      var active = heading && link.hash === '#' + heading.id;
      link.classList.toggle('active', !!active);
      if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    if (readingId !== activeHeadingId) {
      activeHeadingId = readingId;
      if (window.scrollY > document.getElementById('top').offsetHeight + 50) {
        try { localStorage.setItem('harness-reading-location', readingId); } catch (_) { /* 持久化可选。 */ }
      }
    }
    var extent = document.documentElement.scrollHeight - window.innerHeight;
    var progress = extent > 0 ? Math.max(0, Math.min(1, window.scrollY / extent)) : 0;
    var percentage = Math.round(progress * 100);
    document.getElementById('reading-percentage').textContent = percentage + '%';
    document.getElementById('reading-meter').setAttribute('aria-valuenow', String(percentage));
    document.getElementById('reading-progress-fill').style.transform = 'scaleX(' + progress + ')';
    document.getElementById('toc-progress-fill').style.transform = 'scaleX(' + progress + ')';
  }
  function queueReading() {
    if (!scheduled) { scheduled = true; window.requestAnimationFrame(updateReading); }
  }
  window.addEventListener('scroll', queueReading, { passive: true });
  window.addEventListener('resize', refreshPositions);
  document.querySelectorAll('details').forEach(function (detail) { detail.addEventListener('toggle', refreshPositions); });
  if (window.ResizeObserver) new ResizeObserver(refreshPositions).observe(document.querySelector('main'));
  if (document.fonts) document.fonts.ready.then(refreshPositions);

  // 搜索按小节定位；文字节点高亮避免将查询内容当成 HTML。
  var dialog = document.getElementById('search-dialog');
  var input = document.getElementById('manual-search');
  var results = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  var searchButton = document.getElementById('search-toggle');
  var searchOverflow = '';
  var searchLocked = false;
  function closeSearch() {
    if (!dialog.open) return;
    document.body.style.overflow = searchOverflow;
    searchLocked = false;
    dialog.close();
  }
  function highlight(node, text, terms) {
    var lower = text.toLowerCase(), cursor = 0;
    while (cursor < text.length) {
      var next = -1, matched = '';
      terms.forEach(function (term) {
        var index = lower.indexOf(term, cursor);
        if (index !== -1 && (next === -1 || index < next)) { next = index; matched = term; }
      });
      if (next === -1) { node.append(document.createTextNode(text.slice(cursor))); break; }
      node.append(document.createTextNode(text.slice(cursor, next)), element('mark', '', text.slice(next, next + matched.length)));
      cursor = next + matched.length;
    }
  }
  function renderSearch() {
    results.replaceChildren();
    var query = input.value.trim();
    if (!query) {
      status.textContent = '输入关键词，查找手册中的内容';
      var suggestions = element('div', 'search-suggestions');
      ['Agent Loop', '工具调用', '上下文', '权限', 'ZCode'].forEach(function (word) {
        var button = element('button', '', word);
        button.type = 'button';
        button.addEventListener('click', function () { input.value = word; renderSearch(); input.focus(); });
        suggestions.append(button);
      });
      results.append(suggestions);
      return;
    }
    var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    var matches = searchRecords.filter(function (record) {
      var text = (record.title + ' ' + record.body).toLowerCase();
      return terms.every(function (term) { return text.includes(term); });
    }).sort(function (a, b) {
      var score = function (record) { return terms.reduce(function (sum, term) { return sum + (record.title.toLowerCase().includes(term) ? 10 : 0); }, 0); };
      return score(b) - score(a);
    });
    status.textContent = matches.length ? '找到 ' + matches.length + ' 处匹配' + (matches.length > 32 ? '，显示前 32 处' : '') : '没有找到“' + query + '”';
    if (!matches.length) { results.append(element('p', 'search-empty', '试试更短的关键词，例如“循环”“工具”或“上下文”。')); return; }
    matches.slice(0, 32).forEach(function (record) {
      var link = element('a', 'search-result');
      link.href = '#' + record.id;
      link.append(element('span', '', record.chapter));
      var title = element('strong');
      highlight(title, record.title, terms);
      var body = record.body.replace(/\s+/g, ' ').trim();
      var match = body.toLowerCase().indexOf(terms[0]);
      var start = Math.max(0, match - 30);
      var snippet = (start ? '…' : '') + body.slice(start, start + 115) + (body.length > start + 115 ? '…' : '');
      var excerpt = element('p');
      highlight(excerpt, snippet, terms);
      link.append(title, excerpt);
      link.addEventListener('click', function (event) { event.preventDefault(); closeSearch(); navigate(record.id); });
      results.append(link);
    });
    results.scrollTop = 0;
  }
  function openSearch() {
    if (dialog.open) { input.focus(); return; }
    closeDrawer(false);
    searchOverflow = document.body.style.overflow;
    searchLocked = true;
    document.body.style.overflow = 'hidden';
    renderSearch();
    dialog.showModal();
    input.focus();
    input.select();
  }
  searchButton.addEventListener('click', openSearch);
  searchButton.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
  if (/Mac|iPhone|iPad/.test(navigator.platform)) searchButton.querySelector('kbd').textContent = '⌘ K';
  document.getElementById('search-close').addEventListener('click', closeSearch);
  dialog.addEventListener('cancel', function (event) { event.preventDefault(); closeSearch(); });
  dialog.addEventListener('close', function () {
    if (!dialog.open && searchLocked) {
      document.body.style.overflow = searchOverflow;
      searchLocked = false;
    }
  });
  dialog.addEventListener('click', function (event) {
    var box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) closeSearch();
  });
  input.addEventListener('input', renderSearch);
  dialog.addEventListener('keydown', function (event) {
    if (event.isComposing) return;
    if (event.key === 'Escape') { event.preventDefault(); closeSearch(); return; }
    var links = Array.from(results.querySelectorAll('a'));
    var index = links.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!links.length) return;
      var next = event.key === 'ArrowDown' ? Math.min(index + 1, links.length - 1) : index - 1;
      links.forEach(function (link) { link.classList.remove('selected'); });
      if (next < 0) input.focus();
      else { links[next].classList.add('selected'); links[next].focus(); }
    } else if (event.key === 'Enter' && document.activeElement === input && links.length) {
      event.preventDefault(); links[0].click();
    }
  });
  document.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); }
  });
  var printState;
  window.addEventListener('beforeprint', function () {
    closeSearch();
    closeDrawer(false);
    printState = Array.from(document.querySelectorAll('details')).map(function (detail) { return { node: detail, open: detail.open }; });
    printState.forEach(function (item) { item.node.open = true; });
  });
  window.addEventListener('afterprint', function () { if (printState) printState.forEach(function (item) { item.node.open = item.open; }); });
  root.classList.add('js');
  syncDrawer();
  refreshPositions();
  // 新生成的小节锚点也能在直接打开分享链接时定位。
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) {
      var detail = target.closest('details');
      if (detail) detail.open = true;
      window.requestAnimationFrame(function () { target.scrollIntoView({ behavior: 'instant' }); });
    }
  }
})();

