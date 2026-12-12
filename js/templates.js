/* MailCraft — template library: 25 designs in 5 categories, plus a blank canvas. All brands are fictional. */
(function () {
  'use strict';
  const EB = window.EB;
  const { sp } = EB;
  const S = EB.section, W = EB.widget, D = EB.newDoc;

  const pic = (w, h, label, bg = 'e2e8f0', fg = '475569') => `https://placehold.co/${w}x${h}/${bg}/${fg}/png?text=${encodeURIComponent(label)}`;
  const one = (widgets, style) => S('1', style, [widgets]);
  const h = (text, o = {}) => W('heading', { text, align: 'center', fontSize: 26, ...o });
  const t = (html, o = {}) => W('text', { html: `<p>${html}</p>`, align: 'center', ...o });
  const btn = (btnText, color = '#4f46e5', o = {}) => W('button', { btnText, btnBg: color, hoverBg: color, padding: sp(14, 24), ...o });
  const img = (w, hgt, label, bg, fg, o = {}) => W('image', { src: pic(w, hgt, label, bg, fg), alt: label, ...o });
  const header = (brand, accent, o = {}, style) => one([W('header', { brand, accent, links: 'Home|#\nBlog|#\nHelp|#', ...o })], style);
  const hero = (o) => one([W('hero', o)]);
  const space = (height = 16) => W('spacer', { height });
  const product = (title, price, color, o = {}) => W('product', { title, price, oldPrice: '', desc: '', src: pic(500, 500, title), alt: title, btnBg: color, hoverBg: color, priceColor: color, ...o });
  const foot = (company, o = {}) => one([W('social', { brand: false, iconBg: '#94a3b8', padding: sp(20, 24, 0) }), W('footer', { company, ...o })], { bgColor: '#f8fafc' });
  /** Footer for transactional mail: no social row, no unsubscribe wording. */
  const txFoot = (company) => one([W('footer', { company, note: 'You are receiving this because of activity on your account.', unsubText: 'Email preferences', unsubUrl: '{{preferences_url}}' })], { bgColor: '#f8fafc' });
  const cards = (layout, cols, o = {}) => S(layout, { padding: sp(8), colBg: '#f8fafc', colGap: 12, colRadius: 12, ...o }, cols);

  const list = [];
  const add = (cat, id, name, desc, accent, settings, sections) =>
    list.push({ cat, id, name, desc, build: () => D({ title: name, preheader: desc, linkColor: accent, ...settings }, sections()) });

  /* ===================== SaaS ===================== */
  add('SaaS', 'saas', 'SaaS Welcome', 'Your workspace is ready. Here is how to start.', '#4f46e5', { font: 'Inter', bg: '#eef2ff' }, () => [
    header('◆ ORBIT', '#4f46e5'),
    hero({ eyebrow: 'WELCOME', title: 'Good to have you, {{first_name}}', subtitle: 'Three short steps and your team is up and running.', btnText: 'Open your dashboard', bgFill: '#4f46e5' }),
    cards('3', [['✉', 'Invite', 'Bring your team in with one link.'], ['⚙', 'Connect', 'Plug in the tools you already use.'], ['⚡', 'Ship', 'Launch your first project today.']]
      .map(([i, a, b]) => [W('icon', { symbol: i }), h(a, { fontSize: 18 }), t(b, { fontSize: 13, padding: sp(2, 10, 14) })])),
    one([W('testimonial')]),
    foot('Orbit Labs'),
  ]);
  add('SaaS', 'saas-upgrade', 'Plan Upgrade', 'Compare plans and unlock more.', '#7c3aed', { font: 'Inter', bg: '#f5f3ff' }, () => [
    header('● NIMBUS', '#7c3aed'),
    one([h('Ready for more?', { fontSize: 32 }), t('Choose the plan that fits how you work.')], { padding: sp(16, 0) }),
    S('50-50', { padding: sp(8) }, [
      [W('pricing', { plan: 'Starter', price: '$9', accent: '#64748b', btnBg: '#64748b', hoverBg: '#475569', features: '3 projects\nEmail support\nBasic analytics' })],
      [W('pricing', { plan: 'Pro', accent: '#7c3aed', btnBg: '#7c3aed', hoverBg: '#6d28d9', borderColor: '#7c3aed' })],
    ]),
    one([W('faq'), space()]),
    foot('Nimbus Software'),
  ]);
  add('SaaS', 'saas-feature', 'Feature Announcement', 'Meet automations: less busywork.', '#0284c7', { font: 'Inter', bg: '#f0f9ff' }, () => [
    header('▲ FLOWDECK', '#0284c7'),
    hero({ eyebrow: 'NOW AVAILABLE', title: 'Automations are here', subtitle: 'Set a rule once and let Flowdeck do the repeat work.', btnText: 'Try it now', bgFill: '#0c4a6e', accent: '#7dd3fc' }),
    one([
      W('media', { eyebrow: 'TRIGGERS', title: 'Start from any event', body: 'A new form, a status change or a date can start a workflow.', src: pic(520, 420, 'Triggers', 'e0f2fe', '0369a1'), btnText: '', accent: '#0284c7' }),
      W('media', { eyebrow: 'ACTIONS', title: 'Chain the next steps', body: 'Assign owners, post updates and send reminders.', imgSide: 'right', src: pic(520, 420, 'Actions', 'e0f2fe', '0369a1'), btnText: '', accent: '#0284c7' }),
    ], { padding: sp(16, 0) }),
    one([W('video', { src: pic(1100, 620, '2 minute tour', '0c4a6e', 'ffffff') }), btn('Read the guide', '#0284c7')]),
    foot('Flowdeck'),
  ]);
  add('SaaS', 'saas-report', 'Monthly Usage Report', 'Your numbers for last month.', '#0f766e', { font: 'Inter', bg: '#ecfeff' }, () => [
    header('▣ PULSEBOARD', '#0f766e'),
    one([h('Your month in numbers', { align: 'left' }), t('Hi {{first_name}}, here is how your workspace did.', { align: 'left' })]),
    cards('3', [[W('stats', { items: '1,284|Tasks closed', accent: '#0f766e' })], [W('stats', { items: '+18%|vs last month', accent: '#16a34a' })], [W('stats', { items: '36h|Time saved', accent: '#0f766e' })]]),
    one([h('Plan usage', { align: 'left', fontSize: 18 }), W('progress', { items: 'Storage|72\nSeats|90\nAutomation runs|41', accent: '#0f766e' }), W('alert', { tone: 'warning', title: 'Seats almost full', body: '9 of 10 seats are in use.', padding: sp(8, 24) }), btn('View full report', '#0f766e')]),
    foot('Pulseboard'),
  ]);
  add('SaaS', 'saas-trial', 'Trial Ending Soon', 'Keep your work: your trial ends in 3 days.', '#ea580c', { font: 'Poppins', bg: '#fff7ed' }, () => [
    header('✦ SPARKLY', '#ea580c'),
    one([h('Your trial ends soon', { fontSize: 30 }), t('Keep your projects, history and integrations by upgrading.'), W('countdown', { label: 'Time left', boxBg: '#7c2d12' })], { padding: sp(16, 0) }),
    S('60-40', { padding: sp(8) }, [
      [W('features', { items: '✓|Keep everything|All projects stay as they are.\n✓|More power|Unlimited automations.\n✓|Priority help|Replies within a day.', accent: '#ea580c', iconBg: '#ffedd5' })],
      [W('coupon', { label: 'First 3 months', code: 'STAY30', note: '30% off', accent: '#ea580c', fill: '#fff7ed', fontSize: 22, padding: sp(12, 8) })],
    ]),
    one([btn('Upgrade now', '#ea580c', { btnFull: true })]),
    foot('Sparkly'),
  ]);

  /* ===================== E-commerce ===================== */
  add('E-commerce', 'promo', 'Flash Sale', 'Up to 40% off, this weekend only.', '#b45309', { font: 'Poppins', bg: '#f5f5f4' }, () => [
    one([W('menu', { items: 'New|#\nWomen|#\nMen|#\nSale|#', color: '#ffffff', padding: sp(14) })], { bgColor: '#111827' }),
    one([img(1200, 560, 'FLASH SALE -40%', 'f59e0b', '111827', { padding: sp(0) }), h('This weekend only'), t('Our best sellers, up to 40% off.'), W('countdown', { boxBg: '#111827' })], { padding: sp(0, 0, 16) }),
    S('50-50', { padding: sp(0, 12, 12) }, [[product('Canvas Tote', '$32', '#111827', { oldPrice: '$48' })], [product('Everyday Cap', '$18', '#111827', { oldPrice: '$28' })]]),
    foot('Northside Supply Co.'),
  ]);
  add('E-commerce', 'ecom-cart', 'Abandoned Cart', 'You left something behind.', '#be123c', { font: 'Lato', bg: '#fff1f2' }, () => [
    header('MAISON ROWE', '#be123c'),
    one([h('Still thinking it over?', { fontFamily: 'Playfair Display', fontSize: 32 }), t('Your cart is saved. Pick up where you left off.')], { padding: sp(16, 0) }),
    one([W('media', { src: pic(500, 500, 'Linen Shirt', 'ffe4e6', '9f1239'), title: 'Relaxed Linen Shirt', body: 'Size M · Sand\n$68.00', btnText: 'Return to cart', btnBg: '#be123c', hoverBg: '#9f1239', imgPct: 40 }),
      W('order', { items: 'Relaxed Linen Shirt|1|$68.00', extras: 'Shipping|Free', total: '$68.00' }),
      W('coupon', { label: 'A little nudge', code: 'COMEBACK10', note: '10% off for 48 hours', accent: '#be123c', fill: '#fff1f2' })]),
    one([W('features', { items: '✓|Free returns|30 days to change your mind.\n✓|Secure checkout|Your details stay protected.', accent: '#be123c', iconBg: '#ffe4e6' })]),
    foot('Maison Rowe'),
  ]);
  add('E-commerce', 'ecom-lookbook', 'New Arrivals Lookbook', 'The spring collection has landed.', '#44403c', { font: 'Montserrat', bg: '#e7e5e4', textColor: '#292524' }, () => [
    header('ATELIER NOOR', '#292524', { links: 'New|#\nEdit|#\nStores|#' }),
    hero({ eyebrow: 'SPRING EDIT', title: 'Light layers,\nsoft colour', subtitle: '', btnText: 'Shop the edit', bgImage: pic(1200, 800, ' ', 'a8a29e', 'a8a29e'), bgFill: '#78716c', accent: '#f5f5f4', heroPad: 90 }),
    one([W('gallery', { items: ['Coats', 'Knitwear', 'Denim', 'Bags'].map((n) => `${pic(500, 600, n, 'd6d3d1', '44403c')}|${n}|#`).join('\n') })], { padding: sp(12, 0) }),
    S('3', { padding: sp(4) }, [[product('Trench', '$180', '#292524', { btnText: 'View', fontSize: 13 })], [product('Knit Top', '$64', '#292524', { btnText: 'View', fontSize: 13 })], [product('Mini Bag', '$95', '#292524', { btnText: 'View', fontSize: 13 })]]),
    foot('Atelier Noor'),
  ]);
  add('E-commerce', 'ecom-launch', 'Product Launch', 'Introducing the Aero One headphones.', '#22d3ee', { font: 'Roboto', bg: '#020617', contentBg: '#0f172a', textColor: '#e2e8f0' }, () => [
    header('AERO', '#22d3ee', { color: '#e2e8f0' }),
    one([t('INTRODUCING', { color: '#22d3ee', letterSpacing: 4, fontSize: 12 }), h('Aero One', { fontSize: 46 }), img(1100, 700, 'Aero One', '1e293b', '22d3ee'), btn('Pre-order — $199', '#0891b2', { btnRadius: 30 })], { padding: sp(20, 0) }),
    one([W('stats', { items: '40h|Battery\n250g|Weight\n-32dB|Noise cut', accent: '#22d3ee', color: '#94a3b8' })], { bgColor: '#111c33', padding: sp(16, 8) }),
    one([W('media', { src: pic(500, 400, 'Comfort', '1e293b', '22d3ee'), title: 'Made for long days', body: 'Memory foam cushions and a light frame.', btnText: '' }),
      W('media', { src: pic(500, 400, 'Sound', '1e293b', '22d3ee'), title: 'Tuned with care', body: 'Clear mids and deep, controlled bass.', imgSide: 'right', btnText: '' })], { padding: sp(16, 0) }),
    one([W('footer', { company: 'Aero Audio', color: '#94a3b8' })]),
  ]);
  add('E-commerce', 'ecom-review', 'Review Request', 'How is your new gear?', '#16a34a', { font: 'Open Sans', bg: '#f0fdf4' }, () => [
    header('TRAILHEAD', '#166534'),
    one([h('How is it going?', { fontSize: 30 }), t('You picked up the Ridge Backpack two weeks ago. Tell us what you think.'), img(700, 500, 'Ridge Backpack', 'dcfce7', '166534', { imgWidth: 60, imgRadius: 12 }), W('rating', { question: 'Tap a star to rate it' })], { padding: sp(16, 0, 24) }),
    one([h('You might also like', { fontSize: 18 })]),
    S('3', { padding: sp(4, 4, 16) }, [['Bottle', '$22'], ['Rain Cover', '$18'], ['Headlamp', '$34']].map(([n, p]) => [product(n, p, '#166534', { btnText: 'Shop', fontSize: 13 })])),
    foot('Trailhead Outfitters'),
  ]);

  /* ===================== Corporate ===================== */
  add('Corporate', 'newsletter', 'Company Newsletter', 'Three stories worth your coffee.', '#0f766e', { font: 'Georgia', bg: '#f0fdfa' }, () => [
    one([h('The Weekly Brief', { fontFamily: 'Playfair Display', color: '#0f766e', fontSize: 34 }), t('Issue 24 · News from across the company', { fontSize: 13 }), W('divider', { lineColor: '#0f766e', thickness: 2 })], { padding: sp(16, 0, 0) }),
    one([img(1104, 540, 'Lead story', 'ccfbf1', '0f766e'), h('Why small teams move faster', { align: 'left', fontSize: 22 }), t('Fewer handoffs and a clear owner for each decision. <a href="#">Read the story →</a>', { align: 'left' }), W('divider')]),
    S('30-70', {}, [[img(300, 300, 'Story 2')], [h('A better way to take notes', { align: 'left', fontSize: 17 }), t('Write less, link more. <a href="#">Read →</a>', { align: 'left', fontSize: 14 })]]),
    S('70-30', { padding: sp(0, 0, 16) }, [[h('Office move: what to expect', { align: 'left', fontSize: 17 }), t('Dates, desks and a packing checklist. <a href="#">Read →</a>', { align: 'left', fontSize: 14 })], [img(300, 300, 'Story 3')]]),
    foot('Harbor & Co.'),
  ]);
  add('Corporate', 'event', 'Annual Summit Invite', 'Save your seat for a day of talks.', '#db2777', { font: 'Montserrat', bg: '#1e1b4b' }, () => [
    hero({ eyebrow: 'YOU ARE INVITED', title: 'Annual Summit', subtitle: 'Thursday, 18 March · 10:00 · Online and in person', btnText: 'Save my seat', btnBg: '#ec4899', btnColor: '#ffffff', hoverBg: '#db2777', hoverColor: '#ffffff', btnRadius: 30, accent: '#f9a8d4' }),
    one([h('The agenda', { fontSize: 20 }), W('steps', { layout: 'vertical', done: 4, accent: '#312e81', items: '10:00 Opening|Where we are heading\n11:00 Panels|Customers and product\n14:00 Workshops|Small group sessions\n17:00 Dinner|Meet the team' })], { padding: sp(16, 0) }),
    one([h('Speakers', { fontSize: 20 }), W('team'), W('countdown', { label: 'Doors open in', boxBg: '#312e81' })], { bgColor: '#faf5ff', padding: sp(16, 0) }),
    foot('Summit Group'),
  ]);
  add('Corporate', 'corp-report', 'Quarterly Report', 'Highlights from the third quarter.', '#1d4ed8', { font: 'Lato', bg: '#e2e8f0' }, () => [
    header('MERIDIAN GROUP', '#1e3a8a'),
    hero({ eyebrow: 'Q3 REVIEW', title: 'A steady quarter', subtitle: 'Growth in all three regions.', btnText: '', bgFill: '#1e3a8a', align: 'left', accent: '#93c5fd' }),
    one([W('stats', { items: '$4.2M|Revenue\n312|New clients\n96%|Retention', accent: '#1d4ed8' })], { padding: sp(16, 8) }),
    one([h('Progress to annual goals', { align: 'left', fontSize: 18 }), W('progress', { items: 'Revenue|78\nHiring|64\nSustainability|85', accent: '#1d4ed8' })]),
    one([W('testimonial', { quote: 'The team delivered with focus. Thank you for a strong quarter.', author: 'Nadia Rahman', role: 'Chief Executive', stars: 0, avatar: pic(96, 96, 'NR') }), btn('Download the full report', '#1d4ed8')]),
    foot('Meridian Group'),
  ]);
  add('Corporate', 'corp-team', 'Welcome New Colleagues', 'Meet the people joining us this month.', '#c2410c', { font: 'Open Sans', bg: '#fef3c7' }, () => [
    header('BRIGHTWORKS', '#c2410c', { links: 'Intranet|#\nDirectory|#' }),
    one([h('Say hello!', { fontSize: 34 }), t('Four new colleagues join us this month.')], { padding: sp(16, 0) }),
    cards('50-50', [[W('team', { perRow: 1, items: `${pic(160, 160, 'TA')}|Tanvir Ahmed|Finance` })], [W('team', { perRow: 1, items: `${pic(160, 160, 'SJ')}|Sara Jones|Marketing` })]]),
    cards('50-50', [[W('team', { perRow: 1, items: `${pic(160, 160, 'LP')}|Luis Perez|Engineering` })], [W('team', { perRow: 1, items: `${pic(160, 160, 'IH')}|Ishrat Hossain|Design` })]]),
    one([W('alert', { tone: 'success', title: 'Welcome lunch', body: 'Wednesday at 1pm in the common room.' }), btn('Add to calendar', '#c2410c')], { padding: sp(8, 0, 16) }),
    txFoot('Brightworks'),
  ]);
  add('Corporate', 'corp-announce', 'Policy Announcement', 'Changes to our hybrid work policy.', '#334155', { font: 'Arial', bg: '#f1f5f9' }, () => [
    one([W('divider', { lineColor: '#334155', thickness: 6, padding: sp(0) })]),
    header('KESTREL LEGAL', '#0f172a', { links: '' }),
    one([h('An update on hybrid work', { align: 'left' }), t('Dear colleagues, from next month the following arrangements apply.', { align: 'left' }),
      W('details', { items: 'Starts|1st of next month\nOffice days|Tuesday and Thursday\nApplies to|All full-time staff' }),
      W('alert', { tone: 'info', title: 'Action needed', body: 'Confirm your preferred days by Friday.' }),
      W('faq', { items: 'Can I swap days?|Yes, agree it with your manager.\nWhat about travel weeks?|Travel counts as office time.' }),
      W('buttons', { btnText: 'Confirm my days', btnBg: '#334155', hoverBg: '#1e293b', btn2Text: 'Read the policy' })], { padding: sp(8, 0, 20) }),
    txFoot('Kestrel Legal'),
  ]);

  /* ===================== Transactional ===================== */
  add('Transactional', 'invoice', 'Invoice / Receipt', 'Thanks for your order. Receipt inside.', '#059669', { font: 'Arial', bg: '#f1f5f9' }, () => [
    header('ACME STORE', '#059669', { links: 'Account|#' }),
    one([W('divider', { padding: sp(0, 24) }), h('Thanks for your order', { align: 'left' }), t('Order <b>#{{order_id}}</b> is confirmed.', { align: 'left' })]),
    S('50-50', {}, [[t('<b>Billed to</b><br>{{customer_name}}<br>{{customer_email}}', { align: 'left', fontSize: 14 })], [t('<b>Payment</b><br>Card ending 4242<br>Paid in full', { align: 'left', fontSize: 14 })]]),
    one([W('order'), btn('View order', '#059669')], { padding: sp(8, 0, 16) }),
    txFoot('Acme Store'),
  ]);
  add('Transactional', 'tx-shipped', 'Order Shipped', 'Your parcel is on the way.', '#2563eb', { font: 'Roboto', bg: '#eff6ff' }, () => [
    header('PARCELLY', '#2563eb', { links: 'Help|#' }),
    one([W('icon', { symbol: '➜', iconBg: '#dbeafe', iconColor: '#2563eb', iconSize: 72, iconRadius: 36 }), h('Your order is on its way'), t('Arriving <b>{{delivery_date}}</b>.'), W('steps', { accent: '#2563eb' }), btn('Track parcel', '#2563eb')], { padding: sp(20, 0) }),
    one([W('details', { items: 'Order|#{{order_id}}\nCourier|{{courier}}\nTracking|{{tracking_number}}\nShip to|{{shipping_address}}' })]),
    one([W('order', { items: 'Desk Lamp|1|$45.00\nNotebook|3|$18.00', extras: '', total: '$63.00' })], { padding: sp(0, 0, 16) }),
    txFoot('Parcelly'),
  ]);
  add('Transactional', 'tx-reset', 'Password Reset', 'Reset your password. Link expires in 1 hour.', '#4f46e5', { font: 'Inter', bg: '#f8fafc', width: 520 }, () => [
    one([space(8), W('icon', { symbol: '⚙', iconSize: 64, iconRadius: 32 }), h('Reset your password'), t('We received a request to reset the password for {{email}}.'), btn('Choose a new password', '#4f46e5'),
      t('This link expires in 1 hour.', { fontSize: 13, color: '#64748b' }), W('divider'),
      t('Button not working? Paste this into your browser:<br><a href="{{reset_url}}">{{reset_url}}</a>', { fontSize: 12 }),
      W('alert', { tone: 'warning', title: 'Did not ask for this?', body: 'Ignore this email. Your password will not change.' }), space(8)], { radius: 12, margin: sp(24, 0, 0) }),
    one([W('footer', { company: 'Keystone', note: 'Security message for your account.', unsubText: 'Help centre', unsubUrl: '{{help_url}}' })], { bgColor: '#f8fafc' }),
  ]);
  add('Transactional', 'tx-otp', 'Verification Code', 'Your sign-in code is inside.', '#0f172a', { font: 'Arial', bg: '#0f172a', width: 480 }, () => [
    one([t('◆ VAULTLINE', { fontWeight: '700', letterSpacing: 3, color: '#6366f1' }), h('Your sign-in code', { fontSize: 22 }), W('otp', { code: '{{otp_code}}' }),
      W('details', { items: 'Device|{{device}}\nLocation|{{location}}\nTime|{{time}}' }),
      t('Never share this code. We will not ask you for it.', { fontSize: 13, color: '#64748b' })], { padding: sp(28, 0), radius: 16, margin: sp(32, 0, 0) }),
    one([W('footer', { company: 'Vaultline', note: 'Automated security message.', color: '#94a3b8', unsubText: 'Secure my account', unsubUrl: '{{secure_url}}' })], { bgColor: '#0f172a' }),
  ]);
  add('Transactional', 'tx-booking', 'Booking Confirmation', 'Your stay is confirmed.', '#a16207', { font: 'Lato', bg: '#fefce8' }, () => [
    header('THE JUNIPER HOTEL', '#713f12', { links: '' }),
    one([img(1200, 500, 'The Juniper', 'fde68a', '713f12', { padding: sp(0) }), h('You are all booked', { fontFamily: 'Playfair Display', fontSize: 32 }), t('We look forward to hosting you, {{guest_name}}.')], { padding: sp(0, 0, 8) }),
    cards('50-50', [[t('CHECK-IN', { fontSize: 11, letterSpacing: 2 }), h('Fri 15 Jan', { fontSize: 20 }), t('From 14:00', { fontSize: 13 })], [t('CHECK-OUT', { fontSize: 11, letterSpacing: 2 }), h('Sun 17 Jan', { fontSize: 20 }), t('Until 11:00', { fontSize: 13 })]]),
    one([W('details', { items: 'Booking|#{{booking_id}}\nRoom|Garden King\nGuests|2\nPaid|$320.00' }), W('buttons', { btnText: 'Manage booking', btnBg: '#a16207', hoverBg: '#854d0e', btn2Text: 'Get directions' })], { padding: sp(0, 0, 20) }),
    txFoot('The Juniper Hotel'),
  ]);

  /* ===================== Promotional ===================== */
  add('Promotional', 'promo-black', 'Black Friday', 'Everything is marked down. One day only.', '#facc15', { font: 'Montserrat', bg: '#000000', contentBg: '#0a0a0a', textColor: '#fafafa' }, () => [
    one([t('BLACK FRIDAY', { color: '#facc15', letterSpacing: 8, fontWeight: '700' }), h('50% OFF', { fontSize: 68, color: '#facc15' }), h('EVERYTHING', { fontSize: 28 }), W('countdown', { label: 'Ends in', boxBg: '#facc15', numColor: '#000000' }), btn('Shop the sale', '#facc15', { btnColor: '#000000', hoverColor: '#000000', btnRadius: 0 })], { padding: sp(32, 0) }),
    S('50-50', { padding: sp(8), colBg: '#171717', colGap: 8 }, [[product('Smart Watch', '$99', '#facc15', { btnColor: '#000000', oldPrice: '$199' })], [product('Speaker', '$49', '#facc15', { btnColor: '#000000', oldPrice: '$99' })]]),
    one([W('footer', { company: 'Voltage', color: '#a3a3a3' })]),
  ]);
  add('Promotional', 'promo-season', 'Season Sale', 'Winter picks with a code inside.', '#b91c1c', { font: 'Poppins', bg: '#7f1d1d' }, () => [
    hero({ eyebrow: '✦ WINTER SALE ✦', title: 'Warm deals for\ncold days', subtitle: 'Up to 30% off cosy favourites.', btnText: 'Start shopping', bgFill: '#b91c1c', accent: '#fecaca' }),
    one([W('coupon', { code: 'WINTER30', accent: '#b91c1c', fill: '#fef2f2' })], { padding: sp(12, 0) }),
    one([W('gallery', { perRow: 3, items: ['Candles', 'Blankets', 'Mugs', 'Socks', 'Slippers', 'Lamps'].map((n) => `${pic(360, 360, n, 'fee2e2', '991b1b')}|${n}|#`).join('\n') })]),
    one([W('features', { items: '✓|Free gift wrap|On every order.\n✓|Fast delivery|Order by Friday.', accent: '#b91c1c', iconBg: '#fee2e2' })]),
    foot('Hearth & Home'),
  ]);
  add('Promotional', 'promo-referral', 'Referral Program', 'Give $20, get $20.', '#7c3aed', { font: 'Inter', bg: '#ede9fe' }, () => [
    header('COINNEST', '#6d28d9'),
    hero({ eyebrow: 'REFER A FRIEND', title: 'Give $20,\nget $20', subtitle: 'Everyone wins when you share.', btnText: 'Share your link', url: '{{referral_url}}', bgFill: '#6d28d9', accent: '#ddd6fe', heroPad: 56 }),
    one([h('How it works', { fontSize: 20 }), W('steps', { done: 3, accent: '#7c3aed', items: 'Share|Send your link\nJoin|Friend signs up\nEarn|You both get $20' })], { padding: sp(20, 0) }),
    one([W('coupon', { label: 'Your personal code', code: '{{referral_code}}', note: 'No limit on referrals', accent: '#7c3aed', fill: '#f5f3ff' }), W('social', { padding: sp(16) })]),
    one([W('footer', { company: 'Coinnest' })], { bgColor: '#f8fafc' }),
  ]);
  add('Promotional', 'promo-app', 'App Download', 'Our new app is ready for your phone.', '#0d9488', { font: 'Poppins', bg: '#ccfbf1' }, () => [
    header('MOVEWELL', '#0f766e', { links: '' }),
    S('60-40', { bgColor: '#0f766e', padding: sp(24, 8) }, [
      [h('Your coach, in your pocket', { align: 'left', color: '#ffffff', fontSize: 30 }), t('Short workouts that fit your day.', { align: 'left', color: '#ccfbf1' }), W('buttons', { btnText: 'App Store', url: '{{ios_url}}', btnBg: '#000000', hoverBg: '#111827', btn2Text: 'Google Play', url2: '{{android_url}}', btn2Bg: '#000000', btn2Color: '#ffffff', btnSize: 13, btnPadH: 14, align: 'left' })],
      [img(400, 760, 'App screen', '99f6e4', '134e4a', { imgWidth: 80 })],
    ]),
    one([W('features', { items: '⚡|10 minute plans|No gym needed.\n♥|Track progress|See your streak grow.\n★|Loved by members|Rated highly by early users.', accent: '#0d9488', iconBg: '#ccfbf1' })], { padding: sp(16, 0) }),
    foot('MoveWell'),
  ]);
  add('Promotional', 'promo-webinar', 'Webinar Registration', 'Free live session on email that converts.', '#2563eb', { font: 'Roboto', bg: '#dbeafe' }, () => [
    header('GROWTHLAB', '#1d4ed8'),
    hero({ eyebrow: 'FREE LIVE WEBINAR', title: 'Emails people\nactually open', subtitle: 'Tuesday · 7:00 PM · 45 minutes', btnText: 'Reserve your spot', bgFill: '#1e40af', accent: '#bfdbfe' }),
    S('25-75', { padding: sp(16, 8) }, [
      [W('team', { perRow: 1, items: `${pic(160, 160, 'FK')}|Farah Karim|Host` })],
      [h('What you will learn', { align: 'left', fontSize: 18 }), W('features', { items: '✓|Subject lines|Write ones that earn the open.\n✓|Layout|Design for thumbs first.\n✓|Timing|Send when it matters.' })],
    ]),
    one([W('countdown', { label: 'We go live in', boxBg: '#1e40af' }), W('logos', { items: 'TRUSTED BY\nBRAND ONE\nBRAND TWO\nBRAND THREE' }), btn('Save my seat', '#2563eb', { btnFull: true })], { padding: sp(8, 0, 16) }),
    foot('GrowthLab'),
  ]);

  list.push({ cat: 'Basic', id: 'blank', name: 'Blank Canvas', desc: 'Start from an empty canvas', build: () => D() });
  EB.TEMPLATES = list;
  EB.CATEGORIES = ['E-commerce', 'Corporate', 'SaaS', 'Transactional', 'Promotional'];
})();
