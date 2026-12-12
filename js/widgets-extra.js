/* MailCraft — extended widget set. Built on the helpers exposed by widgets.js (EB.kit). */
(function () {
  'use strict';
  const EB = window.EB;
  const { esc, sp, color, attrUrl, table } = EB;
  const { def, font, img, button, btnDefaults, btnStyle, lines, mjAttrs, link, ph } = EB.kit;

  /** "a|b|c" per line → [['a','b','c'], …] */
  const rows = (s) => lines(s).map((l) => l.split('|').map((x) => x.trim()));
  const dim = '#64748b';
  const bn = (s) => /[\u0980-\u09FF]/.test(s);

  /** Side-by-side cells that stack on phones, with an Outlook ghost table. */
  function hybrid(cells, width, valign = 'top') {
    if (!cells.length) return '';
    return (
      `<div style="font-size:0;text-align:center;">\n` +
      `<!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="${Math.round(width)}"><tr><![endif]-->\n` +
      cells.map((c) =>
        `<!--[if mso]><td width="${Math.floor(c.w)}" valign="${valign}"><![endif]-->\n` +
        `<div class="eb-col" style="display:inline-block;width:100%;max-width:${Math.floor(c.w)}px;vertical-align:${valign};font-size:16px;">\n${c.html}\n</div>\n` +
        `<!--[if mso]></td><![endif]-->`
      ).join('\n') +
      `\n<!--[if mso]></tr></table><![endif]-->\n</div>`
    );
  }
  const pad = (html, p = '8px', align = '') => table(`<tr><td ${align ? `align="${align}"` : ''} style="padding:${p};${align ? `text-align:${align};` : ''}">\n${html}\n</td></tr>`, 'width="100%"');
  const grid = (cells, perRow, width) => {
    const out = [];
    for (let i = 0; i < cells.length; i += perRow) out.push(hybrid(cells.slice(i, i + perRow).map((html) => ({ w: width / perRow, html })), width));
    return out.join('\n');
  };
  const per = (n) => Math.max(1, Math.min(4, Math.round(+n) || 2));

  /** Register a widget; MJML export embeds the same table markup to stay faithful. */
  function add(type, cfg) {
    cfg.mjml = (p, ctx) => `<mj-text${mjAttrs(p, { align: p.align })}>\n${cfg.html(p, ctx)}\n</mj-text>`;
    def(type, cfg);
  }
  const ALIGN = ['align', 'Alignment', 'align'];
  const ACCENT = ['accent', 'Accent colour', 'color'];
  const NEW = 'Content Blocks', SHOP = 'E-commerce & Advanced';

  add('header', {
    label: 'Logo Header', icon: '⌐', cat: NEW,
    defaults: { brand: 'YourBrand', logo: '', url: '#', links: 'Shop|#\nBlog|#\nHelp|#', accent: '#4f46e5', fontSize: 14, padding: sp(14, 24) },
    content: [['brand', 'Brand name', 'text'], ['logo', 'Logo image (replaces the name)', 'image'], ['url', 'Logo link', 'text'], ['links', 'Links (Label|URL per line)', 'textarea']],
    style: [['accent', 'Brand colour', 'color']],
    html: (p, ctx) => {
      const mark = p.logo ? img(p.logo, p.brand, 140) : `<span style="${font(p, ctx, { size: 20, weight: '700', color: p.accent })}">${esc(p.brand)}</span>`;
      const nav = rows(p.links).map(([l, u]) => `<a class="eb-link" href="${attrUrl(u || '#')}" style="display:inline-block;padding:0 6px;color:${color(p.color) || color(ctx.settings.textColor)};text-decoration:none;">${esc(l)}</a>`).join(' ');
      return hybrid([
        { w: ctx.width * 0.4, html: pad(`<a href="${attrUrl(p.url)}" style="text-decoration:none;">${mark}</a>`, '4px 0', 'left') },
        { w: ctx.width * 0.6, html: pad(`<p style="${font(p, ctx)}">${nav}</p>`, '6px 0', 'right') },
      ], ctx.width, 'middle');
    },
    text: (p) => p.brand,
  });

  add('hero', {
    label: 'Hero Banner', icon: '▀', cat: NEW,
    defaults: () => ({ ...btnDefaults({ btnText: 'Get started', btnBg: '#ffffff', btnColor: '#111827', hoverBg: '#e5e7eb', hoverColor: '#111827' }), eyebrow: 'NEW', title: 'A headline that stops the scroll', subtitle: 'One clear sentence about what is on offer.', bgFill: '#312e81', bgImage: '', color: '#ffffff', accent: '#c7d2fe', fontSize: 34, align: 'center', padding: sp(0), heroPad: 48 }),
    content: [['eyebrow', 'Small label', 'text'], ['title', 'Title', 'textarea'], ['subtitle', 'Subtitle', 'textarea'], ['btnText', 'Button label (blank = none)', 'text'], ['url', 'Button link', 'text'], ['bgImage', 'Background image', 'image'], ALIGN],
    style: [['bgFill', 'Banner colour', 'color'], ['accent', 'Label colour', 'color'], ['heroPad', 'Vertical space', 'number'], ...btnStyle],
    html: (p, ctx) => {
      const bg = color(p.bgFill) || '#312e81';
      const src = p.bgImage ? attrUrl(p.bgImage).replace(/\(/g, '%28').replace(/\)/g, '%29') : '';
      const inner =
        (p.eyebrow ? `<p style="${font(p, ctx, { size: 12, weight: '700', color: p.accent, letterSpacing: bn(p.eyebrow) ? 0 : 3 })}padding-bottom:10px;">${esc(p.eyebrow)}</p>\n` : '') +
        `<h1 style="${font(p, ctx, { weight: '700', lineHeight: 1.2 })}">${esc(p.title).replace(/\n/g, '<br>')}</h1>\n` +
        (p.subtitle ? `<p style="${font(p, ctx, { size: 16, weight: '400', letterSpacing: 0 })}padding-top:12px;">${esc(p.subtitle)}</p>\n` : '') +
        // Outlook cannot nest a VML button inside a VML background, so use the table button there
        (p.btnText ? table(`<tr><td style="padding-top:22px;">\n${button(p, { ...ctx, width: ctx.width - 48, plainButtons: !!src }, p.align)}\n</td></tr>`, `align="${p.align}"`, p.align === 'center' ? 'margin:0 auto;' : '') : '');
      const body = src
        ? `<!--[if gte mso 9]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:${Math.round(ctx.width)}px;"><v:fill type="frame" src="${src}" color="${bg}" /><v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0"><![endif]-->\n<div>\n${pad(inner, `${+p.heroPad}px 24px`, p.align)}\n</div>\n<!--[if gte mso 9]></v:textbox></v:rect><![endif]-->`
        : inner;
      return table(
        `<tr><td align="${p.align}" bgcolor="${bg}" ${src ? `background="${src}"` : ''} style="padding:${src ? '0' : `${+p.heroPad}px 24px`};text-align:${p.align};background-color:${bg};${src ? `background-image:url('${src}');background-size:cover;background-position:center;` : ''}">\n${body}\n</td></tr>`,
        'width="100%"'
      );
    },
    text: (p) => [p.eyebrow, p.title, p.subtitle, p.btnText && link(p.btnText, p.url)].filter(Boolean).join('\n'),
  });

  add('media', {
    label: 'Image + Text', icon: '◧', cat: NEW,
    defaults: () => ({ ...btnDefaults({ btnText: 'Learn more', btnSize: 14, btnPadV: 9, btnPadH: 18 }), src: ph(520, 420, 'Image'), alt: 'Feature image', imgSide: 'left', imgPct: 45, eyebrow: '', title: 'Say it with a picture', body: 'Pair a visual with a short explanation and one action.', accent: '#4f46e5', padding: sp(8, 16) }),
    content: [['src', 'Image', 'image'], ['alt', 'Alt text', 'text'], ['imgSide', 'Image position', 'select', ['left', 'right']], ['eyebrow', 'Small label', 'text'], ['title', 'Title', 'text'], ['body', 'Text', 'textarea'], ['btnText', 'Button label (blank = none)', 'text'], ['url', 'Link URL', 'text']],
    style: [['imgPct', 'Image width (%)', 'number'], ACCENT, ...btnStyle],
    html: (p, ctx) => {
      const iw = (ctx.width * Math.max(20, Math.min(70, +p.imgPct))) / 100, tw = ctx.width - iw;
      const picture = { w: iw, html: pad(`<a href="${attrUrl(p.url)}">${img(p.src, p.alt, iw - 16, 'border-radius:8px;')}</a>`, '8px', 'center') };
      const copy = { w: tw, html: pad(
        (p.eyebrow ? `<p style="${font(p, ctx, { size: 11, weight: '700', color: p.accent, letterSpacing: bn(p.eyebrow) ? 0 : 2 })}padding-bottom:6px;">${esc(p.eyebrow)}</p>\n` : '') +
        `<h3 style="${font(p, ctx, { size: +p.fontSize + 4, weight: '700', lineHeight: 1.3 })}">${esc(p.title)}</h3>\n` +
        `<p style="${font(p, ctx, { size: 14 })}padding:8px 0 ${p.btnText ? 14 : 0}px;">${esc(p.body).replace(/\n/g, '<br>')}</p>\n` +
        (p.btnText ? button(p, { ...ctx, width: tw - 16 }, 'left') : ''), '8px', 'left') };
      return hybrid(p.imgSide === 'right' ? [copy, picture] : [picture, copy], ctx.width, 'middle');
    },
    text: (p) => [p.title, p.body, p.btnText && link(p.btnText, p.url)].filter(Boolean).join('\n'),
  });

  add('features', {
    label: 'Feature List', icon: '✔', cat: NEW,
    defaults: { items: '⚡|Fast setup|Be ready in a few minutes.\n✓|Reliable|Built to work every day.\n✉|Real support|Humans reply to your questions.', accent: '#4f46e5', iconBg: '#eef2ff', fontSize: 15 },
    content: [['items', 'Items (icon|title|description)', 'textarea']],
    style: [ACCENT, ['iconBg', 'Icon background', 'color']],
    html: (p, ctx) => table(rows(p.items).map(([i, t, d]) =>
      `<tr><td width="40" valign="top" style="width:40px;padding:8px 0;">${table(`<tr><td width="40" height="40" align="center" bgcolor="${color(p.iconBg)}" style="width:40px;height:40px;border-radius:20px;background-color:${color(p.iconBg)};font-family:Arial,sans-serif;font-size:18px;color:${color(p.accent)};">${esc(i)}&#xFE0E;</td></tr>`)}</td>` +
      `<td valign="top" align="left" style="padding:8px 0 8px 14px;text-align:left;"><p style="${font(p, ctx, { weight: '700' })}">${esc(t)}</p><p style="${font(p, ctx, { size: +p.fontSize - 1, color: dim })}">${esc(d)}</p></td></tr>`
    ).join('\n'), 'width="100%"'),
    text: (p) => rows(p.items).map(([, t, d]) => `- ${t}: ${d || ''}`).join('\n'),
  });

  add('steps', {
    label: 'Steps / Tracker', icon: '❶', cat: NEW,
    defaults: { items: 'Ordered|We received your order\nShipped|Your parcel is on its way\nDelivered|Enjoy!', layout: 'horizontal', done: 2, accent: '#059669', fontSize: 14, align: 'center' },
    content: [['items', 'Steps (title|description)', 'textarea'], ['layout', 'Direction', 'select', ['horizontal', 'vertical']], ['done', 'Completed steps', 'number']],
    style: [ACCENT],
    html: (p, ctx) => {
      const list = rows(p.items);
      const dot = (n) => {
        const on = n < +p.done, bg = on ? color(p.accent) : '#e2e8f0';
        return table(`<tr><td width="32" height="32" align="center" bgcolor="${bg}" style="width:32px;height:32px;border-radius:16px;background-color:${bg};font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:${on ? '#ffffff' : dim};">${n + 1}</td></tr>`, 'align="center"', 'margin:0 auto;');
      };
      const label = ([t, d]) => `<p style="${font(p, ctx, { weight: '700' })}">${esc(t)}</p><p style="${font(p, ctx, { size: 12, color: dim })}">${esc(d)}</p>`;
      if (p.layout === 'vertical')
        return table(list.map((s, n) => `<tr><td width="40" valign="top" style="width:40px;padding:8px 0;">${dot(n)}</td><td align="left" valign="top" style="padding:8px 0 8px 12px;text-align:left;">${label(s)}</td></tr>`).join('\n'), 'width="100%"');
      const w = Math.floor(100 / Math.max(1, list.length));
      return table(`<tr>${list.map((s, n) => `<td width="${w}%" align="center" valign="top" style="padding:0 4px;text-align:center;">${dot(n)}<div style="padding-top:8px;">${label(s)}</div></td>`).join('')}</tr>`, 'width="100%"', 'table-layout:fixed;');
    },
    text: (p) => rows(p.items).map(([t, d], i) => `${i + 1}. ${t}${i < +p.done ? ' (done)' : ''} - ${d || ''}`).join('\n'),
  });

  add('stats', {
    label: 'Stats / KPIs', icon: '％', cat: NEW,
    defaults: { items: '12k|Users\n98%|Uptime\n4.9|Rating', accent: '#4f46e5', fontSize: 30, align: 'center' },
    content: [['items', 'Stats (value|label)', 'textarea']],
    style: [ACCENT],
    html: (p, ctx) => {
      const list = rows(p.items), w = Math.floor(100 / Math.max(1, list.length));
      return table(`<tr>${list.map(([v, l]) => `<td width="${w}%" align="center" valign="top" style="padding:6px 4px;text-align:center;"><p style="${font(p, ctx, { weight: '700', color: p.accent, lineHeight: 1.2 })}">${esc(v)}</p><p style="${font(p, ctx, { size: 12, color: p.color || dim })}">${esc(l)}</p></td>`).join('')}</tr>`, 'width="100%"', 'table-layout:fixed;');
    },
    text: (p) => rows(p.items).map(([v, l]) => `${l}: ${v}`).join('\n'),
  });

  add('progress', {
    label: 'Progress Bars', icon: '▰', cat: NEW,
    defaults: { items: 'Storage|72\nAPI calls|45', accent: '#4f46e5', track: '#e2e8f0', fontSize: 14 },
    content: [['items', 'Bars (label|percent)', 'textarea']],
    style: [ACCENT, ['track', 'Track colour', 'color']],
    html: (p, ctx) => rows(p.items).map(([l, v]) => {
      const n = Math.max(0, Math.min(100, Math.round(parseFloat(v) || 0)));
      const cell = (w, c) => (w ? `<td width="${w}%" height="10" bgcolor="${c}" style="width:${w}%;height:10px;background-color:${c};font-size:0;line-height:10px;">&nbsp;</td>` : '');
      return table(`<tr><td align="left" style="${font(p, ctx)}">${esc(l)}</td><td align="right" style="${font(p, ctx, { weight: '700' })}">${n}%</td></tr>`, 'width="100%"') +
        table(`<tr>${cell(n, color(p.accent))}${cell(100 - n, color(p.track))}</tr>`, 'width="100%"', 'margin:4px 0 12px;');
    }).join('\n'),
    text: (p) => rows(p.items).map(([l, v]) => `${l}: ${parseFloat(v) || 0}%`).join('\n'),
  });

  add('gallery', {
    label: 'Image Gallery', icon: '▦', cat: NEW,
    defaults: { items: [1, 2, 3, 4].map((n) => `${ph(500, 500, 'Photo ' + n)}|Photo ${n}|#`).join('\n'), perRow: 2, padding: sp(8, 16) },
    content: [['items', 'Images (URL|alt text|link)', 'textarea'], ['perRow', 'Per row (1–4)', 'number']],
    html: (p, ctx) => grid(rows(p.items).map(([s, a, u]) => pad(`<a href="${attrUrl(u || '#')}">${img(s, a || '', ctx.width / per(p.perRow) - 16, 'border-radius:8px;')}</a>`, '8px', 'center')), per(p.perRow), ctx.width),
    text: (p) => rows(p.items).map(([, a, u]) => link(`[${a || 'image'}]`, u)).join('\n'),
  });

  add('team', {
    label: 'People / Team', icon: '☺', cat: NEW,
    defaults: { items: [['AK', 'Ayesha Khan', 'Product'], ['RS', 'Rafi Sultan', 'Design'], ['ML', 'Mei Lin', 'Engineering']].map(([i, n, r]) => `${ph(160, 160, i)}|${n}|${r}`).join('\n'), perRow: 3, fontSize: 15, align: 'center' },
    content: [['items', 'People (photo URL|name|role)', 'textarea'], ['perRow', 'Per row (1–4)', 'number']],
    html: (p, ctx) => grid(rows(p.items).map(([s, n, r]) => pad(
      `<img src="${attrUrl(s)}" alt="${esc(n)}" width="80" height="80" style="width:80px;height:80px;border-radius:40px;border:0;">\n<p style="${font(p, ctx, { weight: '700' })}padding-top:8px;">${esc(n)}</p>\n<p style="${font(p, ctx, { size: 13, color: dim })}">${esc(r)}</p>`, '10px 6px', 'center')), per(p.perRow), ctx.width),
    text: (p) => rows(p.items).map(([, n, r]) => `${n} - ${r || ''}`).join('\n'),
  });

  add('logos', {
    label: 'Logo Strip', icon: '◍', cat: NEW,
    defaults: { items: 'BRAND ONE\nBRAND TWO\nBRAND THREE', fontSize: 13, color: '#94a3b8', align: 'center' },
    content: [['items', 'Names (one per line)', 'textarea']],
    html: (p, ctx) => `<p style="${font(p, ctx, { weight: '700', letterSpacing: 2 })}">${lines(p.items).map((n) => `<span style="display:inline-block;padding:4px 12px;">${esc(n)}</span>`).join(' ')}</p>`,
    text: (p) => lines(p.items).join(', '),
  });

  add('faq', {
    label: 'FAQ', icon: '?', cat: NEW,
    defaults: { items: 'Can I cancel any time?|Yes, from your account settings.\nIs there a free plan?|Yes, with no card required.', fontSize: 15 },
    content: [['items', 'Questions (question|answer)', 'textarea']],
    html: (p, ctx) => table(rows(p.items).map(([q, a]) => `<tr><td align="left" style="padding:12px 0;border-bottom:1px solid #e2e8f0;text-align:left;"><p style="${font(p, ctx, { weight: '700' })}">${esc(q)}</p><p style="${font(p, ctx, { size: 14, color: dim })}padding-top:4px;">${esc(a)}</p></td></tr>`).join('\n'), 'width="100%"'),
    text: (p) => rows(p.items).map(([q, a]) => `Q: ${q}\nA: ${a || ''}`).join('\n'),
  });

  add('order', {
    label: 'Order Summary', icon: '🧾', cat: SHOP,
    defaults: { headings: 'Item|Qty|Price', items: 'Wireless keyboard|1|$79.00\nUSB-C cable|2|$24.00', extras: 'Subtotal|$103.00\nShipping|$6.00', totalLabel: 'Total', total: '$109.00', fontSize: 14 },
    content: [['headings', 'Column titles (item|qty|price)', 'text'], ['items', 'Items (name|qty|price)', 'textarea'], ['extras', 'Extra rows (label|amount)', 'textarea'], ['totalLabel', 'Total label', 'text'], ['total', 'Total', 'text']],
    html: (p, ctx) => {
      const cell = (t, a, o = {}, line = true) => `<td align="${a}" style="${font(p, ctx, o)}padding:9px 0;text-align:${a};${line ? 'border-bottom:1px solid #e2e8f0;' : ''}">${esc(t)}</td>`;
      return table(
        `<tr>${['left', 'center', 'right'].map((a, i) => cell(String(p.headings).split('|')[i] || '', a, { size: 12, color: dim })).join('')}</tr>\n` +
        rows(p.items).map(([n, q, pr]) => `<tr>${cell(n, 'left')}${cell(q || '', 'center')}${cell(pr || '', 'right')}</tr>`).join('\n') + '\n' +
        rows(p.extras).map(([l, v]) => `<tr><td colspan="2" align="left" style="${font(p, ctx, { color: dim })}padding:6px 0;">${esc(l)}</td>${cell(v || '', 'right', {}, false)}</tr>`).join('\n') + '\n' +
        `<tr><td colspan="2" align="left" style="${font(p, ctx, { size: 17, weight: '700' })}padding:10px 0;border-top:2px solid #1e293b;">${esc(p.totalLabel)}</td><td align="right" style="${font(p, ctx, { size: 17, weight: '700' })}padding:10px 0;border-top:2px solid #1e293b;">${esc(p.total)}</td></tr>`,
        'width="100%"', 'border-collapse:collapse;');
    },
    text: (p) => [...rows(p.items).map(([n, q, pr]) => `${n} x${q} - ${pr}`), ...rows(p.extras).map(([l, v]) => `${l}: ${v}`), `${p.totalLabel}: ${p.total}`].join('\n'),
  });

  add('details', {
    label: 'Details Table', icon: '≡', cat: SHOP,
    defaults: { items: 'Reference|#A-10294\nDate|12 Jan\nStatus|Confirmed', bgColor: '#f8fafc', radius: 10, padding: sp(8, 18), margin: sp(10, 24), fontSize: 14 },
    content: [['items', 'Rows (label|value)', 'textarea']],
    html: (p, ctx) => table(rows(p.items).map(([l, v]) => `<tr><td align="left" valign="top" style="${font(p, ctx, { color: dim })}padding:7px 0;text-align:left;">${esc(l)}</td><td align="right" valign="top" style="${font(p, ctx, { weight: '700' })}padding:7px 0 7px 12px;text-align:right;">${esc(v)}</td></tr>`).join('\n'), 'width="100%"'),
    text: (p) => rows(p.items).map(([l, v]) => `${l}: ${v || ''}`).join('\n'),
  });

  add('coupon', {
    label: 'Coupon Code', icon: '✂', cat: SHOP,
    defaults: { label: 'Use this code at checkout', code: 'SAVE20', note: 'Valid until Sunday.', accent: '#db2777', fill: '#fdf2f8', align: 'center', fontSize: 28, padding: sp(12, 24) },
    content: [['label', 'Label', 'text'], ['code', 'Code', 'text'], ['note', 'Small print', 'text']],
    style: [ACCENT, ['fill', 'Fill colour', 'color']],
    html: (p, ctx) => table(
      `<tr><td align="center" bgcolor="${color(p.fill)}" style="padding:18px;text-align:center;border:2px dashed ${color(p.accent)};border-radius:12px;background-color:${color(p.fill)};">` +
      `<p style="${font(p, ctx, { size: 13 })}">${esc(p.label)}</p><p style="${font(p, ctx, { weight: '700', color: p.accent, letterSpacing: 4, lineHeight: 1.4 })}word-break:break-all;">${esc(p.code)}</p><p style="${font(p, ctx, { size: 12, color: dim })}">${esc(p.note)}</p></td></tr>`, 'width="100%"'),
    text: (p) => `${p.label}: ${p.code}\n${p.note}`,
  });

  add('otp', {
    label: 'Verification Code', icon: '🔑', cat: SHOP,
    defaults: { code: '482913', note: 'This code expires in 10 minutes.', boxFill: '#f1f5f9', fontSize: 30, align: 'center', padding: sp(12, 24) },
    content: [['code', 'Code or merge tag', 'text'], ['note', 'Note', 'text']],
    style: [['boxFill', 'Box colour', 'color']],
    html: (p, ctx) => table(`<tr><td align="center" bgcolor="${color(p.boxFill)}" style="padding:16px 28px;border-radius:10px;background-color:${color(p.boxFill)};"><p style="${font(p, ctx, { weight: '700', letterSpacing: 8, lineHeight: 1.3 })}font-family:'Courier New',monospace;word-break:break-all;">${esc(p.code)}</p></td></tr>`, 'align="center"', 'margin:0 auto;') +
      `\n<p style="${font(p, ctx, { size: 12, color: dim, letterSpacing: 0 })}padding-top:10px;">${esc(p.note)}</p>`,
    text: (p) => `Your code: ${p.code}\n${p.note}`,
  });

  const TONES = { info: ['#eff6ff', '#2563eb'], success: ['#ecfdf5', '#059669'], warning: ['#fffbeb', '#d97706'], danger: ['#fef2f2', '#dc2626'] };
  add('alert', {
    label: 'Alert / Callout', icon: '!', cat: SHOP,
    defaults: { tone: 'info', title: 'Good to know', body: 'Add an important note here.', fontSize: 14, padding: sp(8, 24) },
    content: [['tone', 'Type', 'select', Object.keys(TONES)], ['title', 'Title', 'text'], ['body', 'Message', 'textarea']],
    html: (p, ctx) => {
      const [bg, edge] = TONES[p.tone] || TONES.info;
      return table(`<tr><td align="left" bgcolor="${bg}" style="padding:14px 16px;text-align:left;background-color:${bg};border-left:4px solid ${edge};"><p style="${font(p, ctx, { weight: '700', color: edge })}">${esc(p.title)}</p><p style="${font(p, ctx)}padding-top:2px;">${esc(p.body)}</p></td></tr>`, 'width="100%"');
    },
    text: (p) => `${p.title}: ${p.body}`,
  });

  add('rating', {
    label: 'Star Rating', icon: '☆', cat: SHOP,
    defaults: { question: 'How did we do?', url: 'https://example.com/review?stars={rating}', accent: '#f59e0b', align: 'center', fontSize: 16 },
    content: [['question', 'Question', 'text'], ['url', 'Link ({rating} = 1–5)', 'text']],
    style: [ACCENT],
    html: (p, ctx) => `<p style="${font(p, ctx, { weight: '700' })}padding-bottom:8px;">${esc(p.question)}</p>\n<p style="margin:0;">` +
      [1, 2, 3, 4, 5].map((n) => `<a href="${attrUrl(p.url.replace('{rating}', n))}" title="${n} of 5" style="display:inline-block;padding:0 4px;font-size:34px;line-height:40px;color:${color(p.accent)};text-decoration:none;">&#9733;</a>`).join('') + '</p>',
    text: (p) => `${p.question} ${p.url.replace('{rating}', '5')}`,
  });

  add('buttons', {
    label: 'Button Pair', icon: '▭▭', cat: SHOP, noType: true,
    defaults: () => ({ ...btnDefaults({ btnText: 'Primary action' }), btn2Text: 'Secondary', url2: '#', btn2Bg: '#e2e8f0', btn2Color: '#1e293b', btn2Variant: 'solid', btn2Border: '', align: 'center' }),
    content: [['btnText', 'First label', 'text'], ['url', 'First link', 'text'], ['btn2Text', 'Second label', 'text'], ['url2', 'Second link', 'text'], ALIGN],
    style: [['btn2Variant', 'Second button style', 'select', [['solid', 'Solid'], ['outline', 'Outline (border only)'], ['soft', 'Soft tint'], ['link', 'Text link']]], ['btn2Bg', 'Second main colour', 'color'], ['btn2Color', 'Second text (solid)', 'color'], ['btn2Border', 'Second border colour', 'color'], ...btnStyle],
    html: (p, ctx) => {
      const half = { ...ctx, width: ctx.width / 2 };
      return table(`<tr><td valign="top" style="padding:4px 5px;">\n${button(p, half, 'center')}\n</td><td valign="top" style="padding:4px 5px;">\n${button({ ...p, btnText: p.btn2Text, url: p.url2, btnBg: p.btn2Bg, btnColor: p.btn2Color, btnVariant: p.btn2Variant, btnBorderColor: p.btn2Border, btnIcon: '' }, half, 'center')}\n</td></tr>`, `align="${p.align}"`, p.align === 'center' ? 'margin:0 auto;' : '');
    },
    text: (p) => `${link(p.btnText, p.url)}\n${link(p.btn2Text, p.url2)}`,
  });
})();
