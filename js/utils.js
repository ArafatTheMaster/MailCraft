/* MailCraft — shared helpers. Plain scripts (no modules) so the app also runs from file://. */
(function () {
  'use strict';
  const EB = (window.EB = window.EB || {});

  EB.uid = () => 'e' + Math.random().toString(36).slice(2, 9);
  EB.clone = (o) => JSON.parse(JSON.stringify(o));

  /** Escape a value for use in HTML text or a double-quoted attribute. */
  EB.esc = (v) =>
    String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** Spacing object used for margin / padding. */
  EB.sp = (t = 0, r = t, b = t, l = r) => ({ t, r, b, l, linked: t === r && r === b && b === l });
  EB.spCss = (s) => `${+s.t || 0}px ${+s.r || 0}px ${+s.b || 0}px ${+s.l || 0}px`;

  /** Allow only harmless colour syntaxes. */
  EB.color = (v) => {
    const s = String(v || '').trim();
    return /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/i.test(s) ? s : '';
  };

  /** Block script-capable URL schemes; keep merge tags and relative links. */
  EB.url = (v) => {
    const s = String(v || '').trim();
    const probe = s.replace(/[\u0000- ]/g, '').toLowerCase();
    if (/^(javascript|vbscript|file):/.test(probe)) return '#';
    if (probe.startsWith('data:') && !probe.startsWith('data:image/')) return '#';
    return s;
  };
  EB.attrUrl = (v) => EB.esc(EB.url(v));

  /** Strip active content from user-authored HTML (rich text, custom code, imports). */
  EB.sanitize = (html) => {
    const tpl = document.createElement('template');
    tpl.innerHTML = String(html || '');
    tpl.content.querySelectorAll('script,iframe,object,embed,base,meta,link,form,frame,frameset,svg,math').forEach((n) => n.remove());
    tpl.content.querySelectorAll('*').forEach((node) => {
      [...node.attributes].forEach((a) => {
        const name = a.name.toLowerCase();
        if (name.startsWith('on') || name === 'srcdoc') node.removeAttribute(a.name);
        else if (['href', 'src', 'action', 'background', 'formaction', 'xlink:href'].includes(name) && EB.url(a.value) !== a.value.trim())
          node.setAttribute(a.name, '#');
      });
    });
    return tpl.innerHTML;
  };

  EB.download = (name, content, mime) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime + ';charset=utf-8' }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  EB.saveBlob = (name, blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  EB.copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      // Fallback for file:// and older browsers
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { /* ignore */ }
      ta.remove();
      return ok;
    }
  };

  EB.toast = (msg) => {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(EB.toast.timer);
    EB.toast.timer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  EB.slug = (s) => String(s || 'email').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'email';
})();
