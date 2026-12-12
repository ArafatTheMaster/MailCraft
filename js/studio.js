/* MailCraft Studio — tools for client work and selling:
 * platform merge tags, brand kits, client projects, find & replace, sale packages.
 */
(function () {
  'use strict';
  const EB = window.EB;
  const { store, compile } = EB;

  /* ---------- Storage ---------- */
  const load = (key) => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const BRANDS = 'mailcraft:brands:v1', PROJECTS = 'mailcraft:projects:v1';

  /* ---------- Platform merge tags ---------- */
  const PLATFORMS = {
    generic: { label: 'Generic (keep {{tags}})', map: {} },
    mailchimp: { label: 'Mailchimp', map: { first_name: '*|FNAME|*', email: '*|EMAIL|*', unsubscribe_url: '*|UNSUB|*', preferences_url: '*|UPDATE_PROFILE|*' } },
    klaviyo: { label: 'Klaviyo', map: { first_name: '{{ first_name }}', email: '{{ email }}', unsubscribe_url: '{% unsubscribe %}' } },
    brevo: { label: 'Brevo', map: { first_name: '{{ contact.FIRSTNAME }}', email: '{{ contact.EMAIL }}', unsubscribe_url: '{{ unsubscribe }}', preferences_url: '{{ update_profile }}' } },
    hubspot: { label: 'HubSpot', map: { first_name: '{{ contact.firstname }}', email: '{{ contact.email }}', unsubscribe_url: '{{ unsubscribe_link }}' } },
    sendgrid: { label: 'SendGrid Marketing', map: { first_name: '{{first_name}}', email: '{{email}}', unsubscribe_url: '{{{unsubscribe}}}' } },
  };
  const convert = (text, platform) => {
    const { map } = PLATFORMS[platform] || PLATFORMS.generic;
    // Klaviyo documents {% unsubscribe %} as a stand-alone tag (not inside href), so it replaces the whole link.
    if (platform === 'klaviyo') text = text.replace(/<a\b[^>]*href="\{\{unsubscribe_url\}\}"[^>]*>[\s\S]*?<\/a>/g, '{% unsubscribe %}');
    return text.replace(/(?<!\{)\{\{(\w+)\}\}(?!\})/g, (m, k) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : m));
  };
  /** Tags the converter does not know for this platform — the user must set these up. */
  const unmapped = (doc, platform) => {
    const { map } = PLATFORMS[platform] || PLATFORMS.generic;
    if (platform === 'generic') return [];
    return [...new Set([...JSON.stringify(doc).matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))].filter((k) => !map[k]);
  };

  /* ---------- Walk every editable string ---------- */
  function eachProps(doc, fn) {
    doc.sections.forEach((s) => {
      fn(s.style, null);
      s.columns.forEach((c) => c.widgets.forEach((w) => fn(w.props, w.type)));
    });
  }
  const SKIP = new Set(['align', 'fontFamily', 'fontWeight', 'borderStyle', 'shadow', 'cssClass', 'tag', 'tone', 'imgSide', 'layout', 'lineStyle']);

  function replaceText(doc, find, repl) {
    let count = 0;
    if (!find) return 0;
    const run = (obj) => Object.keys(obj).forEach((k) => {
      if (typeof obj[k] !== 'string' || SKIP.has(k) || obj[k].startsWith('data:')) return;
      const parts = obj[k].split(find);
      if (parts.length > 1) { count += parts.length - 1; obj[k] = parts.join(repl); }
    });
    run(doc.settings);
    eachProps(doc, run);
    return count;
  }

  /** Point every "#" link at one URL. */
  function fillLinks(doc, url) {
    let n = 0;
    eachProps(doc, (p) => Object.keys(p).forEach((k) => {
      const v = p[k];
      if (typeof v !== 'string') return;
      if (/^(url|url2|unsubUrl)$/.test(k) && v === '#') { p[k] = url; n++; }
      else if (k === 'items' || k === 'links') p[k] = v.replace(/\|#(?=\n|$)/g, () => { n++; return '|' + url; });
      else if (k === 'html' || k === 'code') p[k] = v.replace(/href="#"/g, () => { n++; return `href="${EB.esc(url)}"`; });
    }));
    return n;
  }

  /* ---------- Recolouring ---------- */
  const rgb = (hex) => {
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) : null;
  };
  const hsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  };
  const toHex = ([h, s, l]) => {
    const f = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
    };
    return '#' + f(0) + f(8) + f(4);
  };
  const lum = (hex) => {
    const c = (rgb(hex) || [255, 255, 255]).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const readable = (bg) => (ratio(bg, '#ffffff') >= ratio(bg, '#111827') ? '#ffffff' : '#111827');

  const COLOR_KEY = /(color|bg|fill|accent|track)/i;
  const vivid = (v) => { const c = rgb(v); if (!c || !String(v).startsWith('#')) return null; const x = hsl(c); return x[1] > 0.35 && x[2] > 0.12 && x[2] < 0.92 ? x : null; };
  const near = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) <= 28;

  /** Move the template's main hue onto the brand colour, keeping lighter / darker shades. */
  function recolor(doc, primary) {
    const target = rgb(primary) && hsl(rgb(primary));
    if (!target) return;
    const seen = [];
    const collect = (o) => Object.keys(o).forEach((k) => { if (COLOR_KEY.test(k) && k !== 'starColor') { const x = vivid(o[k]); if (x) seen.push(x); } });
    collect(doc.settings);
    eachProps(doc, collect);
    if (!seen.length) return;
    // dominant hue = the one with most neighbours
    const main = seen.map((x) => [x, seen.filter((y) => near(x[0], y[0])).length]).sort((a, b) => b[1] - a[1])[0][0];
    const shades = seen.filter((x) => near(x[0], main[0])).map((x) => x[2]).sort((a, b) => a - b);
    const mid = shades[Math.floor(shades.length / 2)];
    const map = (v) => {
      const c = String(v).startsWith('#') && rgb(v);
      if (!c) return v;
      const x = hsl(c);
      if (x[1] <= 0.35 || !near(x[0], main[0])) return v;
      if (Math.abs(x[2] - mid) < 0.09) return primary.toLowerCase();
      return toHex([target[0], target[1], Math.max(0.08, Math.min(0.97, x[2] + (target[2] - mid) * (x[2] > 0.8 ? 0 : 0.6)))]);
    };
    const apply = (o, type) => {
      const before = { btnBg: o.btnBg, bgFill: o.bgFill };
      Object.keys(o).forEach((k) => { if (COLOR_KEY.test(k) && k !== 'starColor') o[k] = map(o[k]); });
      // keep text readable on recoloured fills
      if (o.btnBg && o.btnBg !== before.btnBg) {
        o.btnColor = readable(o.btnBg);
        o.hoverBg = o.btnBg;
        o.hoverColor = o.btnColor;
      }
      if (type === 'hero' && !o.bgImage && o.bgFill !== before.bgFill) {
        o.color = readable(o.bgFill);
        if (ratio(o.bgFill, o.accent) < 3) o.accent = o.color;
      }
    };
    apply(doc.settings);
    eachProps(doc, apply);
  }

  function applyBrand(doc, b) {
    if (b.primary) {
      recolor(doc, b.primary);
      let ink = b.primary;
      for (let i = 0; i < 12 && ratio(ink, '#ffffff') < 3; i++) { const x = hsl(rgb(ink)); ink = toHex([x[0], x[1], x[2] * 0.85]); }
      doc.settings.linkColor = ink;
      if (ink !== b.primary && lum(doc.settings.contentBg) > 0.6)
        eachProps(doc, (p, type) => { if (['header', 'stats', 'coupon', 'media', 'pricing'].includes(type) && String(p.accent).toLowerCase() === b.primary.toLowerCase()) p.accent = ink; });
    }
    if (b.font) {
      doc.settings.font = b.font;
      eachProps(doc, (p) => { if ('fontFamily' in p) p.fontFamily = ''; });
    }
    if (b.name) {
      // rename the template's sample brand everywhere it is mentioned
      const old = new Set();
      eachProps(doc, (p, type) => { if (type === 'footer' && p.company) old.add(p.company); });
      old.forEach((o) => o !== b.name && o.length > 2 && !b.name.includes(o) && replaceText(doc, o, b.name));
    }
    eachProps(doc, (p, type) => {
      if (type === 'header') {
        if (b.name) p.brand = b.name;
        if (b.logo) p.logo = b.logo;
        if (b.website) p.url = b.website;
      }
      if (type === 'footer') {
        if (b.name) p.company = b.name;
        if (b.address) p.address = b.address;
        if (b.unsubscribe) p.unsubUrl = b.unsubscribe;
      }
    });
    if (b.website) fillLinks(doc, b.website);
  }

  /* ---------- Sale / delivery package ---------- */
  function placeholderPng(url) {
    const m = url.match(/placehold\.co\/(\d+)x(\d+)(?:\/([0-9a-f]{6}))?(?:\/([0-9a-f]{6}))?/i);
    const w = m ? Math.min(2000, +m[1]) : 600, h = m ? Math.min(2000, +m[2]) : 300;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = '#' + ((m && m[3]) || 'e2e8f0');
    g.fillRect(0, 0, w, h);
    let label = '';
    try { label = decodeURIComponent((url.split('text=')[1] || '').split('&')[0]).trim(); } catch (e) { /* keep blank */ }
    if (label) {
      g.fillStyle = '#' + ((m && m[4]) || '475569');
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      let size = Math.max(12, Math.min(w / 8, h / 4));
      g.font = `bold ${size}px Arial, sans-serif`;
      const wide = g.measureText(label).width;
      if (wide > w * 0.85) g.font = `bold ${(size * w * 0.85) / wide}px Arial, sans-serif`;
      g.fillText(label, w / 2, h / 2);
    }
    const bin = atob(c.toDataURL('image/png').split(',')[1]);
    return Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  }

  const fromDataUri = (u) => Uint8Array.from(atob(u.split(',')[1]), (c) => c.charCodeAt(0));

  /** Compile one email. Placeholder URLs and uploaded (Base64) images become real files. */
  function build(doc, platform, flat) {
    const imgs = new Map();
    const dir = flat ? '' : 'images/';
    const reg = (src, ext) => {
      if (!imgs.has(src)) imgs.set(src, `${dir}image-${String(imgs.size + 1).padStart(2, '0')}.${ext}`);
      return imgs.get(src);
    };
    const local = (text) => text
      .replace(/https:\/\/placehold\.co\/[^"'\s<>)\\]+/g, (u) => reg(u, 'png'))
      .replace(/data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+/g, (u, t) => reg(u, t === 'jpeg' ? 'jpg' : t));
    const html = convert(local(compile.toHtml(doc)), platform);
    const mjml = convert(local(compile.toMjml(doc)), platform);
    const images = [...imgs].map(([src, path]) => ({ path, data: src.startsWith('data:') ? fromDataUri(src) : placeholderPng(src) }));
    return { html, mjml, text: convert(compile.toText(doc), platform), images };
  }

  /** All files for one email, inside `folder`. */
  function emailFiles(doc, folder, platform) {
    const r = build(doc, platform, false);
    const at = (n) => `${folder}/${n}`;
    return [
      { name: at('email.html'), data: compile.prettify(r.html) },
      { name: at('email.min.html'), data: compile.minify(r.html) },
      { name: at('email.mjml'), data: r.mjml },
      { name: at('email.txt'), data: r.text },
      { name: at('project.json'), data: JSON.stringify(doc, null, 2) },
      ...r.images.map((i) => ({ name: at(i.path), data: i.data })),
    ];
  }

  /** Upload-ready package for one platform. Mailchimp: one ZIP, HTML and images side by side. Klaviyo: HTML + images ZIP. */
  async function platformPackage(doc, kind) {
    const slug = EB.slug(doc.settings.title);
    const r = build(doc, kind, kind === 'mailchimp');
    const html = compile.minify(r.html);
    if (kind === 'mailchimp') {
      const blob = EB.zip([{ name: 'template.html', data: html }, ...r.images.map((i) => ({ name: i.path, data: i.data }))]);
      return {
        blob, name: `${slug}-mailchimp.zip`,
        note: blob.size > 1e6 ? 'ZIP is about 1 MB or more, which Mailchimp may reject. Host large images online instead.' : 'Ready. In Mailchimp: Content, Email templates, Create Template, Code your own, Import ZIP.',
      };
    }
    const files = [
      { name: 'template.html', data: html },
      { name: 'HOW-TO.txt', data: 'KLAVIYO IMPORT\n\n1. Unzip this package.\n2. Klaviyo: Content > Templates > Email: saved > Create > Import email template.\n3. Upload template.html.\n' + (r.images.length ? '4. Under "Upload additional files used in the template", upload images.zip.\n' : '') + '\nMarketing templates need the unsubscribe tag (already included).\nTick the non-marketing option only for order, receipt or OTP mail.\nTags this tool does not map (for example preferences_url) must be replaced by you.\n' },
    ];
    if (r.images.length) files.push({ name: 'images.zip', data: new Uint8Array(await EB.zip(r.images.map((i) => ({ name: i.path, data: i.data }))).arrayBuffer()) });
    return { blob: EB.zip(files), name: `${slug}-klaviyo.zip`, note: 'Ready. Unzip it, then follow HOW-TO.txt inside.' };
  }

  const readme = (platform) => `HOW TO USE

Files in each template folder
  email.html       readable HTML
  email.min.html   smaller HTML for sending
  email.mjml       MJML source
  email.txt        plain-text version
  project.json     open in the MailCraft builder to edit
  images/          placeholder pictures - replace with your own

Steps
  1. Replace the pictures, brand name, text, prices, dates and "#" links.
  2. Upload your images online and use full https:// addresses in the HTML
     (relative "images/..." paths do not work in a sent email unless your
     email platform uploads them for you).
  3. Paste email.min.html into your email platform's custom HTML editor.
     Merge tags are set for: ${PLATFORMS[platform].label}.
  4. Send yourself a test before sending to anyone else.

Countdown numbers are fixed at the time of export.
`;

  const license = (seller, extended) => `LICENSE - ${extended ? 'EXTENDED' : 'REGULAR'}
Seller: ${seller || '[YOUR NAME OR BUSINESS]'}

The buyer MAY:
  - edit the templates and use them for ${extended ? 'any number of own or client projects' : 'one business or one client project'}
  - send emails made from them to their own contacts

The buyer MAY NOT:
  - resell, share or give away the template files, edited or not
  - publish them in another template library or product

Images in the package are placeholders. Fonts have their own licences.
The templates are provided as is, without a warranty of identical display in every email client.
`;

  function salePackage(items, { platform = 'generic', seller = '', extended = false } = {}) {
    const files = [
      { name: 'README.txt', data: readme(platform) },
      { name: 'LICENSE.txt', data: license(seller, extended) },
    ];
    items.forEach((it) => files.push(...emailFiles(it.doc, it.folder, platform)));
    return files;
  }

  EB.studio = {
    PLATFORMS, convert, unmapped, platformPackage, replaceText, fillLinks, recolor, applyBrand, salePackage,
    brands: { list: () => load(BRANDS), save: (list) => save(BRANDS, list) },
    projects: {
      list: () => load(PROJECTS),
      save: (list) => save(PROJECTS, list),
      add(name, client) {
        return save(PROJECTS, [{ id: EB.uid(), name, client, updated: new Date().toISOString(), doc: EB.clone(store.doc) }, ...load(PROJECTS)]);
      },
    },
  };
})();
