/* MailCraft — widget registry.
 * Each widget declares: defaults(), content[] (inspector fields), style[] (extra style fields),
 * html(p, ctx), mjml(p, ctx), text(p). All HTML is table-based with inline CSS.
 */
(function () {
  'use strict';
  const EB = window.EB;
  const { esc, sp, color, attrUrl } = EB;

  /* ---------- Fonts ---------- */
  EB.FONTS = {
    Arial: 'Arial, Helvetica, sans-serif',
    Helvetica: 'Helvetica, Arial, sans-serif',
    Verdana: 'Verdana, Geneva, sans-serif',
    Tahoma: 'Tahoma, Geneva, sans-serif',
    'Trebuchet MS': "'Trebuchet MS', Helvetica, sans-serif",
    Georgia: "Georgia, 'Times New Roman', serif",
    'Times New Roman': "'Times New Roman', Times, serif",
    'Courier New': "'Courier New', Courier, monospace",
    Inter: "'Inter', Helvetica, Arial, sans-serif",
    Roboto: "'Roboto', Helvetica, Arial, sans-serif",
    'Open Sans': "'Open Sans', Helvetica, Arial, sans-serif",
    Lato: "'Lato', Helvetica, Arial, sans-serif",
    Montserrat: "'Montserrat', Helvetica, Arial, sans-serif",
    Poppins: "'Poppins', Helvetica, Arial, sans-serif",
    'Playfair Display': "'Playfair Display', Georgia, serif",
    'Hind Siliguri': "'Hind Siliguri', 'Noto Sans Bengali', Vrinda, Arial, sans-serif",
    'Noto Sans Bengali': "'Noto Sans Bengali', Vrinda, Arial, sans-serif",
  };
  EB.GOOGLE_FONTS = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Playfair Display', 'Hind Siliguri', 'Noto Sans Bengali'];
  EB.SHADOWS = { none: '', sm: '0 1px 3px rgba(0,0,0,.12)', md: '0 4px 12px rgba(0,0,0,.14)', lg: '0 12px 28px rgba(0,0,0,.18)' };
  const ph = (w, h, label) => `https://placehold.co/${w}x${h}/e2e8f0/64748b/png?text=${encodeURIComponent(label)}`;

  /* ---------- Shared markup helpers ---------- */
  const table = (inner, attrs = '', style = '') =>
    `<table role="presentation" border="0" cellpadding="0" cellspacing="0" ${attrs} style="border-collapse:separate;mso-table-lspace:0pt;mso-table-rspace:0pt;${style}">\n${inner}\n</table>`;
  EB.table = table;

  const family = (p, ctx) => EB.FONTS[p.fontFamily] || EB.FONTS[ctx.settings.font] || EB.FONTS.Arial;

  /** Inline typography CSS. `o` overrides widget props. */
  function font(p, ctx, o = {}) {
    const size = +(o.size || p.fontSize) || 16;
    const lh = +(o.lineHeight || p.lineHeight) || 1.5;
    const ls = o.letterSpacing != null ? o.letterSpacing : p.letterSpacing;
    return (
      `margin:0;font-family:${family(p, ctx)};font-size:${size}px;font-weight:${esc(o.weight || p.fontWeight)};` +
      `line-height:${Math.round(size * lh)}px;mso-line-height-rule:exactly;letter-spacing:${+ls || 0}px;` +
      `color:${color(o.color || p.color) || color(ctx.settings.textColor)};`
    );
  }

  const img = (src, alt, width, style = '') =>
    `<img src="${attrUrl(src)}" alt="${esc(alt)}" width="${Math.max(1, Math.round(width))}" border="0" style="display:inline-block;width:100%;max-width:${Math.round(width)}px;height:auto;border:0;outline:none;text-decoration:none;vertical-align:middle;${style}">`;

  const mixWhite = (hex, t) => {
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return '#f1f5f9';
    return '#' + [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, '0')).join('');
  };
  const isBn = (t) => /[ঀ-৿]/.test(t);

  /** Resolve a button's look from its props: solid, outline (border only), soft tint, or text link. */
  function btnLook(p) {
    const v = ['outline', 'soft', 'link'].includes(p.btnVariant) ? p.btnVariant : 'solid';
    const size = +p.btnSize || 16;
    const height = Math.round(size * 1.25) + (+p.btnPadV || 0) * 2;
    const main = color(p.btnBg) || '#4f46e5';
    const edge = color(p.btnBorderColor);
    const bcol = edge || main;
    const bw = v === 'outline' ? Math.max(1, +p.btnBorderW || 2) : v === 'solid' && edge ? +p.btnBorderW || 0 : 0;
    const bg = v === 'solid' ? main : v === 'soft' ? mixWhite(main, 0.85) : '';
    const fg = v === 'solid' ? color(p.btnColor) || '#ffffff' : v === 'outline' ? bcol : main;
    const shape = p.btnShape;
    const rad = shape === 'pill' ? Math.ceil(height / 2) : shape === 'square' ? 0 : shape === 'rounded' ? 8 : +p.btnRadius || 0;
    const label = (p.btnCase ? String(p.btnText).toUpperCase() : String(p.btnText)) + (p.btnIcon ? ' ' + p.btnIcon : '');
    const spacing = isBn(label) ? 0 : +p.btnSpacing || 0;
    return { v, size, height, bg, fg, bw, bcol, rad, label, spacing, weight: esc(p.btnWeight || '700') };
  }

  /** Bulletproof button: VML for Outlook, padded table cell for everyone else. */
  function button(p, ctx, align) {
    const L = btnLook(p);
    const pv = +p.btnPadV, ph_ = +p.btnPadH;
    const width = +p.btnWidth || Math.min(ctx.width, Math.round(L.label.length * L.size * 0.62) + ph_ * 2);
    const arc = Math.min(50, Math.round((L.rad / L.height) * 100));
    const fam = family(p, ctx);
    const full = p.btnFull;
    const plain = ctx.plainButtons || L.v === 'link';
    const vml = `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${attrUrl(p.url)}" style="height:${L.height}px;v-text-anchor:middle;width:${full ? ctx.width : width}px;" arcsize="${arc}%" ${L.bw ? `stroke="t" strokecolor="${L.bcol}" strokeweight="${L.bw}px"` : 'stroke="f"'} ${L.bg ? `fillcolor="${L.bg}"` : 'fill="f"'}><w:anchorlock/><center style="color:${L.fg};font-family:Arial,sans-serif;font-size:${L.size}px;font-weight:bold;">${esc(L.label)}</center></v:roundrect><![endif]-->\n`;
    const cellStyle = `border-radius:${L.rad}px;${L.bg ? `background-color:${L.bg};` : ''}${L.bw ? `border:${L.bw}px solid ${L.bcol};` : ''}${full ? '' : +p.btnWidth ? `width:${+p.btnWidth}px;` : ''}`;
    return (
      (plain ? '' : vml) +
      (plain ? '' : `<!--[if !mso]><!-->\n`) +
      table(
        `<tr><td align="center" ${L.bg ? `bgcolor="${L.bg}"` : ''} class="eb-btn-cell" style="${cellStyle}">` +
          `<a class="eb-btn" href="${attrUrl(p.url)}" target="_blank" style="display:block;padding:${pv}px ${ph_}px;font-family:${fam};font-size:${L.size}px;line-height:${Math.round(L.size * 1.25)}px;font-weight:${L.weight};color:${L.fg};text-decoration:${L.v === 'link' ? 'underline' : 'none'};text-align:center;border-radius:${L.rad}px;${L.spacing ? `letter-spacing:${L.spacing}px;` : ''}">${esc(L.label)}</a></td></tr>`,
        `align="${align}"${full ? ' width="100%"' : ''}`,
        align === 'center' ? 'margin:0 auto;' : ''
      ) +
      (plain ? '' : `\n<!--<![endif]-->`)
    );
  }

  const btnDefaults = (o = {}) => ({
    btnText: 'Shop now', url: '#', btnBg: '#4f46e5', btnColor: '#ffffff', hoverBg: '#4338ca', hoverColor: '#ffffff',
    btnVariant: 'solid', btnShape: 'custom', btnBorderColor: '', btnBorderW: 2, btnIcon: '', btnWeight: '700', btnCase: false, btnSpacing: 0,
    btnRadius: 6, btnPadV: 12, btnPadH: 26, btnSize: 16, btnWidth: 0, btnFull: false, ...o,
  });
  const btnContent = [['btnText', 'Button label', 'text'], ['btnIcon', 'Icon after label (e.g. →)', 'text'], ['url', 'Link URL', 'text']];
  const btnStyle = [
    ['h', 'Button design'],
    ['btnVariant', 'Style', 'select', [['solid', 'Solid'], ['outline', 'Outline (border only)'], ['soft', 'Soft tint'], ['link', 'Text link']]],
    ['btnShape', 'Shape', 'select', [['custom', 'Custom radius'], ['square', 'Square'], ['rounded', 'Rounded'], ['pill', 'Pill']]],
    ['btnBg', 'Main colour', 'color'], ['btnColor', 'Text colour (solid style)', 'color'],
    ['btnBorderColor', 'Border colour (blank = main colour)', 'color'], ['btnBorderW', 'Border width', 'number'],
    ['hoverBg', 'Hover background', 'color'], ['hoverColor', 'Hover text', 'color'],
    ['btnSize', 'Font size', 'number'], ['btnWeight', 'Font weight', 'select', ['400', '500', '600', '700', '800']],
    ['btnCase', 'Uppercase', 'checkbox'], ['btnSpacing', 'Letter spacing', 'number'], ['btnRadius', 'Corner radius', 'number'],
    ['btnPadV', 'Padding vertical', 'number'], ['btnPadH', 'Padding horizontal', 'number'],
    ['btnWidth', 'Fixed width (0 = auto)', 'number'], ['btnFull', 'Full width', 'checkbox'],
  ];

  const lines = (s) => String(s || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const pairs = (s) => lines(s).map((l) => { const i = l.indexOf('|'); return i < 0 ? [l, '#'] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });

  /** Rich text → plain text, keeping link targets. */
  EB.htmlToText = (html) => {
    const tpl = document.createElement('template');
    tpl.innerHTML = EB.sanitize(html);
    tpl.content.querySelectorAll('style').forEach((n) => n.remove());
    tpl.content.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (h && h !== '#') a.append(` (${h})`);
    });
    tpl.content.querySelectorAll('br').forEach((b) => b.replaceWith('\n'));
    tpl.content.querySelectorAll('li').forEach((li) => li.prepend('- '));
    tpl.content.querySelectorAll('p,div,li,h1,h2,h3,h4,tr').forEach((n) => n.append('\n'));
    return tpl.content.textContent.replace(/\n{3,}/g, '\n\n').trim();
  };
  const link = (label, url) => (url && url !== '#' ? `${label}: ${url}` : label);

  /* ---------- MJML helpers ---------- */
  /** Common MJML attributes (margin + padding are merged: MJML has no margin). */
  function mjAttrs(p, extra = {}) {
    const a = {
      padding: EB.spCss({ t: +p.padding.t + +p.margin.t, r: +p.padding.r + +p.margin.r, b: +p.padding.b + +p.margin.b, l: +p.padding.l + +p.margin.l }),
      'container-background-color': color(p.bgColor),
      'css-class': [p.cssClass, p.hideMobile ? 'eb-hide-mobile' : '', p.hideDesktop ? 'eb-only-mobile' : ''].filter(Boolean).join(' '),
      ...extra,
    };
    return Object.entries(a).filter(([, v]) => v !== '' && v != null).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
  }
  const mjText = (p, ctx, content, extra = {}) =>
    `<mj-text${mjAttrs(p, {
      align: p.align, 'font-family': family(p, ctx), 'font-size': p.fontSize + 'px', 'font-weight': p.fontWeight,
      'line-height': String(p.lineHeight), 'letter-spacing': p.letterSpacing + 'px', color: color(p.color) || color(ctx.settings.textColor), ...extra,
    })}>${content}</mj-text>`;
  const mjButton = (p) => {
    const L = btnLook(p);
    return `<mj-button${mjAttrs(p, {
      href: EB.url(p.url), align: p.align, 'background-color': L.bg || 'transparent', color: L.fg, 'border-radius': L.rad + 'px',
      border: L.bw ? `${L.bw}px solid ${L.bcol}` : 'none', 'text-decoration': L.v === 'link' ? 'underline' : 'none',
      'text-transform': p.btnCase ? 'uppercase' : 'none', 'letter-spacing': L.spacing ? L.spacing + 'px' : '',
      'font-size': p.btnSize + 'px', 'font-weight': L.weight, 'inner-padding': `${p.btnPadV}px ${p.btnPadH}px`, width: p.btnFull ? '100%' : p.btnWidth ? p.btnWidth + 'px' : '',
    })}>${esc(L.label)}</mj-button>`;
  };

  /* ---------- Base props shared by every widget ---------- */
  const base = (o) => ({
    align: 'left', fontFamily: '', fontSize: 16, fontWeight: '400', lineHeight: 1.5, letterSpacing: 0, color: '', bgColor: '',
    hoverColor: '', hoverBg: '', borderWidth: 0, borderStyle: 'solid', borderColor: '#e2e8f0', radius: 0, shadow: 'none',
    padding: sp(10, 24), margin: sp(0), cssClass: '', hideDesktop: false, hideMobile: false, ...o,
  });

  const W = (EB.WIDGETS = {});
  const def = (type, cfg) => {
    const d = cfg.defaults;
    W[type] = { type, content: [], style: [], ...cfg, defaults: () => base(typeof d === 'function' ? d() : d) };
  };

  /* ===================== LAYOUT ===================== */
  def('spacer', {
    label: 'Spacer', icon: '↕', cat: 'Layout', noType: true,
    defaults: { height: 32, padding: sp(0) },
    content: [['height', 'Height (px)', 'number']],
    html: (p) => table(`<tr><td height="${+p.height}" style="height:${+p.height}px;font-size:0;line-height:${+p.height}px;mso-line-height-rule:exactly;">&nbsp;</td></tr>`, 'width="100%"'),
    mjml: (p) => `<mj-spacer${mjAttrs(p, { height: p.height + 'px' })} />`,
    text: () => '',
  });

  def('divider', {
    label: 'Divider', icon: '―', cat: 'Layout', noType: true,
    defaults: { thickness: 1, lineStyle: 'solid', lineColor: '#e2e8f0', lineWidth: 100, align: 'center', padding: sp(12, 24) },
    content: [['lineWidth', 'Width (%)', 'number'], ['align', 'Alignment', 'align']],
    style: [['lineColor', 'Line colour', 'color'], ['thickness', 'Thickness', 'number'], ['lineStyle', 'Line style', 'select', ['solid', 'dashed', 'dotted', 'double']]],
    html: (p) => table(`<tr><td style="border-top:${+p.thickness}px ${esc(p.lineStyle)} ${color(p.lineColor)};font-size:0;line-height:0;">&nbsp;</td></tr>`, `width="${+p.lineWidth}%" align="${p.align}"`, p.align === 'center' ? 'margin:0 auto;' : ''),
    mjml: (p) => `<mj-divider${mjAttrs(p, { 'border-width': p.thickness + 'px', 'border-style': p.lineStyle === 'double' ? 'solid' : p.lineStyle, 'border-color': p.lineColor, width: p.lineWidth + '%', align: p.align })} />`,
    text: () => '----------------------------------------',
  });

  /* ===================== BASIC ===================== */
  def('heading', {
    label: 'Heading', icon: 'H', cat: 'Basic',
    defaults: { text: 'Add your headline here', tag: 'h2', url: '', fontSize: 28, fontWeight: '700', lineHeight: 1.25 },
    content: [['text', 'Title', 'textarea'], ['tag', 'HTML tag', 'select', ['h1', 'h2', 'h3', 'h4']], ['url', 'Link URL (optional)', 'text'], ['align', 'Alignment', 'align']],
    style: [['hoverColor', 'Link hover colour', 'color']],
    html: (p, ctx) => {
      const tag = ['h1', 'h2', 'h3', 'h4'].includes(p.tag) ? p.tag : 'h2';
      const t = esc(p.text).replace(/\n/g, '<br>');
      return `<${tag} style="${font(p, ctx)}">${p.url ? `<a class="eb-link" href="${attrUrl(p.url)}" style="color:inherit;text-decoration:none;">${t}</a>` : t}</${tag}>`;
    },
    mjml: (p, ctx) => mjText(p, ctx, esc(p.text).replace(/\n/g, '<br />')),
    text: (p) => link(p.text.toUpperCase(), p.url),
  });

  def('text', {
    label: 'Text Editor', icon: '¶', cat: 'Basic',
    defaults: { html: '<p>Write something your readers will care about. Use the editor to make text <b>bold</b>, <i>italic</i> or add a <a href="#">link</a>.</p>' },
    content: [['html', 'Text', 'richtext'], ['align', 'Alignment', 'align']],
    style: [['linkColor', 'Link colour', 'color'], ['hoverColor', 'Link hover colour', 'color']],
    html: (p, ctx) => {
      const lc = color(p.linkColor) || color(ctx.settings.linkColor);
      // Inline styles on paragraphs, lists and links (email clients ignore inherited rules)
      const tpl = document.createElement('template');
      tpl.innerHTML = EB.sanitize(p.html);
      tpl.content.querySelectorAll('p').forEach((n) => (n.style.margin = '0 0 12px'));
      tpl.content.querySelectorAll('ul,ol').forEach((n) => { n.style.margin = '0 0 12px'; n.style.paddingLeft = '24px'; });
      const ps = tpl.content.querySelectorAll('p,ul,ol');
      if (ps.length && ps[ps.length - 1] === tpl.content.lastElementChild) ps[ps.length - 1].style.marginBottom = '0';
      tpl.content.querySelectorAll('a').forEach((a) => { a.classList.add('eb-link'); if (!a.style.color) a.style.color = lc; });
      return `<div style="${font(p, ctx)}">${tpl.innerHTML}</div>`;
    },
    mjml: (p, ctx) => mjText(p, ctx, EB.sanitize(p.html).replace(/<br>/g, '<br />')),
    text: (p) => EB.htmlToText(p.html),
  });

  def('image', {
    label: 'Image', icon: '🖼', cat: 'Basic',
    defaults: { src: ph(1200, 600, 'Image'), alt: 'Image', url: '', imgWidth: 100, imgRadius: 0, align: 'center', padding: sp(10, 24) },
    content: [['src', 'Image', 'image'], ['alt', 'Alt text', 'text'], ['url', 'Link URL (optional)', 'text'], ['imgWidth', 'Width (%)', 'number'], ['align', 'Alignment', 'align']],
    style: [['imgRadius', 'Image corner radius', 'number']],
    html: (p, ctx) => {
      const i = img(p.src, p.alt, (ctx.width * Math.min(100, +p.imgWidth)) / 100, `border-radius:${+p.imgRadius}px;`);
      return p.url ? `<a href="${attrUrl(p.url)}" target="_blank">${i}</a>` : i;
    },
    mjml: (p, ctx) => `<mj-image${mjAttrs(p, { src: EB.url(p.src), alt: p.alt, href: EB.url(p.url), align: p.align, width: Math.round((ctx.width * p.imgWidth) / 100) + 'px', 'border-radius': p.imgRadius + 'px' })} />`,
    text: (p) => (p.alt ? link(`[${p.alt}]`, p.url) : p.url),
  });

  def('button', {
    label: 'Button', icon: '▭', cat: 'Basic', noType: true,
    defaults: () => ({ ...btnDefaults({ btnText: 'Click here' }), align: 'center' }),
    content: [...btnContent, ['align', 'Alignment', 'align']],
    style: [['fontFamily', 'Font', 'font'], ...btnStyle],
    html: (p, ctx) => button(p, ctx, p.align),
    mjml: (p) => mjButton(p),
    text: (p) => link(p.btnText, p.url),
  });

  def('video', {
    label: 'Video', icon: '▶', cat: 'Basic', noType: true,
    defaults: { src: ph(1200, 675, 'Video thumbnail'), alt: 'Watch the video', url: 'https://www.youtube.com/', playBg: '#111827', playColor: '#ffffff', imgRadius: 8 },
    content: [['url', 'Video URL', 'text'], ['src', 'Thumbnail (hosted URL recommended)', 'image'], ['alt', 'Alt text', 'text']],
    style: [['playBg', 'Play button', 'color'], ['playColor', 'Play icon', 'color'], ['imgRadius', 'Corner radius', 'number']],
    html: (p, ctx) => {
      const w = Math.round(ctx.width), h = Math.round((w * 9) / 16), src = attrUrl(p.src).replace(/\(/g, '%28').replace(/\)/g, '%29');
      const play = table(
        `<tr><td width="64" height="64" align="center" valign="middle" bgcolor="${color(p.playBg)}" style="width:64px;height:64px;border-radius:32px;background-color:${color(p.playBg)};">` +
          `<a href="${attrUrl(p.url)}" target="_blank" title="${esc(p.alt)}" style="display:block;font-family:Arial,sans-serif;font-size:24px;line-height:64px;color:${color(p.playColor)};text-decoration:none;">&#9654;&#xFE0E;</a></td></tr>`,
        'align="center"', 'margin:0 auto;'
      );
      return table(
        `<tr><td background="${src}" height="${h}" align="center" valign="middle" style="height:${h}px;background-image:url('${src}');background-size:cover;background-position:center;border-radius:${+p.imgRadius}px;">\n` +
          `<!--[if gte mso 9]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:${w}px;height:${h}px;"><v:fill type="frame" src="${src}" /><v:textbox inset="0,0,0,0"><![endif]-->\n` +
          `<div>${play}</div>\n<!--[if gte mso 9]></v:textbox></v:rect><![endif]--></td></tr>`,
        'width="100%"'
      );
    },
    mjml: (p) => `<mj-image${mjAttrs(p, { src: EB.url(p.src), alt: p.alt, href: EB.url(p.url), 'border-radius': p.imgRadius + 'px' })} />\n<mj-button href="${attrUrl(p.url)}" background-color="${esc(p.playBg)}" color="${esc(p.playColor)}">&#9654; ${esc(p.alt)}</mj-button>`,
    text: (p) => link(p.alt, p.url),
  });

  EB.ICONS = ['★', '✓', '✔', '♥', '✉', '☎', '⚡', '✦', '●', '◆', '▲', '➜', '✿', '☀', '⚙', '✂', '⌂', '✎', '€', '$', '%', '!', '?', '∞'];
  const circle = (ch, href, size, bg, fg, rad, title, imgSrc) => {
    if (imgSrc) {
      const pic = `<img src="${attrUrl(imgSrc)}" alt="${esc(title)}" width="${size}" height="${size}" style="display:block;width:${size}px;height:${size}px;border-radius:${rad}px;border:0;">`;
      return `<td width="${size}" height="${size}" align="center" valign="middle" style="width:${size}px;height:${size}px;">${href ? `<a href="${attrUrl(href)}" target="_blank" title="${esc(title)}">${pic}</a>` : pic}</td>`;
    }
    const s = `display:block;font-family:Arial,sans-serif;font-size:${Math.round(size * 0.45)}px;font-weight:700;line-height:${size}px;color:${fg};text-decoration:none;`;
    const inner = href ? `<a href="${attrUrl(href)}" target="_blank" title="${esc(title)}" style="${s}">${esc(ch)}</a>` : `<span style="${s}">${esc(ch)}</span>`;
    return `<td width="${size}" height="${size}" align="center" valign="middle" ${bg ? `bgcolor="${bg}"` : ''} style="width:${size}px;height:${size}px;border-radius:${rad}px;${bg ? `background-color:${bg};` : ''}">${inner}</td>`;
  };

  def('icon', {
    label: 'Icon', icon: '★', cat: 'Basic', noType: true,
    defaults: { symbol: '★', url: '', iconSize: 56, iconBg: '#eef2ff', iconColor: '#4f46e5', iconRadius: 28, align: 'center' },
    content: [['symbol', 'Icon', 'icon'], ['url', 'Link URL (optional)', 'text'], ['align', 'Alignment', 'align']],
    style: [['iconSize', 'Size', 'number'], ['iconBg', 'Circle colour', 'color'], ['iconColor', 'Icon colour', 'color'], ['iconRadius', 'Corner radius', 'number']],
    html: (p) => table(`<tr>${circle(p.symbol + '︎', p.url, +p.iconSize, color(p.iconBg), color(p.iconColor), +p.iconRadius, 'icon')}</tr>`, `align="${p.align}"`, p.align === 'center' ? 'margin:0 auto;' : ''),
    mjml: (p, ctx) => mjText(p, ctx, `<span style="font-size:${Math.round(p.iconSize * 0.6)}px;color:${esc(p.iconColor)}">${esc(p.symbol)}</span>`),
    text: (p) => (p.url ? link(p.symbol, p.url) : ''),
  });

  const NETWORKS = [
    ['facebook', 'Facebook', 'f', '#1877f2'], ['x', 'X', 'X', '#000000'], ['instagram', 'Instagram', 'ig', '#e4405f'],
    ['linkedin', 'LinkedIn', 'in', '#0a66c2'], ['youtube', 'YouTube', '▶︎', '#ff0000'], ['tiktok', 'TikTok', 'tt', '#111111'], ['whatsapp', 'WhatsApp', 'wa', '#25d366'], ['telegram', 'Telegram', 'tg', '#229ed9'], ['pinterest', 'Pinterest', 'P', '#e60023'], ['email', 'Email', '✉\uFE0E', '#475569'], ['website', 'Website', 'w', '#475569'],
  ];
  const nets = (p) => NETWORKS.filter(([k]) => p[k]);
  def('social', {
    label: 'Social Icons', icon: '@', cat: 'Basic', noType: true,
    defaults: { facebook: 'https://facebook.com/', x: 'https://x.com/', instagram: 'https://instagram.com/', linkedin: 'https://linkedin.com/', youtube: '', tiktok: '', whatsapp: '', telegram: '', pinterest: '', email: '', website: '', ...Object.fromEntries(NETWORKS.map(([k]) => [k + 'Img', ''])), iconSize: 36, iconGap: 6, iconRadius: 18, brand: true, iconBg: '#334155', iconColor: '#ffffff', align: 'center' },
    content: [...NETWORKS.map(([k, n]) => [k, n + ' URL (blank = hidden)', 'text']), ['align', 'Alignment', 'align'], ['h', 'Custom icon images (optional)'], ...NETWORKS.map(([k, n]) => [k + 'Img', n + ' icon image', 'image'])],
    style: [['brand', 'Use brand colours', 'checkbox'], ['iconBg', 'Custom circle colour', 'color'], ['iconColor', 'Letter colour', 'color'], ['iconSize', 'Size', 'number'], ['iconGap', 'Spacing', 'number'], ['iconRadius', 'Corner radius', 'number']],
    html: (p) => {
      const cells = nets(p)
        .map(([k, name, ch, bg]) => circle(ch, p[k], +p.iconSize, p.brand ? bg : color(p.iconBg), color(p.iconColor), +p.iconRadius, name, p[k + 'Img']))
        .join(`<td width="${+p.iconGap}" style="width:${+p.iconGap}px;font-size:0;">&nbsp;</td>`);
      return cells ? table(`<tr>${cells}</tr>`, `align="${p.align}"`, p.align === 'center' ? 'margin:0 auto;' : '') : '';
    },
    mjml: (p) => `<mj-social${mjAttrs(p, { align: p.align, mode: 'horizontal', 'icon-size': p.iconSize + 'px', 'border-radius': p.iconRadius + 'px' })}>\n` +
      nets(p).map(([k, name, , bg]) => `  <mj-social-element name="${({ x: 'twitter', website: 'web', tiktok: 'web', whatsapp: 'web', telegram: 'web', email: 'web' })[k] || k}-noshare" href="${attrUrl(p[k])}"${p[k + 'Img'] ? ` src="${attrUrl(p[k + 'Img'])}"` : ''} background-color="${p.brand ? bg : esc(p.iconBg)}" alt="${name}"></mj-social-element>`).join('\n') +
      `\n</mj-social>`,
    text: (p) => nets(p).map(([k, name]) => `${name}: ${p[k]}`).join('\n'),
  });

  /* ===================== E-COMMERCE & ADVANCED ===================== */
  def('product', {
    label: 'Product Card', icon: '🛍', cat: 'E-commerce & Advanced',
    defaults: () => ({ ...btnDefaults({ btnText: 'Buy now', btnSize: 14, btnPadH: 22, btnPadV: 10 }), src: ph(600, 600, 'Product'), alt: 'Product photo', title: 'Product name', desc: 'A short line about why it is great.', price: '$49.00', oldPrice: '$69.00', priceColor: '#4f46e5', align: 'center', padding: sp(12) }),
    content: [['src', 'Product image', 'image'], ['alt', 'Alt text', 'text'], ['title', 'Title', 'text'], ['desc', 'Description', 'textarea'], ['price', 'Price', 'text'], ['oldPrice', 'Old price (optional)', 'text'], ...btnContent, ['align', 'Alignment', 'align']],
    style: [['priceColor', 'Price colour', 'color'], ...btnStyle],
    html: (p, ctx) => {
      const pic = img(p.src, p.alt, ctx.width, 'border-radius:8px;');
      return (
        `<a href="${attrUrl(p.url)}" target="_blank">${pic}</a>\n` +
        `<h3 style="${font(p, ctx, { size: +p.fontSize + 2, weight: '700' })}padding-top:12px;">${esc(p.title)}</h3>\n` +
        (p.desc ? `<p style="${font(p, ctx, { size: Math.max(12, p.fontSize - 2) })}padding-top:4px;">${esc(p.desc)}</p>\n` : '') +
        `<p style="${font(p, ctx, { size: +p.fontSize + 4, weight: '700', color: p.priceColor })}padding:8px 0 12px;">${esc(p.price)}` +
        (p.oldPrice ? ` <span style="font-size:14px;font-weight:400;color:#94a3b8;text-decoration:line-through;">${esc(p.oldPrice)}</span>` : '') +
        `</p>\n` + button(p, ctx, p.align)
      );
    },
    mjml: (p, ctx) => `<mj-image${mjAttrs(p, { src: EB.url(p.src), alt: p.alt, href: EB.url(p.url) })} />\n` +
      mjText(p, ctx, `<strong>${esc(p.title)}</strong><br />${esc(p.desc)}<br /><strong style="color:${esc(p.priceColor)}">${esc(p.price)}</strong> <s>${esc(p.oldPrice)}</s>`) + '\n' + mjButton(p),
    text: (p) => `${p.title} — ${p.price}\n${p.desc}\n${link(p.btnText, p.url)}`,
  });

  function remaining(p) {
    const ms = Math.max(0, new Date(p.target).getTime() - Date.now()) || 0;
    const u = String(p.units || '').split('|');
    const out = [[u[0] || 'Days', Math.floor(ms / 864e5)], [u[1] || 'Hours', Math.floor(ms / 36e5) % 24], [u[2] || 'Mins', Math.floor(ms / 6e4) % 60]];
    if (p.showSeconds !== false) out.push([u[3] || 'Secs', Math.floor(ms / 1e3) % 60]);
    return out;
  }
  const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 16);
  def('countdown', {
    label: 'Countdown', icon: '⏱', cat: 'E-commerce & Advanced',
    defaults: () => ({ label: 'Offer ends in', target: inDays(7), gifUrl: '', units: 'Days|Hours|Mins|Secs', showSeconds: true, boxBg: '#111827', numColor: '#ffffff', align: 'center', fontSize: 14 }),
    content: [['label', 'Label', 'text'], ['target', 'End date & time', 'datetime'], ['gifUrl', 'Animated GIF URL (replaces boxes)', 'text'], ['showSeconds', 'Show seconds', 'checkbox'], ['units', 'Unit labels (days|hours|mins|secs)', 'text'], ['align', 'Alignment', 'align'], ['note', 'Email cannot run scripts. The numbers (including seconds) are a snapshot taken when you export; they do not tick. For a live timer, paste a countdown GIF URL.', 'note']],
    style: [['boxBg', 'Box colour', 'color'], ['numColor', 'Number colour', 'color']],
    html: (p, ctx) => {
      const head = p.label ? `<p style="${font(p, ctx, { weight: '700' })}padding-bottom:10px;">${esc(p.label)}</p>\n` : '';
      if (p.gifUrl) return head + img(p.gifUrl, p.label || 'Countdown', ctx.width);
      const list = remaining(p), cw = list.length > 3 ? 64 : 72;
      const cells = list.map(([name, n]) =>
        `<td width="${cw}" align="center" bgcolor="${color(p.boxBg)}" style="width:${cw}px;padding:10px 0;border-radius:8px;background-color:${color(p.boxBg)};font-family:${family(p, ctx)};color:${color(p.numColor)};">` +
        `<span style="display:block;font-size:26px;line-height:32px;font-weight:700;">${String(n).padStart(2, '0')}</span><span style="display:block;font-size:11px;line-height:16px;text-transform:uppercase;">${esc(name)}</span></td>`
      ).join('<td width="8" style="width:8px;font-size:0;">&nbsp;</td>');
      return head + table(`<tr>${cells}</tr>`, `align="${p.align}"`, p.align === 'center' ? 'margin:0 auto;' : '');
    },
    mjml: (p, ctx) => p.gifUrl
      ? `<mj-image${mjAttrs(p, { src: EB.url(p.gifUrl), alt: p.label })} />`
      : mjText(p, ctx, `${esc(p.label)}<br /><strong style="font-size:26px">${remaining(p).map(([n, v]) => `${v} ${esc(n)}`).join(' · ')}</strong>`),
    text: (p) => `${p.label}: ${new Date(p.target).toLocaleString()}`,
  });

  def('testimonial', {
    label: 'Testimonial', icon: '❝', cat: 'E-commerce & Advanced',
    defaults: { quote: 'This changed how our team works. We shipped the campaign in an afternoon.', author: 'Alex Rivera', role: 'Marketing Lead', avatar: ph(96, 96, 'AR'), stars: 5, starColor: '#f59e0b', align: 'center', bgColor: '#f8fafc', radius: 12, padding: sp(24), margin: sp(12, 24) },
    content: [['quote', 'Quote', 'textarea'], ['author', 'Name', 'text'], ['role', 'Role', 'text'], ['avatar', 'Avatar', 'image'], ['stars', 'Stars (0–5)', 'number'], ['align', 'Alignment', 'align']],
    style: [['starColor', 'Star colour', 'color']],
    html: (p, ctx) => {
      const n = Math.max(0, Math.min(5, Math.round(+p.stars)));
      return (
        (n ? `<p style="${font(p, ctx, { size: 18, color: p.starColor })}padding-bottom:8px;">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</p>\n` : '') +
        `<p style="${font(p, ctx)}font-style:italic;">&ldquo;${esc(p.quote)}&rdquo;</p>\n` +
        (p.avatar ? `<p style="margin:0;padding-top:14px;"><img src="${attrUrl(p.avatar)}" alt="${esc(p.author)}" width="48" height="48" style="width:48px;height:48px;border-radius:24px;border:0;"></p>\n` : '') +
        `<p style="${font(p, ctx, { size: 14, weight: '700' })}padding-top:8px;">${esc(p.author)}</p>\n<p style="${font(p, ctx, { size: 13, color: '#64748b' })}">${esc(p.role)}</p>`
      );
    },
    mjml: (p, ctx) => mjText(p, ctx, `${'★'.repeat(Math.max(0, Math.min(5, Math.round(+p.stars))))}<br /><em>&ldquo;${esc(p.quote)}&rdquo;</em><br /><br /><strong>${esc(p.author)}</strong><br />${esc(p.role)}`),
    text: (p) => `"${p.quote}"\n— ${p.author}, ${p.role}`,
  });

  def('pricing', {
    label: 'Pricing Table', icon: '$', cat: 'E-commerce & Advanced',
    defaults: () => ({ ...btnDefaults({ btnText: 'Choose plan', btnFull: true, btnSize: 14 }), plan: 'Pro', price: '$29', period: '/month', features: 'Unlimited projects\nPriority support\nAdvanced analytics', accent: '#4f46e5', align: 'center', borderWidth: 2, radius: 12, padding: sp(24), margin: sp(10) }),
    content: [['plan', 'Plan name', 'text'], ['price', 'Price', 'text'], ['period', 'Period', 'text'], ['features', 'Features (one per line)', 'textarea'], ...btnContent],
    style: [['accent', 'Accent colour', 'color'], ...btnStyle],
    html: (p, ctx) =>
      `<p style="${font(p, ctx, { size: 13, weight: '700', color: p.accent, letterSpacing: 1 })}text-transform:uppercase;">${esc(p.plan)}</p>\n` +
      `<p style="${font(p, ctx, { size: 36, weight: '700', lineHeight: 1.3 })}">${esc(p.price)}<span style="font-size:14px;font-weight:400;color:#64748b;">${esc(p.period)}</span></p>\n` +
      table(lines(p.features).map((f) => `<tr><td align="${p.align}" style="${font(p, ctx, { size: 14 })}padding:8px 0;border-bottom:1px solid #e2e8f0;">&#10003; ${esc(f)}</td></tr>`).join('\n'), 'width="100%"', 'margin-bottom:16px;') +
      '\n' + button(p, ctx, 'center'),
    mjml: (p, ctx) => mjText(p, ctx, `<strong style="color:${esc(p.accent)}">${esc(p.plan)}</strong><br /><span style="font-size:36px">${esc(p.price)}</span>${esc(p.period)}<br />${lines(p.features).map((f) => '&#10003; ' + esc(f)).join('<br />')}`) + '\n' + mjButton(p),
    text: (p) => `${p.plan}: ${p.price}${p.period}\n${lines(p.features).map((f) => '- ' + f).join('\n')}\n${link(p.btnText, p.url)}`,
  });

  def('html', {
    label: 'Custom HTML', icon: '</>', cat: 'E-commerce & Advanced',
    defaults: { code: '<table role="presentation" width="100%"><tr><td align="center">Custom HTML block</td></tr></table>' },
    content: [['code', 'HTML code', 'code'], ['note', 'Scripts, frames and event handlers are removed. Use table layout and inline CSS.', 'note']],
    html: (p, ctx) => `<div style="${font(p, ctx)}">${EB.sanitize(p.code)}</div>`,
    mjml: (p, ctx) => mjText(p, ctx, EB.sanitize(p.code)),
    text: (p) => EB.htmlToText(p.code),
  });

  def('menu', {
    label: 'Menu / Navbar', icon: '☰', cat: 'E-commerce & Advanced',
    defaults: { items: 'Home|#\nShop|#\nAbout|#\nContact|#', separator: '', itemGap: 12, align: 'center', fontSize: 14, fontWeight: '700' },
    content: [['items', 'Items (one per line: Label|URL)', 'textarea'], ['separator', 'Separator (e.g. | or •)', 'text'], ['align', 'Alignment', 'align']],
    style: [['itemGap', 'Item spacing', 'number'], ['hoverColor', 'Hover colour', 'color']],
    html: (p, ctx) =>
      `<p style="${font(p, ctx)}">` +
      pairs(p.items).map(([l, u]) => `<a class="eb-link" href="${attrUrl(u)}" target="_blank" style="display:inline-block;padding:4px ${Math.round(+p.itemGap / 2)}px;color:${color(p.color) || color(ctx.settings.textColor)};text-decoration:none;">${esc(l)}</a>`)
        .join(p.separator ? `<span style="color:#94a3b8;">${esc(p.separator)}</span>` : ' ') +
      `</p>`,
    mjml: (p, ctx) => mjText(p, ctx, pairs(p.items).map(([l, u]) => `<a href="${attrUrl(u)}" style="color:inherit;text-decoration:none">${esc(l)}</a>`).join(` ${esc(p.separator) || '&nbsp;&nbsp;'} `)),
    text: (p) => pairs(p.items).map(([l, u]) => link(l, u)).join(' | '),
  });

  def('footer', {
    label: 'Footer', icon: '▁', cat: 'E-commerce & Advanced',
    defaults: { company: 'Your Company', address: '123 Market Street, Springfield', note: 'You received this email because you subscribed to our updates.', unsubText: 'Unsubscribe', unsubUrl: '{{unsubscribe_url}}', logo: '', logoWidth: 120, align: 'center', fontSize: 12, color: '#64748b', padding: sp(24) },
    content: [['logo', 'Logo / image (upload or URL)', 'image'], ['logoWidth', 'Logo width (px)', 'number'], ['company', 'Company', 'text'], ['address', 'Postal address', 'text'], ['note', 'Reason for email', 'textarea'], ['unsubText', 'Unsubscribe label', 'text'], ['unsubUrl', 'Unsubscribe URL / merge tag', 'text'], ['align', 'Alignment', 'align']],
    style: [['hoverColor', 'Link hover colour', 'color']],
    html: (p, ctx) =>
      (p.logo ? `<p style="margin:0;padding-bottom:10px;">${img(p.logo, p.company, Math.min(+p.logoWidth || 120, ctx.width))}</p>\n` : '') +
      `<p style="${font(p, ctx)}"><strong>${esc(p.company)}</strong><br>${esc(p.address)}</p>\n` +
      `<p style="${font(p, ctx)}padding-top:8px;">${esc(p.note)}<br><a class="eb-link" href="${attrUrl(p.unsubUrl)}" style="color:${color(p.color) || '#64748b'};text-decoration:underline;">${esc(p.unsubText)}</a></p>`,
    mjml: (p, ctx) => mjText(p, ctx, `${p.logo ? `<img src="${attrUrl(p.logo)}" width="${+p.logoWidth || 120}" alt="${esc(p.company)}" /><br />` : ''}<strong>${esc(p.company)}</strong><br />${esc(p.address)}<br /><br />${esc(p.note)}<br /><a href="${attrUrl(p.unsubUrl)}" style="color:inherit">${esc(p.unsubText)}</a>`),
    text: (p) => `${p.company}\n${p.address}\n${p.note}\n${p.unsubText}: ${p.unsubUrl}`,
  });

  // Helpers shared with widgets-extra.js
  EB.kit = { def, font, img, button, btnLook, btnDefaults, btnStyle, lines, mjAttrs, link, ph };
})();
