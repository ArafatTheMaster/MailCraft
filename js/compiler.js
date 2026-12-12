/* MailCraft — email compiler: HTML (tables + inline CSS + MSO), MJML and plain text.
 * The editor canvas renders through the same functions, so what you see is what you export.
 */
(function () {
  'use strict';
  const EB = window.EB;
  const { esc, color, spCss, table } = EB;

  /** Remove Outlook conditionals (needed before wrapping a block in an outer !mso comment). */
  const stripMso = (h) =>
    h.replace(/<!--\[if !mso\]><!-->/g, '').replace(/<!--<!\[endif\]-->/g, '').replace(/<!--\[if [^\]]*mso[^\]]*\]>[\s\S]*?<!\[endif\]-->/g, '');

  function visibility(html, p) {
    if (p.hideDesktop && p.hideMobile) return '';
    if (p.hideDesktop)
      return `<!--[if !mso]><!-->\n<div class="eb-only-mobile" style="display:none;max-height:0;overflow:hidden;mso-hide:all;">\n${stripMso(html)}\n</div>\n<!--<![endif]-->`;
    if (p.hideMobile) return `<div class="eb-hide-mobile">\n${html}\n</div>`;
    return html;
  }

  const boxCss = (p, bg) =>
    (bg ? `background-color:${bg};` : '') +
    (+p.borderWidth ? `border:${+p.borderWidth}px ${p.borderStyle} ${color(p.borderColor)};` : '') +
    (+p.radius ? `border-radius:${+p.radius}px;` : '') +
    (EB.SHADOWS[p.shadow] ? `box-shadow:${EB.SHADOWS[p.shadow]};` : '');

  /** Common widget wrapper: margin → box (bg, border, radius, shadow, padding) → content. */
  function widget(w, ctx) {
    const p = w.props;
    const width = Math.max(20, ctx.width - p.margin.l - p.margin.r - p.padding.l - p.padding.r - 2 * p.borderWidth);
    const inner = EB.WIDGETS[w.type].html(p, { ...ctx, width });
    const bg = color(p.bgColor);
    const cls = `eb-w-${w.id}${p.cssClass ? ' ' + esc(p.cssClass) : ''}`;
    const box = table(`<tr><td align="${p.align}" ${bg ? `bgcolor="${bg}"` : ''} style="padding:${spCss(p.padding)};text-align:${p.align};${boxCss(p, bg)}">\n${inner}\n</td></tr>`, 'width="100%"');
    const out = table(`<tr><td style="padding:${spCss(p.margin)};">\n${box}\n</td></tr>`, `width="100%" class="${cls}"`);

    // Hover states (progressive enhancement; ignored where unsupported)
    const hb = color(p.hoverBg), hc = color(p.hoverColor);
    if ('btnBg' in p) {
      if (hb) ctx.css.push(`.eb-w-${w.id} .eb-btn-cell:hover,.eb-w-${w.id} .eb-btn:hover{background-color:${hb}!important}`);
      if (hc) ctx.css.push(`.eb-w-${w.id} .eb-btn:hover{color:${hc}!important}`);
    } else if (hc) ctx.css.push(`.eb-w-${w.id} .eb-link:hover{color:${hc}!important}`);

    return visibility(out, p);
  }

  /** A section: full-width band → centred container → hybrid inline-block columns with MSO ghost table. */
  function section(s, ctx, renderColumn) {
    const st = s.style;
    const total = ctx.settings.width - st.margin.l - st.margin.r;
    const inner = total - st.padding.l - st.padding.r - 2 * st.borderWidth;
    const widths = EB.LAYOUTS[s.layout].cols.map((pct) => Math.floor((inner * pct) / 100));
    const bg = color(st.bgColor) || color(ctx.settings.contentBg);
    const bgImg = st.bgImage ? esc(EB.url(st.bgImage)).replace(/\(/g, '%28').replace(/\)/g, '%29') : '';

    const cols = s.columns.map((col, i) => {
      const gap = +st.colGap || 0, edge = color(st.colBorder), fill = color(st.colBg);
      const boxed = gap || edge || fill;
      const colCtx = { ...ctx, width: Math.max(20, widths[i] - gap - (edge ? 2 : 0)), plainButtons: !!bgImg };
      let content = renderColumn ? renderColumn(col, colCtx) : col.widgets.map((w) => widget(w, colCtx)).join('\n') || '&nbsp;';
      if (boxed) // "card" columns: gutter, then a filled / bordered box
        content = table(`<tr><td style="padding:${gap / 2}px;">\n${table(`<tr><td ${fill ? `bgcolor="${fill}"` : ''} style="${fill ? `background-color:${fill};` : ''}${edge ? `border:1px solid ${edge};` : ''}border-radius:${+st.colRadius || 0}px;">\n${content}\n</td></tr>`, 'width="100%"')}\n</td></tr>`, 'width="100%"');
      return { w: widths[i], html: `<div class="eb-col" style="display:inline-block;width:100%;max-width:${widths[i]}px;vertical-align:top;text-align:left;font-size:16px;">\n${content}\n</div>` };
    });

    let body = cols.length === 1
      ? cols[0].html
      : `<!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="${inner}"><tr><td width="${cols[0].w}" valign="top"><![endif]-->\n` +
        cols.map((c, i) => (i ? `<!--[if mso]></td><td width="${c.w}" valign="top"><![endif]-->\n` : '') + c.html).join('\n') +
        `\n<!--[if mso]></td></tr></table><![endif]-->`;

    if (bgImg)
      body =
        `<!--[if gte mso 9]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:${inner}px;"><v:fill type="frame" src="${bgImg}" color="${bg}" /><v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0"><![endif]-->\n` +
        `<div>\n${body}\n</div>\n<!--[if gte mso 9]></v:textbox></v:rect><![endif]-->`;

    const cell = `<td align="center" bgcolor="${bg}" ${bgImg ? `background="${bgImg}"` : ''} style="padding:${spCss(st.padding)};font-size:0;text-align:center;${boxCss(st, bg)}${bgImg ? `background-image:url('${bgImg}');background-size:cover;background-position:center;` : ''}">`;
    const container = table(`<tr>${cell}\n${body}\n</td></tr>`, 'width="100%"', `max-width:${total}px;margin:0 auto;`);
    const full = color(st.fullBg);
    const out = table(
      `<tr><td align="center" ${full ? `bgcolor="${full}"` : ''} style="padding:${spCss(st.margin)};${full ? `background-color:${full};` : ''}">\n` +
        `<!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="${total}" align="center"><tr><td><![endif]-->\n` +
        container +
        `\n<!--[if mso]></td></tr></table><![endif]-->\n</td></tr>`,
      `width="100%"${st.cssClass ? ` class="${esc(st.cssClass)}"` : ''}`
    );
    return renderColumn ? out : visibility(out, st);
  }

  function headCss(settings, extra) {
    const bp = settings.width + 19;
    return [
      'body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}',
      'table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}',
      'img{-ms-interpolation-mode:bicubic}',
      'a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}',
      ...extra,
      `@media only screen and (max-width:${bp}px){.eb-col{max-width:100%!important}.eb-col img{max-width:100%!important}.eb-hide-mobile{display:none!important}.eb-only-mobile{display:block!important;max-height:none!important;overflow:visible!important}}`,
    ].join('\n');
  }

  function usedFonts(doc) {
    const used = new Set([doc.settings.font]);
    doc.sections.forEach((s) => s.columns.forEach((c) => c.widgets.forEach((w) => used.add(w.props.fontFamily))));
    return EB.GOOGLE_FONTS.filter((f) => used.has(f));
  }
  const fontUrl = (f) => `https://fonts.googleapis.com/css?family=${f.replace(/ /g, '+')}:400,500,700`;

  function toHtml(doc) {
    const s = doc.settings;
    const ctx = { settings: s, width: s.width, css: [] };
    const body = doc.sections.map((sec) => section(sec, ctx)).filter(Boolean).join('\n');
    const fonts = usedFonts(doc);
    const bg = color(s.bg) || '#ffffff';
    return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" lang="en">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<title>${esc(s.title)}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
${fonts.length ? `<!--[if !mso]><!-->\n${fonts.map((f) => `<link href="${fontUrl(f)}" rel="stylesheet" type="text/css">`).join('\n')}\n<!--<![endif]-->\n` : ''}<style type="text/css">
${headCss(s, ctx.css)}
</style>
<!--[if mso]><style type="text/css">body,table,td,p,a,h1,h2,h3,h4,div,span{font-family:Arial,sans-serif!important}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${bg};">
${s.preheader ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${esc(s.preheader)}${'&#847;&zwnj;&nbsp;'.repeat(40)}</div>\n` : ''}${table(`<tr><td align="center" bgcolor="${bg}" style="background-color:${bg};">\n${body}\n</td></tr>`, 'width="100%"')}
</body>
</html>`;
  }

  /* ---------- Formatting ---------- */
  function minify(html) {
    const keep = [];
    return html
      .replace(/<(pre|textarea)[\s\S]*?<\/\1>/gi, (m) => `\u0000${keep.push(m) - 1}\u0000`)
      .replace(/<!--(?!\[if|<!\[endif|>)[\s\S]*?-->/g, '')
      .replace(/\n\s*/g, '\n')
      .replace(/>\n+</g, '><')
      .replace(/\u0000(\d+)\u0000/g, (_, i) => keep[i]);
  }

  function prettify(html) {
    let depth = 0, raw = false;
    return html
      .replace(/(<\/?(?:table|tr|td|div|head|body|html)\b[^>]*>)/g, '\n$1\n')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        if (raw) { if (/<\/(style|pre)>/i.test(l)) raw = false; return l; }
        if (/<(style|pre)\b/i.test(l) && !/<\/(style|pre)>/i.test(l) && !l.startsWith('<!--')) raw = true;
        const closes = /^<\/(table|tr|td|div|head|body|html)\b/.test(l);
        if (closes) depth = Math.max(0, depth - 1);
        const out = '  '.repeat(depth) + l;
        if (/^<(table|tr|td|div|head|body|html)\b/.test(l) && !/<\/(table|tr|td|div)>$/.test(l)) depth++;
        return out;
      })
      .join('\n');
  }

  /* ---------- MJML ---------- */
  function toMjml(doc) {
    const s = doc.settings;
    const css = [];
    const sections = doc.sections.map((sec) => {
      const st = sec.style;
      if (st.hideDesktop && st.hideMobile) return '';
      const inner = s.width - st.margin.l - st.margin.r - st.padding.l - st.padding.r - 2 * st.borderWidth;
      const cls = [st.cssClass, st.hideMobile ? 'eb-hide-mobile' : '', st.hideDesktop ? 'eb-only-mobile' : ''].filter(Boolean).join(' ');
      const attrs =
        ` background-color="${esc(st.bgColor || s.contentBg)}" padding="${spCss(st.padding)}"` +
        (st.bgImage ? ` background-url="${EB.attrUrl(st.bgImage)}" background-size="cover"` : '') +
        (+st.borderWidth ? ` border="${+st.borderWidth}px ${st.borderStyle} ${esc(st.borderColor)}"` : '') +
        (+st.radius ? ` border-radius="${+st.radius}px"` : '') +
        (cls ? ` css-class="${esc(cls)}"` : '');
      const cols = sec.columns.map((col, i) => {
        const pct = EB.LAYOUTS[sec.layout].cols[i];
        const ctx = { settings: s, width: Math.floor((inner * pct) / 100), css };
        const items = col.widgets
          .filter((w) => !(w.props.hideDesktop && w.props.hideMobile))
          .map((w) => EB.WIDGETS[w.type].mjml(w.props, { ...ctx, width: Math.max(20, ctx.width - w.props.padding.l - w.props.padding.r - w.props.margin.l - w.props.margin.r) }))
          .join('\n');
        return `    <mj-column width="${+pct.toFixed(3)}%">\n${items.replace(/^/gm, '      ')}\n    </mj-column>`;
      }).join('\n');
      return `  <mj-section${attrs}>\n${cols}\n  </mj-section>`;
    }).filter(Boolean).join('\n');

    return `<mjml>
<mj-head>
  <mj-title>${esc(s.title)}</mj-title>
  <mj-preview>${esc(s.preheader)}</mj-preview>
${usedFonts(doc).map((f) => `  <mj-font name="${f}" href="${fontUrl(f)}" />`).join('\n')}
  <mj-attributes>
    <mj-all font-family="${esc(EB.FONTS[s.font] || EB.FONTS.Arial)}" />
  </mj-attributes>
  <mj-style>
    @media only screen and (max-width:479px){.eb-hide-mobile{display:none!important}}
    @media only screen and (min-width:480px){.eb-only-mobile{display:none!important}}
  </mj-style>
</mj-head>
<mj-body width="${s.width}px" background-color="${esc(s.bg)}">
${sections}
</mj-body>
</mjml>`;
  }

  /* ---------- Plain text ---------- */
  function toText(doc) {
    const parts = [];
    if (doc.settings.preheader) parts.push(doc.settings.preheader);
    doc.sections.forEach((s) => {
      if (s.style.hideDesktop) return; // mobile-only duplicates are skipped
      s.columns.forEach((c) => c.widgets.forEach((w) => {
        if (!w.props.hideDesktop) parts.push(EB.WIDGETS[w.type].text(w.props));
      }));
    });
    return parts.map((t) => String(t || '').trim()).filter(Boolean).join('\n\n') + '\n';
  }

  /* ---------- Deliverability checks ---------- */
  function lint(doc) {
    const html = minify(toHtml(doc));
    const kb = new Blob([html]).size / 1024;
    const widgets = doc.sections.flatMap((s) => s.columns.flatMap((c) => c.widgets));
    const out = [];
    out.push(kb > 102 ? ['warn', `HTML is ${kb.toFixed(0)} KB. Gmail clips messages over 102 KB.`] : ['ok', `HTML size ${kb.toFixed(1)} KB (Gmail clips at 102 KB).`]);
    if (/(src|background)="data:image/.test(html)) out.push(['warn', 'Uploaded (Base64) images are blocked by Gmail and Outlook. Host them and use https URLs.']);
    if (html.includes('placehold.co')) out.push(['warn', 'Placeholder images are still in the design.']);
    if (/href="(#|)"/.test(html)) out.push(['warn', 'Some links still point to "#".']);
    if (widgets.some((w) => w.type === 'image' && !w.props.alt.trim())) out.push(['warn', 'An image has no alt text.']);
    if (!doc.settings.preheader) out.push(['warn', 'No preheader text (set it in Global Settings).']);
    out.push(widgets.some((w) => w.type === 'footer') || /unsubscribe/i.test(html) ? ['ok', 'Unsubscribe link found.'] : ['warn', 'No unsubscribe link. Marketing email needs one.']);
    return out;
  }

  EB.compile = { widget, section, toHtml, toMjml, toText, minify, prettify, headCss, fontUrl, usedFonts, lint };
})();
