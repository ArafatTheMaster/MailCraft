/* MailCraft — document model, import validation, history and autosave. */
(function () {
  'use strict';
  const EB = window.EB;
  const KEY = 'mailcraft:project:v1';

  EB.LAYOUTS = {
    '1': { label: '1 Column', cols: [100] },
    '50-50': { label: '2 Col 50/50', cols: [50, 50] },
    '30-70': { label: '2 Col 30/70', cols: [30, 70] },
    '70-30': { label: '2 Col 70/30', cols: [70, 30] },
    '3': { label: '3 Columns', cols: [33.333, 33.333, 33.333] },
    '4': { label: '4 Columns', cols: [25, 25, 25, 25] },
    '60-40': { label: '2 Col 60/40', cols: [60, 40] },
    '40-60': { label: '2 Col 40/60', cols: [40, 60] },
    '75-25': { label: '2 Col 75/25', cols: [75, 25] },
    '25-75': { label: '2 Col 25/75', cols: [25, 75] },
    '25-50-25': { label: '3 Col 25/50/25', cols: [25, 50, 25] },
    '20-60-20': { label: '3 Col 20/60/20', cols: [20, 60, 20] },
    '5': { label: '5 Columns', cols: [20, 20, 20, 20, 20] },
  };

  const settings = () => ({
    title: 'Untitled email', preheader: '', width: 600, bg: '#f1f5f9', contentBg: '#ffffff',
    font: 'Arial', textColor: '#1e293b', linkColor: '#4f46e5',
  });
  const sectionStyle = () => ({
    bgColor: '', fullBg: '', bgImage: '', padding: EB.sp(0), margin: EB.sp(0), borderWidth: 0, borderStyle: 'solid',
    borderColor: '#e2e8f0', radius: 0, shadow: 'none', cssClass: '', hideDesktop: false, hideMobile: false,
    colBg: '', colGap: 0, colRadius: 0, colBorder: '',
  });

  EB.widget = (type, props) => ({ id: EB.uid(), type, props: { ...EB.WIDGETS[type].defaults(), ...props } });
  EB.section = (layout = '1', style = {}, cols) => ({
    id: EB.uid(), layout, style: { ...sectionStyle(), ...style },
    columns: EB.LAYOUTS[layout].cols.map((_, i) => ({ id: EB.uid(), widgets: (cols && cols[i]) || [] })),
  });
  EB.newDoc = (s = {}, sections = []) => ({ app: 'mailcraft', version: 1, settings: { ...settings(), ...s }, sections });

  /* ---------- Validation of imported / stored data ---------- */
  /** Force every value to the type of its default; unknown keys are dropped. */
  function coerce(defaults, input) {
    const out = {};
    for (const [k, d] of Object.entries(defaults)) {
      const v = input ? input[k] : undefined;
      if (v === undefined || v === null) out[k] = d;
      else if (typeof d === 'number') out[k] = Number.isFinite(+v) ? Math.max(0, Math.min(4000, +v)) : d;
      else if (typeof d === 'boolean') out[k] = v === true;
      else if (typeof d === 'object') {
        out[k] = EB.sp(0);
        ['t', 'r', 'b', 'l'].forEach((s) => (out[k][s] = Math.max(0, Math.min(400, +v[s] || 0))));
        out[k].linked = v.linked === true;
      } else out[k] = String(v);
    }
    if ('cssClass' in out) out.cssClass = out.cssClass.replace(/[^\w\- ]/g, '');
    if ('btnVariant' in out && !['solid', 'outline', 'soft', 'link'].includes(out.btnVariant)) out.btnVariant = 'solid';
    if ('btn2Variant' in out && !['solid', 'outline', 'soft', 'link'].includes(out.btn2Variant)) out.btn2Variant = 'solid';
    if ('btnShape' in out && !['custom', 'square', 'rounded', 'pill'].includes(out.btnShape)) out.btnShape = 'custom';
    if ('shadow' in out && !(out.shadow in EB.SHADOWS)) out.shadow = 'none';
    if ('align' in out && !['left', 'center', 'right'].includes(out.align)) out.align = 'left';
    if ('borderStyle' in out && !['solid', 'dashed', 'dotted', 'double'].includes(out.borderStyle)) out.borderStyle = 'solid';
    return out;
  }

  EB.normalize = (raw) => {
    if (!raw || !Array.isArray(raw.sections)) throw new Error('Not a MailCraft project file');
    const s = coerce(settings(), raw.settings);
    s.width = Math.max(480, Math.min(700, s.width));
    const seen = new Set();
    const id = (v) => {
      const out = /^[\w-]{1,24}$/.test(v) && !seen.has(v) ? v : EB.uid();
      seen.add(out);
      return out;
    };
    return EB.newDoc(s, raw.sections.map((sec) => {
      const layout = EB.LAYOUTS[sec.layout] ? sec.layout : '1';
      return {
        id: id(sec.id), layout, style: coerce(sectionStyle(), sec.style),
        columns: EB.LAYOUTS[layout].cols.map((_, i) => {
          const col = (sec.columns || [])[i] || {};
          return {
            id: id(col.id),
            widgets: (col.widgets || []).filter((w) => w && Object.prototype.hasOwnProperty.call(EB.WIDGETS, w.type))
              .map((w) => ({ id: id(w.id), type: w.type, props: coerce(EB.WIDGETS[w.type].defaults(), w.props) })),
          };
        }),
      };
    }));
  };

  /* ---------- Store with undo / redo ---------- */
  const listeners = [];
  let past = [], future = [], last = '', lastKey = '', lastTime = 0, saveTimer;

  const store = (EB.store = {
    doc: null,
    selected: null, // element id, 'settings', or null
    saveError: false,

    on(fn) { listeners.push(fn); },
    emit(type, origin) { listeners.forEach((fn) => fn(type, origin)); },

    init() {
      let doc = null;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) doc = EB.normalize(JSON.parse(raw));
      } catch (e) { console.warn('Could not restore autosave', e); }
      store.doc = doc || EB.TEMPLATES[0].build();
      last = JSON.stringify(store.doc);
    },

    /** Record the current doc. Edits sharing `key` within 1s merge into one undo step. */
    commit(origin, key) {
      const now = JSON.stringify(store.doc);
      if (now === last) return;
      const merge = key && key === lastKey && Date.now() - lastTime < 1000;
      if (!merge) {
        past.push(last);
        if (past.length > 100) past.shift();
      }
      future = [];
      last = now; lastKey = key || ''; lastTime = Date.now();
      store.persist();
      store.emit('doc', origin);
    },

    persist() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(store.flush, 350);
    },
    flush() {
      try {
        localStorage.setItem(KEY, last);
        store.saveError = false;
      } catch (e) {
        store.saveError = true;
      }
      store.emit('saved');
    },

    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    undo() { store.travel(past, future); },
    redo() { store.travel(future, past); },
    travel(from, to) {
      if (!from.length) return;
      to.push(last);
      last = from.pop();
      lastKey = '';
      store.doc = JSON.parse(last);
      if (store.selected && store.selected !== 'settings' && !store.find(store.selected)) store.selected = null;
      store.persist();
      store.emit('doc', 'history');
    },

    load(doc) {
      store.doc = doc;
      store.selected = null;
      store.commit('load');
      store.emit('select');
    },

    select(id) {
      store.selected = id;
      store.emit('select');
    },

    /** Locate a section or widget by id. */
    find(id) {
      const { sections } = store.doc;
      for (let si = 0; si < sections.length; si++) {
        const section = sections[si];
        if (section.id === id) return { kind: 'section', node: section, list: sections, index: si, section };
        for (const column of section.columns) {
          const wi = column.widgets.findIndex((w) => w.id === id);
          if (wi > -1) return { kind: 'widget', node: column.widgets[wi], list: column.widgets, index: wi, section, column };
        }
      }
      return null;
    },

    /* ---------- Structure operations ---------- */
    addSection(layout, index) {
      const s = EB.section(layout);
      store.doc.sections.splice(index == null ? store.doc.sections.length : index, 0, s);
      store.selected = s.id;
      store.commit('add');
      store.emit('select', 'add-section'); // keep the widget list open
    },
    insertSection(section, index) {
      if (index == null) {
        const f = store.selected && store.selected !== 'settings' && store.find(store.selected);
        index = f ? store.doc.sections.indexOf(f.section) + 1 : store.doc.sections.length;
      }
      store.doc.sections.splice(index, 0, section);
      store.selected = section.id;
      store.commit('add');
      store.emit('select', 'add-section');
    },
    /** target: {column, index} places inside a column; {sectionIndex} wraps in a new 1-column section. */
    placeWidget(widget, target) {
      if (target.column) {
        const col = store.doc.sections.flatMap((s) => s.columns).find((c) => c.id === target.column);
        col.widgets.splice(target.index == null ? col.widgets.length : target.index, 0, widget);
      } else {
        const at = target.sectionIndex == null ? store.doc.sections.length : target.sectionIndex;
        store.doc.sections.splice(at, 0, EB.section('1', {}, [[widget]]));
      }
    },
    addWidget(type, target) {
      if (!target) {
        // Click-to-add: after the selected widget, into the selected section, or at the end
        const f = store.selected && store.find(store.selected);
        if (f && f.kind === 'widget') target = { column: f.column.id, index: f.index + 1 };
        else if (f) target = { column: (f.section.columns.find((c) => !c.widgets.length) || f.section.columns[0]).id };
        else target = {};
      }
      const w = EB.widget(type);
      store.placeWidget(w, target);
      store.selected = w.id;
      store.commit('add');
      store.emit('select');
    },
    moveWidget(id, target) {
      const f = store.find(id);
      if (!f) return;
      if (target.column === f.column.id && target.index != null && target.index > f.index) target.index--;
      f.list.splice(f.index, 1);
      store.placeWidget(f.node, target);
      store.commit('move');
    },
    moveSection(id, index) {
      const f = store.find(id);
      if (!f) return;
      if (index > f.index) index--;
      f.list.splice(f.index, 1);
      f.list.splice(index, 0, f.node);
      store.commit('move');
    },
    nudge(id, dir) {
      const f = store.find(id);
      const to = f.index + dir;
      if (to < 0 || to >= f.list.length) return;
      f.list.splice(f.index, 1);
      f.list.splice(to, 0, f.node);
      store.commit('move');
    },
    duplicate(id) {
      const f = store.find(id);
      const copy = EB.clone(f.node);
      copy.id = EB.uid();
      if (copy.columns) copy.columns.forEach((c) => { c.id = EB.uid(); c.widgets.forEach((w) => (w.id = EB.uid())); });
      f.list.splice(f.index + 1, 0, copy);
      store.selected = copy.id;
      store.commit('duplicate');
      store.emit('select');
    },
    remove(id) {
      const f = store.find(id);
      if (!f) return;
      f.list.splice(f.index, 1);
      if (!store.selected || !store.find(store.selected)) store.selected = null;
      store.commit('remove');
      store.emit('select');
    },
    setLayout(id, layout) {
      const { node } = store.find(id);
      const n = EB.LAYOUTS[layout].cols.length;
      while (node.columns.length < n) node.columns.push({ id: EB.uid(), widgets: [] });
      // Never lose content: move widgets from removed columns into the last remaining one
      node.columns.splice(n).forEach((c) => node.columns[n - 1].widgets.push(...c.widgets));
      node.layout = layout;
      store.commit('inspector');
    },
  });
})();
