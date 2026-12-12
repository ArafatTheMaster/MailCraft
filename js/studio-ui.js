/* MailCraft Studio — dialogs. Uses the modal helper exposed by app.js (EB.ui). */
(function () {
  'use strict';
  const EB = window.EB;
  const { store, studio, esc } = EB;
  const $ = (s, el) => el.querySelector(s);
  const $$ = (s, el) => [...el.querySelectorAll(s)];
  const field = (id, label, type = 'text', value = '', ph = '') =>
    `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(value)}" placeholder="${esc(ph)}"></div>`;
  const open = (title, body, cls) => EB.ui.modal(title, body, cls);

  /** Apply a change to a copy of the doc as one undoable step. */
  const change = (fn) => {
    const doc = EB.clone(store.doc);
    const result = fn(doc);
    store.load(EB.normalize(doc));
    return result;
  };

  function menu() {
    const m = open('Studio', `<div class="studio-menu">
      <button type="button" data-go="brand"><b>Brand Kit</b><small>Put a client's colours, logo, font and footer on any template</small></button>
      <button type="button" data-go="projects"><b>Client Projects</b><small>Keep many emails, sorted by client</small></button>
      <button type="button" data-go="replace"><b>Find &amp; Replace</b><small>Change names, prices or links everywhere</small></button>
      <button type="button" data-go="package"><b>Sale / Delivery Package</b><small>ZIP with HTML, MJML, images, guide and licence</small></button>
    </div>`);
    const go = { brand, projects, replace, package: pack };
    $$('[data-go]', m).forEach((b) => b.addEventListener('click', () => go[b.dataset.go]()));
  }

  function brand(current = {}) {
    const saved = studio.brands.list();
    const m = open('Brand Kit',
      (saved.length ? `<div class="chips">${saved.map((b, i) => `<button type="button" data-i="${i}">${esc(b.name || 'Brand')}</button>`).join('')}</div>` : '<p class="note">Fill this in once per client, then reuse it.</p>') +
      field('b-name', 'Brand name', 'text', current.name || '') +
      `<div class="field"><label for="b-primary">Main colour</label><input id="b-primary" type="color" value="${esc(current.primary || '#4f46e5')}"></div>` +
      field('b-logo', 'Logo image URL (https)', 'text', current.logo || '') +
      field('b-website', 'Website (fills empty "#" links)', 'text', current.website || '', 'https://') +
      field('b-address', 'Postal address', 'text', current.address || '') +
      field('b-unsub', 'Unsubscribe URL or merge tag', 'text', current.unsubscribe || '', '{{unsubscribe_url}}') +
      `<div class="field"><label for="b-font">Font</label><select id="b-font"><option value="">Keep template font</option>${Object.keys(EB.FONTS).map((f) => `<option${current.font === f ? ' selected' : ''}>${f}</option>`).join('')}</select></div>` +
      `<div class="bar"><button type="button" class="btn primary" id="b-apply">Apply to this email</button><button type="button" class="btn" id="b-save">Save brand</button><button type="button" class="btn" id="b-delete">Delete</button></div>`);
    const read = () => ({
      name: $('#b-name', m).value.trim(), primary: $('#b-primary', m).value, logo: $('#b-logo', m).value.trim(),
      website: $('#b-website', m).value.trim(), address: $('#b-address', m).value.trim(),
      unsubscribe: $('#b-unsub', m).value.trim(), font: $('#b-font', m).value,
    });
    $$('[data-i]', m).forEach((c) => c.addEventListener('click', () => brand(saved[+c.dataset.i])));
    $('#b-apply', m).addEventListener('click', () => {
      const b = read();
      change((doc) => studio.applyBrand(doc, b));
      EB.ui.close();
      EB.toast('Brand applied. Undo if you want it back.');
    });
    $('#b-save', m).addEventListener('click', () => {
      const b = read();
      if (!b.name) return EB.toast('Give the brand a name first.');
      const ok = studio.brands.save([b, ...studio.brands.list().filter((x) => x.name !== b.name)]);
      if (!ok) return EB.toast('Could not save: browser storage is full or blocked.');
      brand(b);
      EB.toast('Brand saved');
    });
    $('#b-delete', m).addEventListener('click', () => {
      const name = read().name;
      if (!name || !confirm(`Delete the saved brand "${name}"?`)) return;
      studio.brands.save(studio.brands.list().filter((x) => x.name !== name));
      brand();
    });
  }

  function projects() {
    const list = studio.projects.list();
    const rows = [...list].sort((a, b) => String(a.client).localeCompare(String(b.client)));
    const m = open('Client Projects',
      `<p class="note">Stored in this browser only. Download a backup regularly.</p>` +
      field('p-client', 'Client', 'text') + field('p-name', 'Project name', 'text', store.doc.settings.title) +
      `<div class="bar"><button type="button" class="btn primary" id="p-add">Save current email</button><button type="button" class="btn" id="p-backup">Backup all</button><label class="btn">Restore<input type="file" id="p-restore" accept=".json" hidden></label></div>` +
      (rows.length ? rows.map((p) =>
        `<div class="project" data-id="${esc(p.id)}"><div><b>${esc(p.name)}</b><small>${esc(p.client || 'No client')} · ${esc(String(p.updated).slice(0, 10))}</small></div>` +
        `<span><button type="button" class="mini" data-act="open">Open</button><button type="button" class="mini" data-act="update" title="Overwrite with the current email">Update</button><button type="button" class="mini" data-act="delete" title="Delete">✕</button></span></div>`).join('')
        : '<p class="empty-note">No saved projects yet.</p>'), 'wide');
    const done = (ok, msg) => { projects(); EB.toast(ok ? msg : 'Could not save: browser storage is full or blocked.'); };
    $('#p-add', m).addEventListener('click', () => done(studio.projects.add($('#p-name', m).value.trim() || 'Untitled', $('#p-client', m).value.trim()), 'Project saved'));
    $('#p-backup', m).addEventListener('click', () => EB.download('mailcraft-backup.json', JSON.stringify({ projects: studio.projects.list(), brands: studio.brands.list() }), 'application/json'));
    $('#p-restore', m).addEventListener('change', async (e) => {
      try {
        const data = JSON.parse(await e.target.files[0].text());
        const incoming = data.projects.map((p) => ({ id: EB.uid(), name: String(p.name), client: String(p.client || ''), updated: String(p.updated), doc: EB.normalize(p.doc) }));
        const ok = studio.projects.save([...incoming, ...studio.projects.list()]);
        if (Array.isArray(data.brands)) studio.brands.save([...data.brands, ...studio.brands.list()]);
        done(ok, `Restored ${incoming.length} project(s)`);
      } catch (err) { EB.toast('That is not a MailCraft backup file.'); }
    });
    $$('.project', m).forEach((row) => row.addEventListener('click', (e) => {
      const act = e.target.dataset.act;
      if (!act) return;
      const all = studio.projects.list();
      const p = all.find((x) => x.id === row.dataset.id);
      if (act === 'open') {
        try { store.load(EB.normalize(p.doc)); EB.ui.close(); } catch (err) { EB.toast('This project is damaged.'); }
      } else if (act === 'update' && confirm(`Overwrite "${p.name}" with the current email?`)) {
        p.doc = EB.clone(store.doc);
        p.updated = new Date().toISOString();
        done(studio.projects.save(all), 'Updated');
      } else if (act === 'delete' && confirm(`Delete "${p.name}"?`)) done(studio.projects.save(all.filter((x) => x !== p)), 'Deleted');
    }));
  }

  function replace() {
    const m = open('Find & Replace',
      field('r-find', 'Find (case-sensitive)', 'text', '', '$') + field('r-with', 'Replace with', 'text', '', '৳') +
      `<button type="button" class="btn primary" id="r-go">Replace everywhere</button><h4>Empty links</h4>` +
      field('r-url', 'Send every "#" link to', 'text', '', 'https://') + `<button type="button" class="btn" id="r-links">Fill links</button>`);
    $('#r-go', m).addEventListener('click', () => {
      const n = change((doc) => studio.replaceText(doc, $('#r-find', m).value, $('#r-with', m).value));
      EB.toast(`Replaced ${n} occurrence(s)`);
    });
    $('#r-links', m).addEventListener('click', () => {
      const url = EB.url($('#r-url', m).value.trim());
      if (!url || url === '#') return EB.toast('Enter a URL first.');
      EB.toast(`Filled ${change((doc) => studio.fillLinks(doc, url))} link(s)`);
    });
  }

  function pack() {
    const cats = EB.CATEGORIES;
    const m = open('Sale / Delivery Package',
      `<div class="field"><label for="k-what">What to include</label><select id="k-what"><option value="current">The email on the canvas</option>${cats.map((c) => `<option value="${c}">Templates: ${c}</option>`).join('')}<option value="all">All library templates</option></select></div>` +
      `<div class="field"><label for="k-platform">Merge tags for</label><select id="k-platform">${Object.entries(studio.PLATFORMS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></div>` +
      field('k-seller', 'Your name or business (for the licence)') +
      `<div class="field check"><label><input type="checkbox" id="k-extended"> Extended licence (buyer may use for many clients)</label></div>` +
      `<p class="note" id="k-note"></p><button type="button" class="btn primary" id="k-go">Download ZIP</button>`);
    $('#k-platform', m).addEventListener('change', (e) => {
      const left = studio.unmapped(store.doc, e.target.value);
      $('#k-note', m).textContent = left.length ? `Set these tags up yourself for this platform: ${left.join(', ')}` : '';
    });
    $('#k-go', m).addEventListener('click', () => {
      const what = $('#k-what', m).value;
      const items = what === 'current'
        ? [{ folder: EB.slug(store.doc.settings.title), doc: store.doc }]
        : EB.TEMPLATES.filter((t) => t.id !== 'blank' && (what === 'all' || t.cat === what)).map((t) => ({ folder: `${EB.slug(t.cat) === 'email' ? 'Bangla' : t.cat}/${t.id}`, doc: t.build() }));
      const files = studio.salePackage(items, { platform: $('#k-platform', m).value, seller: $('#k-seller', m).value.trim(), extended: $('#k-extended', m).checked });
      const url = URL.createObjectURL(EB.zip(files));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${what === 'current' ? items[0].folder : 'email-templates-' + what}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      EB.toast(`Packaged ${items.length} template(s)`);
    });
  }

  EB.studioUI = { menu, brand, projects, replace, pack };
})();
