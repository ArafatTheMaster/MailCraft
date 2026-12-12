# MailCraft — Drag & Drop Email Template Builder

A 100% static email builder. No backend, no build step, no dependencies.
Open `index.html`, or host the folder on GitHub Pages.

## Architecture

```
index.html          App shell (toolbar, sidebar, canvas, modal)
css/app.css         Builder UI only (light and dark)
js/utils.js         Escaping, URL and HTML sanitising, download, clipboard
js/widgets.js       Widget registry: defaults, inspector fields, HTML / MJML / text output
js/widgets-extra.js Extended widgets (hero, image+text, stats, order summary and more)
js/blocks.js        Ready-made section blocks and "My Blocks"
js/model.js         Project model, import validation, undo/redo, localStorage autosave
js/compiler.js      Email HTML (tables + inline CSS + MSO), MJML, plain text, checks
js/templates.js     25 templates in 5 categories, plus a blank canvas
js/canvas.js        Live canvas (Shadow DOM), drag and drop, quick actions
js/inspector.js     Content / Style / Advanced tabs, global theme
js/zip.js           Small ZIP writer
js/studio.js        Merge tags, brand kits, recolouring, projects, sale packages
js/studio-ui.js     Studio dialogs
js/templates-bn.js  5 Bangla templates
js/app.js           Palette, modals, export/import, shortcuts
assets/logo.svg
```

Data flow: `store.doc` (JSON) → `compiler` → canvas and exports. The canvas uses the
same compiler as the export.

To add a widget, add one `def('name', {...})` block in `js/widgets.js`.

## Building your own designs

34 widgets, 13 column layouts and 18 ready-made blocks. Select a section and open
**Style → Column cards** to give columns a background, border, gap and radius.
**Content → Save to My Blocks** keeps a section for reuse (stored in this browser).
In list-style widgets, write one item per line and separate parts with `|`.

## Studio (client work and selling)

- **Brand Kit** recolours a template and sets name, logo, font, footer and links.
  Check the result: recolouring is automatic and may need a manual touch.
- **Client Projects** are stored in this browser. Use **Backup all** often.
- **Sale / Delivery Package** builds a ZIP with HTML, MJML, text, project file,
  placeholder images, a guide and a licence draft.
- **Merge tags**: Export converts `first_name`, `email`, `unsubscribe_url` and, for some
  platforms, `preferences_url`. Other tags are listed for you to set up.

## Buttons, countdown, icons, platform packages

- **Buttons:** Style (solid, outline with border only, soft tint, text link), Shape (square, rounded, pill),
  border colour and width, uppercase, letter spacing, icon after label. A "Button styles" block shows six designs.
- **Countdown:** days, hours, minutes and seconds. Numbers are fixed at export; they do not tick.
- **Social icons:** more networks and a custom image per icon. **Footer:** logo or image.
- **Export → Mailchimp ZIP / Klaviyo package:** HTML plus images (uploaded images become real files).
  You still upload in the platform yourself.

## Deploy to GitHub Pages

1. Create a new repository on github.com (for example `mailcraft`), without a README.
2. In the unzipped folder, run:

   ```bash
   git init
   git add .
   git commit -m "Add MailCraft email builder"
   git branch -M main
   git remote add origin https://github.com/USERNAME/mailcraft.git
   git push -u origin main
   ```

3. In the repository: **Settings → Pages → Build and deployment**. Source:
   **Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
4. After a minute or two the app is at `https://USERNAME.github.io/mailcraft/`.

Without a terminal: use **Add file → Upload files** on GitHub and drag in the
contents of the folder (keep the `css`, `js` and `assets` folders), then do step 3.

All paths are relative, so any repository name works.

## Shortcuts

Ctrl/Cmd+Z undo · Ctrl/Cmd+Shift+Z or Ctrl+Y redo · Ctrl/Cmd+D duplicate ·
Delete remove · Esc deselect.

On touch screens, tap a widget to add it and use the ↑ ↓ buttons to reorder.

## Email limitations to know

- **Not yet tested in real inboxes.** Send yourself tests, or use a service such as
  Litmus or Email on Acid, before a real campaign.
- **Uploaded images** are stored as Base64, which Gmail and Outlook block. Use hosted URLs.
- **Placeholder images** come from placehold.co. Replace them before sending.
- **Countdown** is a snapshot taken at export. Use a countdown GIF URL for a live one.
- **Hover states, web fonts, shadows and rounded corners** are ignored by some clients
  (mainly desktop Outlook), which show a plain fallback.
- **MJML export** is a close translation, not pixel-identical to the HTML export
  (for example, margins merge into padding and complex widgets are simplified).
- **Send test** is a simulation. Nothing is emailed.
- **Autosave** lives in one browser. Use "Save project (.json)" for backups.
- Merge tags such as `{{first_name}}` must match your email platform's syntax.
