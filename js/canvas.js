/* MailCraft — live canvas. Rendered inside a Shadow DOM so builder CSS and email CSS never mix. */
(function () {
  'use strict';
  const EB = window.EB;
  const { store } = EB;
  const esc = EB.esc;
  let root, page, line, drag = null, target = null;

  const EDITOR_CSS = `
    :host{display:block;color-scheme:light}
    #page{min-height:420px;position:relative;padding-bottom:8px;text-align:center;-webkit-font-smoothing:antialiased}
    .eb-content{pointer-events:none;overflow:hidden}
    .ed{position:relative;outline:1px dashed transparent;outline-offset:-1px;cursor:pointer}
    .ed-section:hover{outline-color:#93a5ff}
    .ed-widget:hover{outline:1px solid #ec4899}
    .ed-section.sel{outline:2px solid #4f46e5;outline-offset:-2px}
    .ed-widget.sel{outline:2px solid #db2777;outline-offset:-2px}
    .tools{position:absolute;display:none;z-index:5;gap:1px;font:13px/1 system-ui,sans-serif;white-space:nowrap}
    .tools button{all:unset;cursor:pointer;color:#fff;padding:6px 8px;text-align:center;min-width:14px}
    .tools button:hover{filter:brightness(1.25);background:rgba(255,255,255,.18)}
    .ed-section>.tools{top:0;left:50%;transform:translateX(-50%);background:#4f46e5;border-radius:0 0 8px 8px}
    .ed-widget>.tools{top:0;right:0;background:#db2777;border-radius:0 0 0 8px}
    .ed-section:hover>.tools,.ed-section.sel>.tools,.ed-widget:hover>.tools,.ed-widget.sel>.tools{display:flex}
    .ed-col{min-height:30px;text-align:left}
    .ed-col.empty{min-height:80px;display:flex;align-items:center;justify-content:center;margin:4px;border:1px dashed #cbd5e1;color:#94a3b8;font:12px system-ui,sans-serif}
    .ed-col.over,#page.over{background:rgba(79,70,229,.08)}
    .hidden-mark{opacity:.35}
    .empty-page{padding:90px 24px;color:#64748b;font:15px/1.6 system-ui,sans-serif}
    #line{position:absolute;height:4px;background:#4f46e5;border-radius:2px;display:none;pointer-events:none;z-index:9;box-shadow:0 0 0 2px rgba(255,255,255,.8)}
    .mobile .eb-col{max-width:100%!important}
  `;

  const tool = (act, label, title) => `<button type="button" data-act="${act}" title="${title}" aria-label="${title}">${label}</button>`;
  const tools = (kind) =>
    `<div class="tools">${kind === 'section' ? '<button type="button" data-act="edit" class="grip" draggable="true" title="Drag section / edit" aria-label="Drag section">⠿</button>' : tool('edit', '✎', 'Edit')}` +
    `${tool('up', '↑', 'Move up')}${tool('down', '↓', 'Move down')}${tool('dup', '⧉', 'Duplicate')}${tool('del', '✕', 'Delete')}</div>`;

  function hiddenHere(p) {
    return (EB.canvas.device === 'mobile' && p.hideMobile) || (EB.canvas.device !== 'mobile' && p.hideDesktop);
  }

  function render() {
    const doc = store.doc;
    const s = doc.settings;
    const ctx = { settings: s, width: s.width, css: [] };
    const body = doc.sections.map((sec) => {
      const html = EB.compile.section(sec, ctx, (col, colCtx) => {
        const items = col.widgets.map((w) =>
          `<div class="ed ed-widget${store.selected === w.id ? ' sel' : ''}" data-id="${w.id}" draggable="true">${tools('widget')}` +
          `<div class="eb-content${hiddenHere(w.props) ? ' hidden-mark' : ''}">${EB.compile.widget({ ...w, props: { ...w.props, hideDesktop: false, hideMobile: false } }, colCtx)}</div></div>`
        ).join('');
        return `<div class="ed-col${col.widgets.length ? '' : ' empty'}" data-col="${col.id}">${items || 'Drop a widget here'}</div>`;
      });
      return `<div class="ed ed-section${store.selected === sec.id ? ' sel' : ''}${hiddenHere(sec.style) ? ' hidden-mark' : ''}" data-id="${sec.id}">${tools('section')}${html}</div>`;
    }).join('');

    const width = EB.canvas.device === 'mobile' ? '375px' : EB.canvas.device === 'tablet' ? '768px' : `${s.width + 40}px`;
    root.host.style.width = width;
    page.className = EB.canvas.device === 'mobile' ? 'mobile' : '';
    page.style.background = EB.color(s.bg) || '#fff';
    root.getElementById('email-css').textContent = ctx.css.join('\n') + '\ntable{border-spacing:0}img{max-width:100%}';
    page.innerHTML = body || '<div class="empty-page"><b>Your canvas is empty.</b><br>Drag a layout or widget here (or tap it), or open <b>Templates</b>.</div>';
    page.appendChild(line);

    EB.compile.usedFonts(doc).forEach((f) => {
      const id = 'gf-' + EB.slug(f);
      if (!document.getElementById(id)) {
        const l = document.createElement('link');
        l.id = id; l.rel = 'stylesheet'; l.href = EB.compile.fontUrl(f);
        document.head.appendChild(l);
      }
    });
  }

  /* ---------- Selection and quick actions ---------- */
  function onClick(e) {
    e.preventDefault();
    const act = e.target.closest('[data-act]');
    const el = e.target.closest('.ed');
    if (!el) return store.select(null);
    const id = el.dataset.id;
    if (!act || act.dataset.act === 'edit') return store.select(id);
    if (act.dataset.act === 'up') store.nudge(id, -1);
    if (act.dataset.act === 'down') store.nudge(id, 1);
    if (act.dataset.act === 'dup') store.duplicate(id);
    if (act.dataset.act === 'del') store.remove(id);
  }

  /* ---------- Drag and drop ---------- */
  const isSectionDrag = () => drag && ['section', 'new-section', 'new-block'].includes(drag.kind);

  function showLine(rect, after) {
    const base = page.getBoundingClientRect();
    line.style.display = 'block';
    line.style.left = rect.left - base.left + 'px';
    line.style.width = rect.width + 'px';
    line.style.top = (after ? rect.bottom : rect.top) - base.top - 2 + 'px';
  }
  function clearMarks() {
    line.style.display = 'none';
    page.classList.remove('over');
    root.querySelectorAll('.over').forEach((n) => n.classList.remove('over'));
  }
  const after = (e, rect) => e.clientY > rect.top + rect.height / 2;

  /** Work out where a drop would land, and show it. */
  function locate(e) {
    clearMarks();
    const el = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    const sections = [...page.querySelectorAll(':scope > .ed-section')];
    const sec = el.closest('.ed-section');

    if (isSectionDrag()) {
      if (!sec) { page.classList.add('over'); return { sectionIndex: sections.length }; }
      const r = sec.getBoundingClientRect(), a = after(e, r);
      showLine(r, a);
      return { sectionIndex: sections.indexOf(sec) + (a ? 1 : 0) };
    }

    const w = el.closest('.ed-widget');
    const col = el.closest('.ed-col');
    if (w) {
      const r = w.getBoundingClientRect(), a = after(e, r);
      const list = [...w.parentElement.querySelectorAll(':scope > .ed-widget')];
      showLine(r, a);
      return { column: w.parentElement.dataset.col, index: list.indexOf(w) + (a ? 1 : 0) };
    }
    if (col) { col.classList.add('over'); return { column: col.dataset.col }; }
    if (sec) {
      const r = sec.getBoundingClientRect(), a = after(e, r);
      showLine(r, a);
      return { sectionIndex: sections.indexOf(sec) + (a ? 1 : 0) };
    }
    page.classList.add('over');
    return { sectionIndex: sections.length };
  }

  function onDrop(e) {
    if (!drag) return;
    e.preventDefault();
    const t = target || locate(e);
    clearMarks();
    if (drag.kind === 'new-section') store.addSection(drag.type, t.sectionIndex);
    else if (drag.kind === 'new-block') store.insertSection(EB.blocks.make(drag.type), t.sectionIndex);
    else if (drag.kind === 'section') store.moveSection(drag.id, t.sectionIndex);
    else if (drag.kind === 'new-widget') store.addWidget(drag.type, t);
    else store.moveWidget(drag.id, t);
    drag = target = null;
  }

  EB.canvas = {
    device: 'desktop',
    startDrag(e, payload) {
      drag = payload;
      e.dataTransfer.effectAllowed = 'copyMove';
      e.dataTransfer.setData('text/plain', payload.type || payload.id); // Firefox needs data
    },
    endDrag() { drag = target = null; clearMarks(); },
    setDevice(d) { EB.canvas.device = d; render(); },
    render,

    init(host) {
      root = host.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${EDITOR_CSS}</style><style id="email-css"></style><div id="page"></div>`;
      page = root.getElementById('page');
      line = document.createElement('div');
      line.id = 'line';

      page.addEventListener('click', onClick);
      page.addEventListener('dragstart', (e) => {
        const grip = e.target.closest && e.target.closest('.grip');
        const el = e.target.closest && e.target.closest(grip ? '.ed-section' : '.ed-widget');
        if (!el) return e.preventDefault();
        EB.canvas.startDrag(e, { kind: grip ? 'section' : 'widget', id: el.dataset.id });
        if (grip) e.dataTransfer.setDragImage(el, 20, 20);
      });
      page.addEventListener('dragend', EB.canvas.endDrag);

      // The whole workspace accepts drops, so releasing just outside the page appends to the end
      const zone = host.parentElement.parentElement;
      zone.addEventListener('dragover', (e) => {
        if (!drag) return;
        e.preventDefault();
        const inner = e.composedPath()[0];
        if (page.contains(inner)) target = locate({ target: inner, clientY: e.clientY });
        else { clearMarks(); page.classList.add('over'); target = { sectionIndex: store.doc.sections.length }; }
      });
      zone.addEventListener('dragleave', (e) => { if (!zone.contains(e.relatedTarget)) { clearMarks(); target = null; } });
      zone.addEventListener('drop', onDrop);
      zone.addEventListener('click', (e) => { if (e.target === zone) store.select(null); });
      render();
    },
  };
})();
