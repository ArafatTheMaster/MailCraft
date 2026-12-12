/* MailCraft — inspector: Content / Style / Advanced tabs, plus global theme settings. */
(function () {
  'use strict';
  const EB = window.EB;
  const { store, esc } = EB;
  let panel, tab = 'content', shown = null;

  const FONT_OPTIONS = () => [['', 'Theme default'], ...Object.keys(EB.FONTS).map((f) => [f, EB.GOOGLE_FONTS.includes(f) ? `${f} (Google)` : f])];

  const TYPOGRAPHY = [
    ['h', 'Typography'], ['fontFamily', 'Font', 'font'], ['fontSize', 'Size (px)', 'number'],
    ['fontWeight', 'Weight', 'select', ['300', '400', '500', '600', '700', '800']],
    ['lineHeight', 'Line height', 'number', 0.05], ['letterSpacing', 'Letter spacing', 'number', 0.5], ['color', 'Text colour', 'color'],
  ];
  const BOX = [
    ['h', 'Background & border'], ['bgColor', 'Background', 'color'], ['borderWidth', 'Border width', 'number'],
    ['borderStyle', 'Border style', 'select', ['solid', 'dashed', 'dotted', 'double']], ['borderColor', 'Border colour', 'color'],
    ['radius', 'Border radius', 'number'], ['shadow', 'Box shadow', 'select', [['none', 'None'], ['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']]],
  ];
  const ADVANCED = [
    ['margin', 'Margin (px)', 'spacing'], ['padding', 'Padding (px)', 'spacing'], ['cssClass', 'Custom CSS classes', 'text'],
    ['h', 'Visibility'], ['hideDesktop', 'Hide on desktop', 'checkbox'], ['hideMobile', 'Hide on mobile', 'checkbox'],
  ];
  const SECTION_STYLE = [
    ['bgColor', 'Content background', 'color'], ['fullBg', 'Full-width background', 'color'], ['bgImage', 'Background image', 'image'],
    ...BOX.slice(2),
    ['h', 'Column cards'], ['colBg', 'Column background', 'color'], ['colBorder', 'Column border', 'color'], ['colGap', 'Gap between columns', 'number'], ['colRadius', 'Column radius', 'number'],
  ];
  const SETTINGS = [
    ['title', 'Email title / subject', 'text'], ['preheader', 'Preheader (inbox preview text)', 'textarea'],
    ['width', 'Content width (480–700px)', 'number'], ['bg', 'Page background', 'color'], ['contentBg', 'Content background', 'color'],
    ['font', 'Default font', 'select', Object.keys(EB.FONTS)], ['textColor', 'Text colour', 'color'], ['linkColor', 'Link colour', 'color'],
  ];

  /* ---------- Field rendering ---------- */
  const opts = (list, value) =>
    list.map((o) => {
      const [v, label] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(v)}"${String(value) === v ? ' selected' : ''}>${esc(label)}</option>`;
    }).join('');

  const hex = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v : /^#[0-9a-f]{3}$/i.test(v) ? '#' + [...v.slice(1)].map((c) => c + c).join('') : '#ffffff');

  function field([key, label, type, extra], values) {
    if (key === 'h') return `<h4>${esc(label)}</h4>`;
    if (type === 'note') return `<p class="note">${esc(label)}</p>`;
    const v = values[key];
    const id = 'f-' + key;
    const wrap = (control) => `<div class="field" data-key="${key}" data-type="${type}"><label for="${id}">${esc(label)}</label>${control}</div>`;
    switch (type) {
      case 'text': return wrap(`<input id="${id}" type="text" value="${esc(v)}">`);
      case 'number': return wrap(`<input id="${id}" type="number" min="0" step="${extra || 1}" value="${esc(v)}">`);
      case 'datetime': return wrap(`<input id="${id}" type="datetime-local" value="${esc(v)}">`);
      case 'textarea': return wrap(`<textarea id="${id}" rows="3">${esc(v)}</textarea>`);
      case 'code': return wrap(`<textarea id="${id}" rows="10" class="code" spellcheck="false">${esc(v)}</textarea>`);
      case 'select': return wrap(`<select id="${id}">${opts(extra, v)}</select>`);
      case 'font': return wrap(`<select id="${id}">${opts(FONT_OPTIONS(), v)}</select>`);
      case 'checkbox': return `<div class="field check" data-key="${key}" data-type="${type}"><label><input type="checkbox"${v ? ' checked' : ''}> ${esc(label)}</label></div>`;
      case 'color':
        return wrap(`<div class="row"><input type="color" value="${hex(v)}" aria-label="${esc(label)} picker"><input id="${id}" type="text" value="${esc(v)}" placeholder="inherit"><button type="button" class="mini" data-clear title="Clear">✕</button></div>`);
      case 'align':
        return wrap(`<div class="seg">${['left', 'center', 'right'].map((a) => `<button type="button" data-val="${a}" class="${v === a ? 'on' : ''}">${a[0].toUpperCase() + a.slice(1)}</button>`).join('')}</div>`);
      case 'icon':
        return wrap(`<div class="icons">${EB.ICONS.map((c) => `<button type="button" data-val="${c}" class="${v === c ? 'on' : ''}">${c}&#xFE0E;</button>`).join('')}</div><input id="${id}" type="text" maxlength="3" value="${esc(v)}">`);
      case 'image':
        return wrap(`<input id="${id}" type="text" value="${esc(v.startsWith('data:') ? '' : v)}" placeholder="${v.startsWith('data:') ? 'Uploaded image (Base64)' : 'https://…'}"><label class="btn small file">Upload image<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden></label>`);
      case 'spacing':
        return wrap(`<div class="spacing">${['t', 'r', 'b', 'l'].map((s) => `<span><input type="number" min="0" data-side="${s}" value="${+v[s]}" aria-label="${esc(label)} ${s}"><small>${{ t: 'Top', r: 'Right', b: 'Bottom', l: 'Left' }[s]}</small></span>`).join('')}<button type="button" class="mini link${v.linked ? ' on' : ''}" title="Link values">🔗</button></div>`);
      case 'richtext':
        return wrap(
          `<div class="rt-bar">${[['bold', '<b>B</b>'], ['italic', '<i>I</i>'], ['underline', '<u>U</u>'], ['strikeThrough', '<s>S</s>'], ['insertUnorderedList', '• List'], ['insertOrderedList', '1. List'], ['createLink', 'Link'], ['unlink', 'Unlink'], ['removeFormat', 'Clear']]
            .map(([c, l]) => `<button type="button" data-cmd="${c}" title="${c}">${l}</button>`).join('')}<input type="color" data-cmd="foreColor" title="Text colour"></div>` +
          `<div class="rt" contenteditable="true" id="${id}">${EB.sanitize(v)}</div>`
        );
      default: return '';
    }
  }

  /* ---------- Value binding ---------- */
  function currentTarget() {
    if (store.selected === 'settings') return { values: store.doc.settings, kind: 'settings' };
    const f = store.selected && store.find(store.selected);
    if (!f) return null;
    return { values: f.kind === 'widget' ? f.node.props : f.node.style, kind: f.kind, node: f.node };
  }

  function set(key, value) {
    const t = currentTarget();
    if (!t) return;
    if (key === 'width') {
      if (+value < 480 || +value > 700) return;
    }
    t.values[key] = value;
    store.commit('inspector', store.selected + ':' + key);
  }

  function readImage(file, done) {
    if (file.size > 1.5e6) return EB.toast('Image is over 1.5 MB. Host it online and paste the URL.');
    const r = new FileReader();
    r.onload = () => done(r.result);
    r.readAsDataURL(file);
  }

  function bind() {
    panel.querySelectorAll('.field').forEach((el) => {
      const { key, type } = el.dataset;
      if (type === 'spacing') {
        const inputs = [...el.querySelectorAll('input')];
        const link = el.querySelector('.link');
        inputs.forEach((inp) => inp.addEventListener('input', () => {
          const v = { ...currentTarget().values[key] };
          const n = Math.max(0, +inp.value || 0);
          if (v.linked) { v.t = v.r = v.b = v.l = n; inputs.forEach((i) => i !== inp && (i.value = n)); }
          else v[inp.dataset.side] = n;
          set(key, v);
        }));
        link.addEventListener('click', () => {
          const v = { ...currentTarget().values[key] };
          v.linked = !v.linked;
          if (v.linked) { v.r = v.b = v.l = v.t; inputs.forEach((i) => (i.value = v.t)); }
          link.classList.toggle('on', v.linked);
          set(key, v);
        });
      } else if (type === 'color') {
        const [picker, text] = el.querySelectorAll('input');
        picker.addEventListener('input', () => { text.value = picker.value; set(key, picker.value); });
        text.addEventListener('change', () => { picker.value = hex(text.value); set(key, text.value.trim()); });
        el.querySelector('[data-clear]').addEventListener('click', () => { text.value = ''; set(key, ''); });
      } else if (type === 'checkbox') {
        el.querySelector('input').addEventListener('change', (e) => set(key, e.target.checked));
      } else if (type === 'align' || type === 'icon') {
        el.querySelectorAll('button[data-val]').forEach((b) => b.addEventListener('click', () => {
          el.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
          const input = el.querySelector('input');
          if (input) input.value = b.dataset.val;
          set(key, b.dataset.val);
        }));
        const input = el.querySelector('input');
        if (input) input.addEventListener('input', () => set(key, input.value));
      } else if (type === 'image') {
        const url = el.querySelector('input[type=text]');
        url.addEventListener('input', () => set(key, url.value.trim()));
        el.querySelector('input[type=file]').addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (file) readImage(file, (data) => {
            url.value = '';
            url.placeholder = 'Uploaded image (Base64)';
            set(key, data);
            EB.toast('Uploaded. Note: Gmail blocks Base64 images, so host it before sending.');
          });
        });
      } else if (type === 'richtext') {
        const area = el.querySelector('.rt');
        const save = () => set(key, area.innerHTML);
        area.addEventListener('input', save);
        area.addEventListener('paste', (e) => {
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        });
        el.querySelectorAll('button[data-cmd]').forEach((b) => {
          b.addEventListener('mousedown', (e) => e.preventDefault()); // keep the selection
          b.addEventListener('click', () => {
            let arg = null;
            if (b.dataset.cmd === 'createLink') {
              const sel = window.getSelection();
              const range = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
              if (!range || range.collapsed || !area.contains(range.commonAncestorContainer)) return EB.toast('Select some text first.');
              arg = prompt('Link URL', 'https://');
              if (!arg) return;
              area.focus();
              sel.removeAllRanges();
              sel.addRange(range);
              arg = EB.url(arg);
            }
            document.execCommand(b.dataset.cmd, false, arg);
            save();
          });
        });
        el.querySelector('input[data-cmd]').addEventListener('input', (e) => { document.execCommand('foreColor', false, e.target.value); save(); });
      } else {
        const input = el.querySelector('input,textarea,select');
        input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => {
          if (type === 'number') {
            if (input.value !== '') set(key, +input.value);
          } else set(key, input.value);
        });
      }
    });
  }

  /* ---------- Panel ---------- */
  function render() {
    const t = currentTarget();
    if (shown !== store.selected) { tab = 'content'; shown = store.selected; }
    if (!t) {
      panel.innerHTML = '<div class="empty-note">Select a section or widget on the canvas to edit it.</div>';
      return;
    }
    if (t.kind === 'settings') {
      panel.innerHTML = `<div class="insp-head"><b>Global Theme Settings</b></div><div class="insp-body">${SETTINGS.map((f) => field(f, t.values)).join('')}</div>`;
      return bind();
    }
    const def = t.kind === 'widget' ? EB.WIDGETS[t.node.type] : null;
    let body = '';
    if (tab === 'content') {
      if (def) body = def.content.map((f) => field(f, t.values)).join('');
      else {
        body = `<h4>Column layout</h4><div class="layouts">${Object.entries(EB.LAYOUTS).map(([k, l]) =>
          `<button type="button" data-layout="${k}" class="${t.node.layout === k ? 'on' : ''}" title="${l.label}">${l.cols.map((c) => `<i style="flex:${c}"></i>`).join('')}<small>${l.label}</small></button>`).join('')}</div><button type="button" class="btn small" data-save-block>★ Save to My Blocks</button>`;
      }
    } else if (tab === 'style') {
      const fields = def ? [...def.style, ...(def.noType ? [] : TYPOGRAPHY), ...BOX] : SECTION_STYLE;
      body = fields.map((f) => field(f, t.values)).join('');
    } else {
      body = ADVANCED.map((f) => field(f, t.values)).join('');
    }
    panel.innerHTML =
      `<div class="insp-head"><b>${def ? def.label : 'Section'}</b><span><button type="button" class="mini" data-act="dup" title="Duplicate">⧉</button><button type="button" class="mini" data-act="del" title="Delete">✕</button></span></div>` +
      `<div class="tabs">${['content', 'style', 'advanced'].map((x) => `<button type="button" data-tab="${x}" class="${tab === x ? 'on' : ''}">${x[0].toUpperCase() + x.slice(1)}</button>`).join('')}</div>` +
      `<div class="insp-body">${body}</div>`;

    panel.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));
    panel.querySelectorAll('[data-layout]').forEach((b) => b.addEventListener('click', () => { store.setLayout(store.selected, b.dataset.layout); render(); }));
    const save = panel.querySelector('[data-save-block]');
    if (save) save.addEventListener('click', () => {
      const name = prompt('Name this block', 'My block');
      if (!name) return;
      const ok = EB.blocks.save(name.trim(), t.node);
      EB.toast(ok ? 'Saved. Find it under the Blocks tab.' : 'Could not save: browser storage is full or blocked.');
      store.emit('blocks');
    });
    panel.querySelector('[data-act=dup]').addEventListener('click', () => store.duplicate(store.selected));
    panel.querySelector('[data-act=del]').addEventListener('click', () => store.remove(store.selected));
    bind();
  }

  EB.inspector = {
    init(el) { panel = el; render(); },
    render,
  };
})();
