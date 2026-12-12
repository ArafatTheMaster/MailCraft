/* MailCraft — app shell: sidebar, toolbar, modals, export / import, shortcuts. */
(function () {
  'use strict';
  const EB = window.EB;
  const { store, compile, esc } = EB;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const UI_KEY = 'mailcraft:ui-theme';

  /* ---------- Sidebar ---------- */
  function buildPalette(query = '') {
    const q = query.trim().toLowerCase();
    const groups = { Layout: [], Basic: [], 'Content Blocks': [], 'E-commerce & Advanced': [] };
    Object.entries(EB.LAYOUTS).forEach(([k, l]) => groups.Layout.push({ kind: 'new-section', type: k, label: l.label, icon: `<span class="bars">${l.cols.map((c) => `<i style="flex:${c}"></i>`).join('')}</span>` }));
    Object.values(EB.WIDGETS).forEach((w) => groups[w.cat].push({ kind: 'new-widget', type: w.type, label: w.label, icon: esc(w.icon) }));

    const html = Object.entries(groups).map(([name, items]) => {
      const found = items.filter((i) => `${i.label} ${name}`.toLowerCase().includes(q));
      return found.length
        ? `<h3>${name}</h3><div class="grid">${found.map((i) => `<button type="button" class="tile" draggable="true" data-kind="${i.kind}" data-type="${i.type}"><span class="ico">${i.icon}</span><span>${i.label}</span></button>`).join('')}</div>`
        : '';
    }).join('');
    $('#palette').innerHTML = html || '<div class="empty-note">No widgets match your search.</div>';
  }

  function buildBlocks() {
    const items = EB.blocks.list();
    const tile = (b) => `<div class="block-row"><button type="button" class="tile block" draggable="true" data-kind="new-block" data-type="${b.id}">${esc(b.name)}</button>${b.mine ? `<button type="button" class="mini" data-remove="${b.id}" title="Delete saved block">✕</button>` : ''}</div>`;
    const mine = items.filter((b) => b.mine);
    $('#blocks-panel').innerHTML =
      `<p class="note">Ready-made rows. Tap or drag onto the canvas.</p>` +
      (mine.length ? `<h4>My Blocks</h4>${mine.map(tile).join('')}` : '') +
      `<h4>Library</h4>${items.filter((b) => !b.mine).map(tile).join('')}`;
  }

  function setPanel(name) {
    $('#sidebar').dataset.panel = name;
    $$('[data-panel-btn]').forEach((b) => b.classList.toggle('on', b.dataset.panelBtn === name));
  }
  const openDrawer = (open) => document.body.classList.toggle('drawer-open', open);

  /* ---------- Modals ---------- */
  function modal(title, body, cls = '') {
    const m = $('#modal');
    m.innerHTML = `<div class="dialog ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button type="button" class="mini" data-close aria-label="Close">✕</button></header><div class="dialog-body">${body}</div></div>`;
    m.hidden = false;
    $('[data-close]', m).addEventListener('click', closeModal);
    return m;
  }
  const closeModal = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; };

  function templatesModal() {
    const cats = ['All', ...EB.CATEGORIES];
    const m = modal('Template library',
      `<p class="note">Loading a template replaces the canvas. You can undo it.</p>` +
      `<div class="chips">${cats.map((c, i) => `<button type="button" data-cat="${c}" class="${i ? '' : 'on'}">${c}</button>`).join('')}</div>` +
      `<div class="templates">${EB.TEMPLATES.map((t) =>
        `<button type="button" class="template" data-id="${t.id}" data-cat="${t.cat}"><span class="thumb"><iframe title="" tabindex="-1" sandbox="" loading="lazy"></iframe></span><strong>${t.name}</strong><small>${t.cat}</small></button>`).join('')}</div>`, 'wide');
    $$('.template', m).forEach((b) => {
      const t = EB.TEMPLATES.find((x) => x.id === b.dataset.id);
      $('iframe', b).srcdoc = compile.toHtml(t.build()); // real, live thumbnail
      b.addEventListener('click', () => {
        store.load(t.build());
        closeModal();
        EB.toast(`Loaded “${t.name}”`);
      });
    });
    $$('.chips button', m).forEach((chip) => chip.addEventListener('click', () => {
      $$('.chips button', m).forEach((x) => x.classList.toggle('on', x === chip));
      $$('.template', m).forEach((b) => (b.hidden = chip.dataset.cat !== 'All' && b.dataset.cat !== chip.dataset.cat));
    }));
  }

  /** Sandboxed iframe: scripts never run in previews. */
  function previewModal() {
    const m = modal('Live preview',
      `<div class="bar"><div class="seg" id="pv-device"><button type="button" data-w="${store.doc.settings.width + 60}" class="on">Desktop</button><button type="button" data-w="768">Tablet</button><button type="button" data-w="375">Mobile</button></div><div class="seg" id="pv-mode"><button type="button" data-m="html" class="on">HTML</button><button type="button" data-m="text">Plain text</button></div></div>` +
      `<div class="pv-stage"><iframe title="Email preview" sandbox="allow-popups"></iframe><pre hidden></pre></div>`, 'full');
    const frame = $('iframe', m), pre = $('pre', m);
    frame.style.width = store.doc.settings.width + 60 + 'px';
    frame.srcdoc = compile.toHtml(store.doc).replace('<head>', '<head><base target="_blank">');
    pre.textContent = compile.toText(store.doc);
    $$('#pv-device button', m).forEach((b) => b.addEventListener('click', () => {
      $$('#pv-device button', m).forEach((x) => x.classList.toggle('on', x === b));
      frame.style.width = b.dataset.w + 'px';
    }));
    $$('#pv-mode button', m).forEach((b) => b.addEventListener('click', () => {
      $$('#pv-mode button', m).forEach((x) => x.classList.toggle('on', x === b));
      frame.hidden = b.dataset.m === 'text';
      pre.hidden = b.dataset.m !== 'text';
    }));
  }

  function testModal() {
    const s = store.doc.settings;
    const m = modal('Send test email (simulation)',
      `<p class="note">This is a static app with no mail server, so <b>nothing is sent</b>. It shows how the inbox row will look and checks for common problems. To send a real test, paste the exported HTML into your email platform.</p>` +
      `<form id="test-form"><div class="field"><label for="t-from">From name</label><input id="t-from" type="text" value="Your Company" required></div>` +
      `<div class="field"><label for="t-to">To</label><input id="t-to" type="email" placeholder="you@example.com" required></div>` +
      `<div class="field"><label for="t-sub">Subject</label><input id="t-sub" type="text" value="${esc(s.title)}" required></div>` +
      `<button class="btn primary" type="submit">Simulate send</button></form><div id="test-result"></div>`);
    $('#test-form', m).addEventListener('submit', (e) => {
      e.preventDefault();
      const from = $('#t-from', m).value, sub = $('#t-sub', m).value, to = $('#t-to', m).value;
      const preview = s.preheader || compile.toText(store.doc).replace(/\s+/g, ' ').slice(0, 90);
      $('#test-result', m).innerHTML =
        `<h4>Inbox preview for ${esc(to)}</h4><div class="inbox"><span class="avatar">${esc(from.trim().charAt(0).toUpperCase() || '?')}</span><div><b>${esc(from)}</b><div class="subject">${esc(sub)}</div><div class="pre">${esc(preview)}</div></div></div>` +
        (sub.length > 60 ? '<p class="check-item warn">⚠ Subject is over 60 characters and may be cut off.</p>' : '') +
        `<h4>Checks</h4>${compile.lint(store.doc).map(([k, msg]) => `<p class="check-item ${k}">${k === 'ok' ? '✓' : '⚠'} ${esc(msg)}</p>`).join('')}`;
    });
  }

  function exportContent(format, pretty, platform = 'generic') {
    const doc = store.doc;
    if (format !== 'json' && platform !== 'generic') return EB.studio.convert(exportContent(format, pretty), platform);
    if (format === 'html') {
      const html = compile.toHtml(doc);
      return pretty ? compile.prettify(html) : compile.minify(html);
    }
    if (format === 'mjml') return compile.toMjml(doc);
    if (format === 'json') return JSON.stringify(doc, null, 2);
    return compile.toText(doc);
  }
  const MIME = { html: 'text/html', mjml: 'text/plain', json: 'application/json', txt: 'text/plain' };

  function exportModal() {
    let format = 'html';
    const warnings = compile.lint(store.doc).filter(([k]) => k === 'warn');
    const m = modal('Export',
      `<div class="bar"><div class="seg" id="ex-format"><button type="button" data-f="html" class="on">HTML</button><button type="button" data-f="mjml">MJML</button><button type="button" data-f="json">JSON</button><button type="button" data-f="txt">Plain text</button></div>` +
      `<select id="ex-platform" aria-label="Merge tags for" style="width:auto">${Object.entries(EB.studio.PLATFORMS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>` +
      `<label id="ex-pretty-wrap"><input type="checkbox" id="ex-pretty"> Prettify</label></div>` +
      (warnings.length ? `<details><summary>${warnings.length} thing(s) to check before sending</summary>${warnings.map(([, w]) => `<p class="check-item warn">⚠ ${esc(w)}</p>`).join('')}</details>` : '') +
      `<p class="note" id="ex-tags"></p><textarea id="ex-out" class="code" readonly rows="14" spellcheck="false"></textarea>` +
      `<div class="bar"><button type="button" class="btn primary" id="ex-download">Download</button><button type="button" class="btn" id="ex-copy">Copy to clipboard</button><button type="button" class="btn" id="ex-mc">Mailchimp ZIP</button><button type="button" class="btn" id="ex-kl">Klaviyo package</button></div><p class="note">The ZIP buttons include your images (uploaded ones too) and set merge tags for that platform. Uploading itself is done by you in the platform.</p>`, 'wide');
    const out = $('#ex-out', m);
    const refresh = () => {
      const platform = $('#ex-platform', m).value;
      out.value = exportContent(format, $('#ex-pretty', m).checked, platform);
      const left = EB.studio.unmapped(store.doc, platform);
      $('#ex-tags', m).textContent = left.length ? `Check these tags yourself for this platform: ${left.join(', ')}` : '';
      $('#ex-platform', m).hidden = format === 'json';
      $('#ex-pretty-wrap', m).hidden = format !== 'html';
    };
    $$('#ex-format button', m).forEach((b) => b.addEventListener('click', () => {
      $$('#ex-format button', m).forEach((x) => x.classList.toggle('on', x === b));
      format = b.dataset.f;
      refresh();
    }));
    $('#ex-pretty', m).addEventListener('change', refresh);
    $('#ex-platform', m).addEventListener('change', refresh);
    $('#ex-download', m).addEventListener('click', () => EB.download(`${EB.slug(store.doc.settings.title)}.${format}`, out.value, MIME[format]));
    $('#ex-copy', m).addEventListener('click', async () => EB.toast((await EB.copy(out.value)) ? 'Copied' : 'Copy failed. Select the text and copy it.'));
    const pkg = (kind) => async () => {
      try {
        const r = await EB.studio.platformPackage(store.doc, kind);
        EB.saveBlob(r.name, r.blob);
        EB.toast(r.note);
      } catch (e) { console.error(e); EB.toast('Could not build the package.'); }
    };
    $('#ex-mc', m).addEventListener('click', pkg('mailchimp'));
    $('#ex-kl', m).addEventListener('click', pkg('klaviyo'));
    refresh();
  }

  function importFile(file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        store.load(EB.normalize(JSON.parse(r.result)));
        EB.toast('Project imported');
      } catch (e) {
        EB.toast('Could not import: that is not a MailCraft JSON file.');
      }
    };
    r.readAsText(file);
  }

  /* ---------- Toolbar and global events ---------- */
  function syncToolbar() {
    $('#undo').disabled = !store.canUndo();
    $('#redo').disabled = !store.canRedo();
    $('#doc-title').textContent = store.doc.settings.title;
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(UI_KEY, theme); } catch (e) { /* storage unavailable */ }
  }

  EB.ui = { modal, close: closeModal };

  const actions = {
    studio: () => EB.studioUI.menu(),
    undo: () => store.undo(),
    redo: () => store.redo(),
    templates: templatesModal,
    preview: previewModal,
    test: testModal,
    export: exportModal,
    import: () => $('#import-file').click(),
    save: () => EB.download(`${EB.slug(store.doc.settings.title)}.json`, exportContent('json'), MIME.json),
    copy: async () => EB.toast((await EB.copy(exportContent('html'))) ? 'Email HTML copied' : 'Copy failed. Use Export instead.'),
    theme: () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'),
    settings: () => { store.select('settings'); openDrawer(true); },
    drawer: () => openDrawer(!document.body.classList.contains('drawer-open')),
  };

  function init() {
    let theme = null;
    try { theme = localStorage.getItem(UI_KEY); } catch (e) { /* storage unavailable */ }
    setTheme(theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

    store.init();
    buildPalette();
    buildBlocks();
    EB.canvas.init($('#canvas'));
    EB.inspector.init($('#inspector'));
    syncToolbar();

    store.on((type, origin) => {
      if (type === 'saved') {
        $('#save-state').textContent = store.saveError ? 'Autosave failed (storage full or blocked)' : 'Saved in this browser';
        return;
      }
      if (type === 'blocks') return buildBlocks();
      EB.canvas.render();
      syncToolbar();
      if (type === 'select') {
        EB.inspector.render();
        if (origin !== 'add-section') setPanel(store.selected ? 'inspector' : 'widgets');
        else if ($('#sidebar').dataset.panel === 'inspector') setPanel('widgets');
        // On phones, open the settings drawer when something is selected
        if (store.selected && origin !== 'add-section' && matchMedia('(max-width: 820px)').matches) openDrawer(true);
      } else if (origin !== 'inspector') {
        EB.inspector.render();
      }
    });

    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action]');
      if (b) actions[b.dataset.action]();
      const more = $('#more');
      if (more.open && !e.target.closest('#more summary')) more.open = false;
    });
    $$('[data-panel-btn]').forEach((b) => b.addEventListener('click', () => setPanel(b.dataset.panelBtn)));
    $$('[data-device]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-device]').forEach((x) => x.classList.toggle('on', x === b));
      EB.canvas.setDevice(b.dataset.device);
    }));

    const palette = $('#palette');
    $('#search').addEventListener('input', (e) => buildPalette(e.target.value));
    palette.addEventListener('dragstart', (e) => {
      const t = e.target.closest('.tile');
      if (t) EB.canvas.startDrag(e, { kind: t.dataset.kind, type: t.dataset.type });
    });
    palette.addEventListener('dragend', () => EB.canvas.endDrag());
    palette.addEventListener('click', (e) => {
      const t = e.target.closest('.tile');
      if (!t) return;
      if (t.dataset.kind === 'new-section') store.addSection(t.dataset.type);
      else store.addWidget(t.dataset.type);
      openDrawer(false);
    });

    const blocks = $('#blocks-panel');
    blocks.addEventListener('dragstart', (e) => {
      const b = e.target.closest('.block');
      if (b) EB.canvas.startDrag(e, { kind: 'new-block', type: b.dataset.type });
    });
    blocks.addEventListener('dragend', () => EB.canvas.endDrag());
    blocks.addEventListener('click', (e) => {
      const del = e.target.closest('[data-remove]');
      if (del) { EB.blocks.remove(del.dataset.remove); return buildBlocks(); }
      const b = e.target.closest('.block');
      if (!b) return;
      store.insertSection(EB.blocks.make(b.dataset.type));
      setPanel('blocks');
      openDrawer(false);
    });

    $('#import-file').addEventListener('change', (e) => { importFile(e.target.files[0]); e.target.value = ''; });
    $('#modal').addEventListener('mousedown', (e) => { if (e.target.id === 'modal') closeModal(); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') return !$('#modal').hidden ? closeModal() : store.selected && store.select(null);
      const typing = e.target.closest('input,textarea,select,[contenteditable="true"]');
      if (typing || !$('#modal').hidden) return;
      const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? store.redo() : store.undo(); }
      else if (mod && k === 'y') { e.preventDefault(); store.redo(); }
      else if (store.selected && store.selected !== 'settings') {
        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); store.remove(store.selected); }
        else if (mod && k === 'd') { e.preventDefault(); store.duplicate(store.selected); }
      }
    });
    window.addEventListener('beforeunload', store.flush);
  }

  init();
})();
