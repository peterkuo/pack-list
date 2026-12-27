# PackList

Generate a checkable packing list by days, climate, and activities — with live weight totals, carry-on vs. checked bag breakdowns, and offline JSON templates. Zero login, zero subscriptions, zero ads.

> Live site URL will be enabled after initial GitHub Pages publication at `https://peterkuo.github.io/pack-list/`. (Currently in **v001 · Beta** — local build verified, queued for GitHub repository creation and Pages deployment.)

## Features

- **Ready in 1 second**: Opens with an interactive sample trip (**Tokyo Autumn Weekend · 4 Days**) so you can check items, adjust quantities, and inspect weight totals immediately.
- **Smart Trip Generator**: Pick duration (1–30 days), climate (Hot, Mild, Cool, Cold), rain likelihood, laundry access (caps repeating clothes intelligently), international travel documents, bag weight target, and up to 8 activities (City, Business, Hiking, Beach, Gym, Photo, Formal, Family). Custom items you added are kept when regenerating.
- **Live Weight Math**: Stored internally in integer grams for drift-free switching between `kg/g` and `lb/oz`. Tracks packed vs. planned weight, carry-on vs. checked totals, and remaining/over-limit alerts.
- **Unlimited Local Templates & JSON Backup**: Includes 4 starter templates, unlimited custom saved templates, single-template JSON export/import, and full backup/restore JSON — all stored locally on your device.
- **Share & Copy**: Copy a clean Markdown-style checklist or share via your device's native share sheet.
- **Undo & Safe Recovery**: Non-blocking Undo toast for deletions, regeneration, bulk check/uncheck, and sample resets. Corrupt storage gracefully heals without crashing.
- **Desktop & Mobile Friendly**: Two-column planner on desktop (`1280×800`) and thumb-friendly 3-tab layout (`Checklist`, `Trip Setup`, `Templates`) on mobile (`390×844`).

## Languages (Beta)

In **v001 · Beta**, the packing checklist, item catalog, and trip generator are available in **English** and **Traditional Chinese (`zh-TW`)**. The shell (Help, install guide, version history, author note, and feedback link) supports all 18 languages with RTL support for Arabic, and `tools/directory-names.json` includes all 18 localized directory names. Full 18-language packing items will be completed before removing the `Beta` label.

Automatic uses the browser’s primary language or English if unsupported. Only your language preference, packing list, and saved templates are kept locally.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/pack-list/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, trip contents, templates, and user input. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. If you are editing an item, reload waits until you finish. Both modes work offline from their last complete copy.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file HTML snapshot. The saved file never updates itself, even online.

For iPhone and iPad, open in Safari and tap **Share → Add to Home Screen → Add**. For Android phones and tablets, open in Chrome and tap **⋮ → Install** or **Add to Home screen**. Launch once online to cache the app.

## Version history

Open **?** (Help) and expand **Version history** while online to open or download older published builds. On initial `v001`, the history list is empty (`[]`).

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open `http://127.0.0.1:4173/`. All data stays strictly local, with zero runtime CDN requests and zero external dependencies.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Rights](docs/RIGHTS.md)
