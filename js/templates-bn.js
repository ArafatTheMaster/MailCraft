/* MailCraft — বাংলা templates for local businesses. All business names are fictional samples. */
(function () {
  'use strict';
  const EB = window.EB;
  const { sp } = EB;
  const S = EB.section, W = EB.widget, D = EB.newDoc;
  const CAT = 'বাংলা';

  const pic = (w, h, label, bg, fg) => `https://placehold.co/${w}x${h}/${bg}/${fg}/png?text=${encodeURIComponent(label)}`;
  const one = (widgets, style) => S('1', style, [widgets]);
  const h = (text, o = {}) => W('heading', { text, align: 'center', fontSize: 24, lineHeight: 1.45, ...o });
  const t = (html, o = {}) => W('text', { html: `<p>${html}</p>`, align: 'center', lineHeight: 1.7, ...o });
  const btn = (btnText, color) => W('button', { btnText, btnBg: color, hoverBg: color, btnWidth: 220, padding: sp(14, 24) });
  const header = (brand, accent) => one([W('header', { brand, accent, links: 'হোম|#\nঅফার|#\nযোগাযোগ|#' })]);
  const hero = (o) => one([W('hero', { fontSize: 32, ...o })]);
  const product = (title, price, oldPrice, color) => W('product', { title, price, oldPrice, desc: '', btnText: 'অর্ডার করুন', btnBg: color, hoverBg: color, priceColor: color, src: pic(500, 500, title, 'f1f5f9', '475569'), alt: title });
  const foot = (company) => one([W('footer', { company, address: 'আপনার ঠিকানা, ঢাকা', note: 'আমাদের আপডেটে সাবস্ক্রাইব করায় আপনি এই ইমেইল পেয়েছেন।', unsubText: 'আনসাবস্ক্রাইব' })], { bgColor: '#f8fafc' });

  const add = (id, name, desc, accent, bg, sections) =>
    EB.TEMPLATES.splice(EB.TEMPLATES.length - 1, 0, { cat: CAT, id, name, desc, build: () => D({ title: name, preheader: desc, linkColor: accent, font: 'Hind Siliguri', bg }, sections()) });

  add('bn-eid', 'ঈদ অফার', 'ঈদের কেনাকাটায় বিশেষ ছাড়।', '#047857', '#064e3b', () => [
    header('নকশী ঘর', '#047857'),
    hero({ eyebrow: 'ঈদ মোবারক', title: 'ঈদের খুশিতে\n৩০% পর্যন্ত ছাড়', subtitle: 'পাঞ্জাবি, শাড়ি ও বাচ্চাদের পোশাক', btnText: 'কেনাকাটা শুরু করুন', bgFill: '#065f46', accent: '#fde68a' }),
    one([W('coupon', { label: 'চেকআউটে কোডটি ব্যবহার করুন', code: 'EID30', note: 'চাঁদ রাত পর্যন্ত', accent: '#047857', fill: '#ecfdf5' })], { padding: sp(12, 0) }),
    S('50-50', { padding: sp(4, 10) }, [[product('পাঞ্জাবি', '৳১,৪৫০', '৳১,৯৫০', '#047857')], [product('জামদানি শাড়ি', '৳৪,২০০', '৳৫,৫০০', '#047857')]]),
    foot('নকশী ঘর'),
  ]);
  add('bn-boishakh', 'পহেলা বৈশাখ', 'শুভ নববর্ষ, বৈশাখী আয়োজন।', '#c81e1e', '#fef3c7', () => [
    header('রঙমহল', '#c81e1e'),
    hero({ eyebrow: 'শুভ নববর্ষ', title: 'বৈশাখী আয়োজন', subtitle: 'লাল-সাদায় সাজুক নতুন বছর', btnText: 'কালেকশন দেখুন', bgFill: '#c81e1e', accent: '#fef3c7' }),
    one([W('gallery', { perRow: 3, items: ['শাড়ি', 'পাঞ্জাবি', 'গয়না'].map((n) => `${pic(360, 440, n, 'fee2e2', '991b1b')}|${n}|#`).join('\n') })], { padding: sp(12, 0) }),
    one([W('countdown', { label: 'অফার শেষ হতে বাকি', units: 'দিন|ঘণ্টা|মিনিট|সেকেন্ড', boxBg: '#c81e1e' }), btn('এখনই অর্ডার করুন', '#c81e1e')], { padding: sp(8, 0, 20) }),
    foot('রঙমহল'),
  ]);
  add('bn-order', 'অর্ডার কনফার্মেশন', 'আপনার অর্ডারটি নিশ্চিত হয়েছে।', '#db2777', '#fdf2f8', () => [
    header('দেশি বাজার', '#be185d'),
    one([W('icon', { symbol: '✓', iconBg: '#dcfce7', iconColor: '#15803d', iconSize: 64, iconRadius: 32 }), h('ধন্যবাদ, {{first_name}}!'), t('আপনার অর্ডার <b>#{{order_id}}</b> নিশ্চিত হয়েছে।'),
      W('steps', { items: 'অর্ডার|গ্রহণ করা হয়েছে\nপ্যাকিং|চলছে\nডেলিভারি|২-৩ দিনে', done: 1, accent: '#be185d' })], { padding: sp(20, 0) }),
    one([W('order', { headings: 'পণ্য|পরিমাণ|দাম', items: 'সুন্দরবনের মধু|১|৳৬৫০\nঘানি ভাঙা সরিষার তেল|২|৳৫৮০', extras: 'ডেলিভারি চার্জ|৳৬০', totalLabel: 'সর্বমোট', total: '৳১,২৯০' }),
      W('details', { items: 'পেমেন্ট|বিকাশ / ক্যাশ অন ডেলিভারি\nঠিকানা|{{shipping_address}}\nহেল্পলাইন|০১XXX-XXXXXX' }), btn('অর্ডার ট্র্যাক করুন', '#be185d')], { padding: sp(0, 0, 16) }),
    foot('দেশি বাজার'),
  ]);
  add('bn-admission', 'ভর্তি বিজ্ঞপ্তি', 'নতুন ব্যাচে ভর্তি চলছে।', '#1d4ed8', '#dbeafe', () => [
    header('আলোর পথ একাডেমি', '#1e40af'),
    hero({ eyebrow: 'ভর্তি চলছে', title: 'স্কিল শিখুন,\nক্যারিয়ার গড়ুন', subtitle: 'অনলাইন ও অফলাইন ব্যাচ', btnText: 'রেজিস্ট্রেশন করুন', bgFill: '#1e40af', accent: '#bfdbfe' }),
    S('3', { padding: sp(10, 6), colBg: '#eff6ff', colGap: 10, colRadius: 10 }, [['গ্রাফিক ডিজাইন', '৳৮,০০০'], ['ওয়েব ডেভেলপমেন্ট', '৳১২,০০০'], ['ডিজিটাল মার্কেটিং', '৳৭,০০০']].map(([n, p]) => [h(n, { fontSize: 16 }), t(`<b>${p}</b><br>৩ মাসের কোর্স`, { fontSize: 14 })])),
    one([W('features', { items: '✓|লাইভ ক্লাস|সপ্তাহে তিন দিন।\n✓|প্র্যাকটিস প্রজেক্ট|হাতে-কলমে শেখা।\n✓|রেকর্ডিং|ক্লাস পরে আবার দেখা যাবে।', accent: '#1d4ed8', iconBg: '#dbeafe' }),
      W('alert', { title: 'আসন সীমিত', body: 'ভর্তির শেষ তারিখের আগে রেজিস্ট্রেশন করুন।', tone: 'warning' })], { padding: sp(8, 0, 16) }),
    foot('আলোর পথ একাডেমি'),
  ]);
  add('bn-restaurant', 'রেস্টুরেন্ট অফার', 'এই সপ্তাহের বিশেষ মেনু।', '#b45309', '#1c1917', () => [
    header('ভোজন বিলাস', '#92400e'),
    one([W('image', { src: pic(1200, 600, 'কাচ্চি বিরিয়ানি', 'fde68a', '78350f'), alt: 'কাচ্চি বিরিয়ানি', padding: sp(0) }), h('এই সপ্তাহের বিশেষ আয়োজন', { fontSize: 26, padding: sp(20, 24, 4) }), t('পরিবার নিয়ে আসুন, উপভোগ করুন ঘরোয়া স্বাদ।')], { padding: sp(0, 0, 8) }),
    one([W('details', { items: 'কাচ্চি বিরিয়ানি|৳৩৮০\nবিফ তেহারি|৳২৬০\nবোরহানি|৳৮০\nফিরনি|৳৯০', fontSize: 16 })]),
    one([W('coupon', { label: 'শুক্র ও শনিবার', code: 'FAMILY15', note: '১৫% ছাড়, চারজন বা বেশি হলে', accent: '#b45309', fill: '#fffbeb' }), W('buttons', { btnText: 'টেবিল বুক করুন', btnBg: '#b45309', hoverBg: '#92400e', btn2Text: 'মেনু দেখুন' })], { padding: sp(0, 0, 20) }),
    foot('ভোজন বিলাস'),
  ]);

  EB.CATEGORIES.push(CAT);
})();
