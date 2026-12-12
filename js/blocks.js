/* MailCraft — ready-made section blocks, plus "My Blocks" saved in this browser. */
(function () {
  'use strict';
  const EB = window.EB;
  const { sp } = EB;
  const S = EB.section, W = EB.widget;
  const KEY = 'mailcraft:blocks:v1';
  const one = (widgets, style) => S('1', style, [widgets]);
  const head = (text, o = {}) => W('heading', { text, align: 'center', fontSize: 22, ...o });
  const body = (html, o = {}) => W('text', { html: `<p>${html}</p>`, align: 'center', ...o });

  const B = [
    ['header', 'Header: logo + links', () => one([W('header')])],
    ['buttons', 'Button styles (6 designs)', () => S('3', { padding: sp(8) }, [
      [W('button', { btnText: 'Solid' }), W('button', { btnText: 'Pill solid', btnShape: 'pill' })],
      [W('button', { btnText: 'Outline', btnVariant: 'outline' }), W('button', { btnText: 'Pill outline', btnVariant: 'outline', btnShape: 'pill' })],
      [W('button', { btnText: 'Soft', btnVariant: 'soft' }), W('button', { btnText: 'Read more', btnVariant: 'link', btnIcon: '→' })],
    ])],
    ['hero', 'Hero: solid colour', () => one([W('hero')])],
    ['hero-img', 'Hero: background image', () => one([W('hero', { bgImage: 'https://placehold.co/1200x700/475569/475569/png', heroPad: 80 })])],
    ['split', 'Split: text + picture', () => S('60-40', { padding: sp(12, 8) }, [[head('Tell your story', { align: 'left' }), body('A few lines on the left, a picture on the right.', { align: 'left' }), W('button', { align: 'left' })], [W('image', { padding: sp(10) })]])],
    ['zigzag', 'Zig-zag rows', () => one([W('media'), W('media', { imgSide: 'right' })])],
    ['cards3', '3 feature cards', () => S('3', { padding: sp(8), colBg: '#f8fafc', colGap: 12, colRadius: 12 }, ['★', '⚡', '✓'].map((s) => [W('icon', { symbol: s }), head('Benefit', { fontSize: 17 }), body('One short line.', { fontSize: 13 })]))],
    ['products3', 'Product row (3)', () => S('3', { padding: sp(4) }, [1, 2, 3].map(() => [W('product', { fontSize: 13 })]))],
    ['sidebar', 'Content + sidebar', () => S('70-30', {}, [[head('Main story', { align: 'left' }), W('text')], [W('details', { items: 'Topic|News\nRead|3 min', margin: sp(10, 8), padding: sp(8, 10), fontSize: 12 })]])],
    ['stats', 'Stats band', () => one([W('stats', { accent: '#ffffff', color: '#cbd5e1' })], { bgColor: '#0f172a', padding: sp(20, 8) })],
    ['gallery', 'Photo grid', () => one([W('gallery')])],
    ['quote', 'Quote', () => one([W('testimonial')])],
    ['pricing', 'Two pricing plans', () => S('50-50', { padding: sp(8) }, [[W('pricing', { plan: 'Basic' })], [W('pricing')]])],
    ['cta', 'Call to action', () => one([head('Ready when you are', { color: '#ffffff' }), W('button', { btnBg: '#ffffff', btnColor: '#4338ca' })], { bgColor: '#4f46e5', padding: sp(28, 0) })],
    ['coupon', 'Offer + countdown', () => one([W('coupon'), W('countdown')])],
    ['order', 'Order recap', () => one([head('Your order', { align: 'left' }), W('order'), W('details')])],
    ['faq', 'FAQ', () => one([head('Questions'), W('faq')])],
    ['team', 'Team row', () => one([head('Meet the team'), W('team')])],
    ['footer', 'Footer + social', () => one([W('social'), W('footer')], { bgColor: '#f8fafc' })],
  ];

  const fresh = (section) => {
    const s = EB.clone(section);
    s.id = EB.uid();
    s.columns.forEach((c) => { c.id = EB.uid(); c.widgets.forEach((w) => (w.id = EB.uid())); });
    return s;
  };

  const read = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      return raw.map((b) => ({ name: String(b.name).slice(0, 60), section: EB.normalize({ sections: [b.section] }).sections[0] }));
    } catch (e) { return []; }
  };
  const write = (list) => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  };

  EB.blocks = {
    list: () => [
      ...read().map((b, i) => ({ id: 'my:' + i, name: b.name, mine: true, build: () => fresh(b.section) })),
      ...B.map(([id, name, build]) => ({ id, name, build })),
    ],
    make: (id) => EB.blocks.list().find((b) => b.id === id).build(),
    save: (name, section) => write([...read(), { name, section }]),
    remove: (id) => write(read().filter((_, i) => 'my:' + i !== id)),
  };
})();
