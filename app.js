'use strict';

(() => {
  const el = id => document.getElementById(id);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const LANG_KEY = 'pack-list.language';
  const STATE_KEY = 'pack-list.state';
  const TPL_KEY = 'pack-list.templates';
  const GRAMS_PER_LB = 453.59237;
  const GRAMS_PER_OZ = 28.349523125;

  const ICONS = {
    hot: ['M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4', 'circle:12,12,4'],
    mild: ['M12 4v1.5M5.6 7.6l1.1 1.1M4 14h1.5', 'M8.5 14a4 4 0 0 1 7.6-1.4A3.2 3.2 0 1 1 17 19H8a3.5 3.5 0 0 1 .5-6.9Z'],
    cool: ['M9.6 20H18a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.3A3.5 3.5 0 0 0 4 15.1'],
    cold: ['M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1'],
    city: ['M4 21V9l5-3v15M9 21V4l6 3v14M15 21V11l5-2v12'],
    business: ['rect:3,7,18,13,2', 'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18'],
    hiking: ['m3 20 7-12 4 6 3-5 4 11Z'],
    beach: ['M12 3v9M4 12a8 8 0 0 1 16 0Z', 'M3 19c2 1.2 4 1.2 6 0s4-1.2 6 0 4 1.2 6 0'],
    gym: ['M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12'],
    photo: ['rect:3,6,18,13,2', 'M8 6l1.5-2h5L16 6', 'circle:12,12.5,3.2'],
    formal: ['M12 3l3 4-3 14-3-14 3-4Z', 'M9.5 7h5'],
    family: ['circle:9,7,2.5', 'circle:16.5,9,2', 'M4.5 20v-2a4.5 4.5 0 0 1 9 0v2M13.5 20v-1.5a3.5 3.5 0 0 1 6.5 0V20'],
    documents: ['rect:4,3,16,18,2', 'M8 8h8M8 12h8M8 16h5'],
    clothing: ['M8 4 4 7l2 4 2-1.5V20h8V9.5L18 11l2-4-4-3a4 4 0 0 1-8 0Z'],
    toiletries: ['M9 3h6v3H9zM7 6h10l-1 14a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1L7 6Z', 'M10 12h4'],
    electronics: ['M13 2 4 14h7l-1 8 10-12h-7l0-8Z'],
    health: ['M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z', 'M12 9v5M9.5 11.5h5'],
    gear: ['circle:12,12,8.5', 'M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4'],
    custom: ['M12 5v14M5 12h14'],
    check: ['m5 12 4.5 4.5L19 7'],
    chevron: ['m6 9 6 6 6-6'],
    edit: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'],
    trash: ['M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6']
  };

  function makeSvg(name, cls) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (cls) svg.setAttribute('class', cls);
    const defs = ICONS[name] || ICONS.custom;
    for (const def of defs) {
      if (def.startsWith('circle:')) {
        const [cx, cy, r] = def.slice(7).split(',');
        const c = document.createElementNS(SVG_NS, 'circle');
        c.setAttribute('cx', cx);
        c.setAttribute('cy', cy);
        c.setAttribute('r', r);
        svg.append(c);
      } else if (def.startsWith('rect:')) {
        const [x, y, w, h, rx] = def.slice(5).split(',');
        const r = document.createElementNS(SVG_NS, 'rect');
        r.setAttribute('x', x);
        r.setAttribute('y', y);
        r.setAttribute('width', w);
        r.setAttribute('height', h);
        r.setAttribute('rx', rx);
        svg.append(r);
      } else {
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', def);
        svg.append(p);
      }
    }
    return svg;
  }

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, val); } catch {}
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch {}
  }

  function uid(prefix = 'id') {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function clampInt(value, min, max, fallback) {
    const n = Math.round(Number(value));
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  }

  function cleanStr(value, maxLen = 80) {
    return typeof value === 'string' ? value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').trim().slice(0, maxLen) : '';
  }

  function buildRuleMap() {
    const map = new Map();
    for (const r of PACK_RULES) map.set(r.id, r);
    return map;
  }
  const RULE_MAP = buildRuleMap();

  function sanitizeTrip(raw, fallbackLang) {
    const input = raw && typeof raw === 'object' ? raw : {};
    const title = cleanStr(input.title, 80) || (fallbackLang === 'zh-TW' ? '東京秋日輕旅行' : 'Tokyo Autumn Weekend');
    const days = clampInt(input.days, 1, 30, 4);
    const climate = PACK_CLIMATES.includes(input.climate) ? input.climate : 'cool';
    const activities = Array.isArray(input.activities)
      ? [...new Set(input.activities.filter(a => PACK_ACTIVITIES.includes(a)))]
      : ['city'];
    const bagLimitG = clampInt(input.bagLimitG, 500, 100000, 7000);
    return {
      title,
      titleCustomized: Boolean(input.titleCustomized),
      starterId: typeof input.starterId === 'string' ? input.starterId : '',
      days,
      climate,
      rain: Boolean(input.rain),
      laundry: Boolean(input.laundry),
      intl: Boolean(input.intl),
      activities,
      bagLimitG
    };
  }

  function sanitizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const name = cleanStr(raw.name, 80);
    if (!name) return null;
    const category = PACK_CATEGORIES.includes(raw.category) ? raw.category : 'custom';
    const ruleId = typeof raw.ruleId === 'string' && RULE_MAP.has(raw.ruleId) ? raw.ruleId : '';
    return {
      id: cleanStr(raw.id, 64) || uid('item'),
      ruleId,
      name,
      nameCustomized: Boolean(raw.nameCustomized),
      category,
      qty: clampInt(raw.qty, 1, 99, 1),
      weightG: clampInt(raw.weightG, 0, 50000, 0),
      checked: Boolean(raw.checked),
      carryOn: Boolean(raw.carryOn),
      note: cleanStr(raw.note, 160),
      noteCustomized: Boolean(raw.noteCustomized),
      custom: Boolean(raw.custom)
    };
  }

  function buildStarterState(starter, lang) {
    const isZh = lang === 'zh-TW';
    const trip = {
      title: isZh ? starter.trip.titleZh : starter.trip.titleEn,
      titleCustomized: false,
      starterId: starter.id,
      days: starter.trip.days,
      climate: starter.trip.climate,
      rain: starter.trip.rain,
      laundry: starter.trip.laundry,
      intl: starter.trip.intl,
      activities: [...starter.trip.activities],
      bagLimitG: starter.trip.bagLimitG
    };
    const checkedSet = new Set(starter.preCheckedIds || []);
    const items = generatePackingItems(trip, lang).map(item => ({
      ...item,
      nameCustomized: false,
      noteCustomized: false,
      checked: checkedSet.has(item.id)
    }));
    return {
      schema: 1,
      unit: 'kg',
      trip,
      items,
      collapsed: {},
      filter: 'all'
    };
  }

  function sanitizeState(raw, fallbackLang) {
    if (!raw || typeof raw !== 'object') return null;
    if (!raw.trip || !Array.isArray(raw.items)) return null;
    const trip = sanitizeTrip(raw.trip, fallbackLang);
    const items = [];
    const seen = new Set();
    for (const entry of raw.items.slice(0, 400)) {
      const clean = sanitizeItem(entry);
      if (!clean) continue;
      if (seen.has(clean.id)) clean.id = uid('item');
      seen.add(clean.id);
      items.push(clean);
    }
    const collapsed = {};
    if (raw.collapsed && typeof raw.collapsed === 'object') {
      for (const cat of PACK_CATEGORIES) {
        if (raw.collapsed[cat] === true) collapsed[cat] = true;
      }
    }
    const filter = ['all', 'unpacked', 'packed', 'carryon'].includes(raw.filter) ? raw.filter : 'all';
    return {
      schema: 1,
      unit: raw.unit === 'lb' ? 'lb' : 'kg',
      trip,
      items,
      collapsed,
      filter
    };
  }

  function sanitizeTemplate(raw, fallbackLang) {
    if (!raw || typeof raw !== 'object') return null;
    const name = cleanStr(raw.name, 60);
    if (!name || !raw.trip || !Array.isArray(raw.items)) return null;
    const trip = sanitizeTrip(raw.trip, fallbackLang);
    const items = raw.items.slice(0, 400).map(sanitizeItem).filter(Boolean);
    return {
      id: cleanStr(raw.id, 64) || uid('tpl'),
      name,
      unit: raw.unit === 'lb' ? 'lb' : 'kg',
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt.slice(0, 32) : new Date().toISOString(),
      trip,
      items
    };
  }

  // Language initialization following webapp-kit priority rules.
  const languageSelect = el('language');
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  if (!choice) choice = matchLanguage(safeGet(LANG_KEY));

  function activeShellLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }
  function activeUi() {
    return getPackStrings(activeShellLang());
  }
  function isZhUi() {
    return activeShellLang() === 'zh-TW';
  }

  function loadState() {
    const raw = safeGet(STATE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const clean = sanitizeState(parsed, activeShellLang());
        if (clean) return clean;
      } catch {}
    }
    return buildStarterState(PACK_STARTER_TEMPLATES[0], activeShellLang());
  }

  function loadTemplates() {
    const raw = safeGet(TPL_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(t => sanitizeTemplate(t, activeShellLang())).filter(Boolean);
    } catch {
      return [];
    }
  }

  let state = loadState();
  let templates = loadTemplates();
  let searchQuery = '';
  let editingItemId = null;
  let newItemCarryOn = true;
  let mobileTab = 'list';
  let undoSnapshot = null;
  let toastTimer = 0;

  window.isEditingItem = () => editingItemId !== null;

  // Compare only fields this tab actually edited. IDs distinguish equal prices
  // and equal names. A row removed elsewhere stays removed on unrelated saves.
  function mergeChanges(base, edited, latest, decide) {
    // Imported and generated rows can have identical fields in a different order.
    function equal(a, b) {
      if (a === b) return true;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      const keys = Object.keys(a);
      return keys.length === Object.keys(b).length &&
        keys.every(key => Object.hasOwn(b, key) && equal(a[key], b[key]));
    }
    function merge(a, b, c, path) {
      if (equal(a,b) || equal(b,c)) return c;
      if (equal(a,c)) return b;
      if ([a,b,c].every(v => v && typeof v === 'object' && !Array.isArray(v))) {
        const output = { ...c };
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
          if (k === '__proto__') continue;
          const value = merge(a[k], b[k], c[k], path + '.' + k);
          if (value === undefined) delete output[k];
          else output[k] = value;
        }
        return output;
      }
      if ([a,b,c].every(v => Array.isArray(v) && v.every(r => r && r.id))) {
        const index = rows => new Map(rows.map(r => [r.id, r]));
        const old = index(a), local = index(b), result = index(c);
        for (const id of new Set([...old.keys(), ...local.keys()])) {
          const row = merge(old.get(id), local.get(id), result.get(id), path + '/' + id);
          if (row === undefined) result.delete(id);
          else result.set(id, row);
        }
        return [...result.values()];
      }
      return decide(path, c, b) ? b : c;
    }
    return merge(base, edited, latest, '');
  }

  function copyState(value) { return JSON.parse(JSON.stringify(value)); }

  function chooseChange(field, other, mine) {
    const modal = el('storageConflict');
    el('changeQuestion').textContent = messages[activeShellLang()].otherTab;
    el('changeField').textContent = field;
    el('keepStored').textContent = '✕  ' + (JSON.stringify(other) || '∅');
    el('keepMine').textContent = '✓  ' + (JSON.stringify(mine) || '∅');
    modal.returnValue = '';
    return new Promise(resolve => {
      modal.addEventListener('close', () => resolve(modal.returnValue === 'mine'), { once: true });
      modal.showModal();
    });
  }

  function makeWriter(key, initial, decode, apply, empty, fits) {
    let cursor = copyState(initial);
    let pending = 0;
    let saved = false;
    try { saved = localStorage.getItem(key) !== null; } catch {}
    // Different renderer processes can see cached storage even when the
    // writer lock has changed hands. Detect sibling commits by revision.
    let last = null;
    window.addEventListener('storage', reconcile);
    function reconcile(event) {
      if (event.key !== key && event.key !== null) return;
      if (!event.newValue) { last = null; return; }
      if (!last || event.newValue !== localStorage.getItem(key)) return;
      if (pending) {
        setTimeout(() => reconcile(event), 35);
        return;
      }
      try {
        const incoming = JSON.parse(event.newValue);
        const own = last;
        last = null;
        if (incoming.revision && incoming.revision !== own.id && incoming.parent === own.parent) {
          writeChange(own.next, own.base);
        }
      } catch { /* Ignore malformed records from earlier versions. */ }
    }
    function writeChange(value, undoFrom) {
      const base = undoFrom || cursor;
      const next = copyState(value);
      cursor = next;
      pending++;
      async function commitChange() {
        let accepted = next;
        try {
          // Yield to pending storage notifications before reading the shared record.
          await new Promise(resolve => setTimeout(resolve, 12));
          const raw = localStorage.getItem(key);
          const current = raw ? decode(JSON.parse(raw)) : (saved ? empty() : base);
          const choices = new Map();
          for (;;) {
            let question;
            accepted = mergeChanges(base, next, current || base, (field, other, mine) => {
              if (!choices.has(field)) question ??= [field, other, mine];
              return choices.get(field);
            });
            if (!question) break;
            choices.set(question[0], await chooseChange(...question));
          }
          if (!fits(accepted)) {
            accepted = current || base;
            showToast(isZhUi() ? '每份清單上限為 400 件' : 'Up to 400 items per checklist');
          } else {
            let stored = accepted;
            if (!Array.isArray(accepted)) {
              const parent = raw && JSON.parse(raw)?.revision || '';
              const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
              last = { parent, id, base, next };
              stored = { ...accepted, parent, revision: id };
            }
            localStorage.setItem(key, JSON.stringify(stored));
            await new Promise(resolve => setTimeout(resolve, 12));
            saved = true;
          }
        } catch {
          showToast(isZhUi() ? '無法保存，請先匯出備份再離開。' : 'Save failed. Export a backup before leaving.', null, 7000);
        }
        if (--pending === 0 && JSON.stringify(next) !== JSON.stringify(accepted)) {
          cursor = copyState(accepted);
          apply(accepted);
        }
      }
      if (navigator.locks?.request) navigator.locks.request(key, commitChange).catch(() => {
        if (pending > 0) commitChange();
      });
      else commitChange();
    }
    return writeChange;
  }

  const saveTrip = makeWriter(STATE_KEY, state, raw => sanitizeState(raw, activeShellLang()), incoming => {
    state = incoming;
    renderAll();
  }, () => buildStarterState(PACK_STARTER_TEMPLATES[0], activeShellLang()), row => row.items.length <= 400);
  const saveTemplates = makeWriter(TPL_KEY, templates, loadTemplates, incoming => {
    templates = incoming;
    renderTemplates();
  }, () => [], Array.isArray);
  function persistState(from) { saveTrip(state, from); }
  function persistTemplates(from) { saveTemplates(templates, from); }

  function showToast(message, undoHandler = null, durationMs = 2600) {
    const toast = el('toast');
    const text = el('toastText');
    const undoBtn = el('toastUndoBtn');
    if (!toast || !text || !undoBtn) return;
    clearTimeout(toastTimer);
    text.textContent = String(message ?? '');
    if (undoHandler) {
      undoSnapshot = undoHandler;
      undoBtn.textContent = activeUi().toastUndo;
      undoBtn.hidden = false;
    } else {
      undoSnapshot = null;
      undoBtn.hidden = true;
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      undoBtn.hidden = true;
      undoSnapshot = null;
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, undoHandler ? Math.max(durationMs, 4200) : durationMs);
  }

  el('toastUndoBtn').onclick = () => {
    if (!undoSnapshot) return;
    const restore = undoSnapshot;
    undoSnapshot = null;
    clearTimeout(toastTimer);
    el('toastUndoBtn').hidden = true;
    restore();
    showToast(activeUi().toastUndone, null, 1800);
  };

  function captureSnapshot() {
    return {
      state: JSON.parse(JSON.stringify(state)),
      templates: JSON.parse(JSON.stringify(templates))
    };
  }
  function makeUndoRestore(snap) {
    const applied = captureSnapshot();
    return () => {
      state = snap.state;
      templates = snap.templates;
      editingItemId = null;
      persistState(applied.state);
      persistTemplates(applied.templates);
      renderAll();
    };
  }

  // Weight formatting (internal grams -> kg/g or lb/oz)
  function formatMajorWeight(grams) {
    const g = Math.max(0, Number(grams) || 0);
    if (state.unit === 'lb') {
      return (g / GRAMS_PER_LB).toFixed(2) + ' lb';
    }
    return (Math.round(g / 10) / 100).toFixed(2) + ' kg';
  }
  function formatDifference(grams) {
    if (grams < 10) return grams + ' g';
    const precise = grams % 10 || state.unit === 'lb' ? ' (' + grams + ' g)' : '';
    return formatMajorWeight(grams) + precise;
  }
  function formatItemWeight(grams) {
    const g = Math.max(0, Number(grams) || 0);
    if (g === 0) return '—';
    if (state.unit === 'lb') {
      const oz = g / GRAMS_PER_OZ;
      if (oz < 16) return oz.toFixed(1) + ' oz';
      return (g / GRAMS_PER_LB).toFixed(2) + ' lb';
    }
    if (g < 1000) return Math.round(g) + ' g';
    return (Math.round(g / 10) / 100).toFixed(2) + ' kg';
  }
  function formatLimitInput(grams) {
    if (state.unit === 'lb') return Number((grams / GRAMS_PER_LB).toFixed(3));
    return Number((grams / 1000).toFixed(3));
  }
  function unitToGrams(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) return 0;
    return state.unit === 'lb' ? Math.round(num * GRAMS_PER_OZ) : Math.round(num);
  }
  function limitInputToGrams(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 7000;
    return state.unit === 'lb'
      ? clampInt(num * GRAMS_PER_LB, 500, 100000, 7000)
      : clampInt(num * 1000, 500, 100000, 7000);
  }

  function catLabel(cat, ui) {
    const key = 'cat' + cat[0].toUpperCase() + cat.slice(1);
    return ui[key] || cat;
  }
  function climateLabel(c, ui) {
    return ui['climate' + c[0].toUpperCase() + c.slice(1)] || c;
  }
  function activityLabel(a, ui) {
    return ui['act' + a[0].toUpperCase() + a.slice(1)] || a;
  }

  function syncBuiltinNamesToLanguage() {
    const zh = isZhUi();
    if (!state.trip.titleCustomized && state.trip.starterId) {
      const starter = PACK_STARTER_TEMPLATES.find(s => s.id === state.trip.starterId);
      if (starter) state.trip.title = zh ? starter.trip.titleZh : starter.trip.titleEn;
    }
    for (const item of state.items) {
      if (!item.ruleId) continue;
      const rule = RULE_MAP.get(item.ruleId);
      if (!rule) continue;
      if (!item.nameCustomized) item.name = zh ? rule.zh : rule.en;
      if (!item.noteCustomized) item.note = zh ? (rule.noteZh || '') : (rule.noteEn || '');
    }
  }

  // Language dropdown setup
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    languageSelect.add(new Option(text.name, code));
  }

  function applyTranslations() {
    const code = activeShellLang();
    const shell = messages[code];
    const ui = getPackStrings(code);
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.title = ui.appName;
    languageSelect.options[0].textContent = shell.auto;
    languageSelect.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', shell[id]);
    for (const node of document.querySelectorAll('[data-text]')) {
      node.textContent = shell[node.dataset.text];
    }
    for (const node of document.querySelectorAll('[data-i18n]')) {
      node.textContent = ui[node.dataset.i18n] || node.textContent;
    }
    el('appTitle').textContent = ui.appName;
    el('version').textContent = RELEASE + ' · ' + ui.beta;
    el('byline').textContent = ui.byline;
    el('tripName').placeholder = ui.tripNamePlaceholder;
    el('templateNameInput').placeholder = ui.saveTemplatePlaceholder;
    el('searchInput').placeholder = ui.searchPlaceholder;
    el('newItemName').placeholder = ui.addItemName;
    el('clearSearchBtn').setAttribute('aria-label', ui.clearSearch);
    el('daysMinus').setAttribute('aria-label', ui.decreaseDays);
    el('daysPlus').setAttribute('aria-label', ui.increaseDays);
    const fb = el('feedback');
    if (fb) {
      const params = new URLSearchParams({ app: 'pack-list', v: RELEASE, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
  }

  languageSelect.onchange = () => {
    choice = matchLanguage(languageSelect.value);
    if (choice) safeSet(LANG_KEY, choice);
    else safeRemove(LANG_KEY);
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    syncBuiltinNamesToLanguage();
    persistState();
    applyTranslations();
    renderAll();
  };
  window.addEventListener('languagechange', () => {
    if (!choice) {
      syncBuiltinNamesToLanguage();
      applyTranslations();
      renderAll();
    }
  });

  // Render trip generator controls
  function renderPlanControls() {
    const ui = activeUi();
    const t = state.trip;
    el('tripName').value = t.title;
    el('tripDays').value = String(t.days);
    const nights = Math.max(0, t.days - 1);
    el('nightsPreview').textContent = nights + ' ' + (nights === 1 ? ui.nightSingular : ui.nightsUnit);

    el('unitKg').classList.toggle('active', state.unit === 'kg');
    el('unitKg').setAttribute('aria-pressed', String(state.unit === 'kg'));
    el('unitLb').classList.toggle('active', state.unit === 'lb');
    el('unitLb').setAttribute('aria-pressed', String(state.unit === 'lb'));

    el('optRain').setAttribute('aria-pressed', String(t.rain));
    el('optLaundry').setAttribute('aria-pressed', String(t.laundry));
    el('optIntl').setAttribute('aria-pressed', String(t.intl));

    const climateGroup = el('climateGroup');
    climateGroup.replaceChildren();
    for (const c of PACK_CLIMATES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toggle-chip';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(t.climate === c));
      btn.append(makeSvg(c), document.createTextNode(climateLabel(c, ui)));
      btn.onclick = () => {
        state.trip.climate = c;
        persistState();
        renderPlanControls();
        renderSummary();
      };
      climateGroup.append(btn);
    }

    const actGroup = el('activityGroup');
    actGroup.replaceChildren();
    for (const a of PACK_ACTIVITIES) {
      const active = t.activities.includes(a);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toggle-chip';
      btn.setAttribute('aria-pressed', String(active));
      btn.append(makeSvg(a), document.createTextNode(activityLabel(a, ui)));
      btn.onclick = () => {
        const idx = state.trip.activities.indexOf(a);
        if (idx >= 0) state.trip.activities.splice(idx, 1);
        else state.trip.activities.push(a);
        persistState();
        renderPlanControls();
        renderSummary();
      };
      actGroup.append(btn);
    }

    const bagPresets = el('bagPresets');
    bagPresets.replaceChildren();
    for (const [key, grams] of Object.entries(PACK_BAG_PRESETS)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bag-preset-btn' + (t.bagLimitG === grams ? ' active' : '');
      btn.textContent = state.unit === 'lb'
        ? (grams / GRAMS_PER_LB).toFixed(0) + ' lb'
        : ui['bag' + key[0].toUpperCase() + key.slice(1)];
      btn.onclick = () => {
        state.trip.bagLimitG = grams;
        persistState();
        renderPlanControls();
        renderSummary();
      };
      bagPresets.append(btn);
    }

    el('bagLimitDisplay').textContent = formatMajorWeight(t.bagLimitG);
    el('bagLimitInput').value = String(formatLimitInput(t.bagLimitG));
    el('bagLimitUnit').textContent = state.unit;
    el('newItemUnitLabel').textContent = state.unit === 'lb' ? 'oz' : 'g';
    el('newItemWeight').step = state.unit === 'lb' ? '0.1' : '1';
    el('newItemWeight').inputMode = state.unit === 'lb' ? 'decimal' : 'numeric';
    el('bagLimitInput').max = state.unit === 'lb' ? '220.462' : '100';
    el('bagLimitInput').min = state.unit === 'lb' ? '1.102' : '0.5';
    el('newItemWeight').placeholder = state.unit === 'lb' ? 'oz' : 'g';

    const catSelect = el('newItemCat');
    const prevCat = catSelect.value || 'custom';
    catSelect.replaceChildren();
    for (const cat of PACK_CATEGORIES) {
      catSelect.add(new Option(catLabel(cat, ui), cat));
    }
    catSelect.value = PACK_CATEGORIES.includes(prevCat) ? prevCat : 'custom';
  }

  function renderSummary() {
    const ui = activeUi();
    const t = state.trip;
    el('activeTripTitle').textContent = t.title;
    const parts = [
      t.days + ' ' + (t.days === 1 ? ui.daySingular : ui.daysUnit),
      climateLabel(t.climate, ui)
    ];
    if (t.rain) parts.push(ui.optRain);
    if (t.intl) parts.push(ui.optIntl);
    if (t.activities.length) parts.push(t.activities.map(a => activityLabel(a, ui)).join(' · '));
    el('activeTripMeta').textContent = parts.join(' · ');

    const totalItems = state.items.length;
    const packedItems = state.items.filter(i => i.checked).length;
    let totalG = 0, packedG = 0, carryG = 0, checkedG = 0;
    for (const item of state.items) {
      const wt = item.weightG * item.qty;
      totalG += wt;
      if (item.checked) packedG += wt;
      if (item.carryOn) carryG += wt;
      else checkedG += wt;
    }

    el('packedCount').textContent = String(packedItems);
    el('totalCount').textContent = String(totalItems);
    el('itemsBar').style.width = totalItems ? Math.round((packedItems / totalItems) * 100) + '%' : '0%';

    el('totalWeight').textContent = formatMajorWeight(totalG);
    el('summaryLimit').textContent = formatMajorWeight(t.bagLimitG);
    el('packedWeight').textContent = formatMajorWeight(packedG);
    el('carryOnWeight').textContent = formatMajorWeight(carryG);
    el('checkedWeight').textContent = formatMajorWeight(checkedG);

    const diffG = t.bagLimitG - totalG;
    const pct = t.bagLimitG > 0 ? Math.min(100, Math.round((totalG / t.bagLimitG) * 100)) : 0;
    const weightBar = el('weightBar');
    weightBar.style.width = pct + '%';
    weightBar.classList.toggle('over', diffG < 0);

    const status = el('limitStatus');
    if (diffG < 0) {
      status.textContent = ui.overLimit + ' ' + formatDifference(-diffG);
      status.classList.add('over');
    } else {
      status.textContent = ui.underLimit + ' ' + formatDifference(diffG);
      status.classList.remove('over');
    }
  }

  function renderFilterBar() {
    const ui = activeUi();
    const group = el('filterGroup');
    group.replaceChildren();
    const filters = [
      ['all', ui.filterAll],
      ['unpacked', ui.filterUnpacked],
      ['packed', ui.filterPacked],
      ['carryon', ui.filterCarryOn]
    ];
    for (const [key, label] of filters) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill' + (state.filter === key ? ' active' : '');
      btn.setAttribute('aria-pressed', String(state.filter === key));
      btn.textContent = label;
      btn.onclick = () => {
        state.filter = key;
        persistState();
        renderFilterBar();
        renderChecklist();
      };
      group.append(btn);
    }
    el('clearSearchBtn').hidden = !searchQuery;
  }

  function matchesFilter(item) {
    if (state.filter === 'unpacked' && item.checked) return false;
    if (state.filter === 'packed' && !item.checked) return false;
    if (state.filter === 'carryon' && !item.carryOn) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hay = (item.name + ' ' + item.note).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderItemEditor(item, ui) {
    const box = document.createElement('div');
    box.className = 'item-editor';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.maxLength = 80;
    nameInput.value = item.name;
    nameInput.placeholder = ui.itemNamePlaceholder;
    nameInput.className = 'full';
    nameInput.setAttribute('aria-label', ui.itemNamePlaceholder);

    const catSel = document.createElement('select');
    catSel.setAttribute('aria-label', 'Category');
    for (const cat of PACK_CATEGORIES) catSel.add(new Option(catLabel(cat, ui), cat));
    catSel.value = item.category;

    const wtInput = document.createElement('input');
    wtInput.type = 'number';
    wtInput.min = '0';
    wtInput.max = '50000';
    wtInput.step = state.unit === 'lb' ? '0.1' : '1';
    wtInput.inputMode = 'decimal';
    wtInput.value = state.unit === 'lb'
      ? String(Number((item.weightG / GRAMS_PER_OZ).toFixed(1)))
      : String(item.weightG);
    wtInput.defaultValue = wtInput.value;
    wtInput.placeholder = state.unit === 'lb' ? 'oz' : 'g';
    wtInput.setAttribute('aria-label', ui.addItemWeight + ' (' + (state.unit === 'lb' ? 'oz' : 'g') + ')');

    const noteInput = document.createElement('input');
    noteInput.type = 'text';
    noteInput.maxLength = 160;
    noteInput.value = item.note;
    noteInput.placeholder = ui.notePlaceholder;
    noteInput.className = 'full';
    noteInput.setAttribute('aria-label', ui.notePlaceholder);

    const actions = document.createElement('div');
    actions.className = 'editor-actions';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-secondary';
    cancelBtn.textContent = ui.cancelBtn;
    cancelBtn.onclick = () => {
      editingItemId = null;
      renderChecklist();
    };
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn-primary';
    saveBtn.textContent = ui.saveBtn;
    saveBtn.onclick = () => {
      const nextName = cleanStr(nameInput.value, 80);
      if (!nextName) {
        showToast(ui.toastEmptyName);
        nameInput.focus();
        return;
      }
      const nextNote = cleanStr(noteInput.value, 160);
      if (nextName !== item.name) item.nameCustomized = true;
      if (nextNote !== item.note) item.noteCustomized = true;
      item.name = nextName;
      item.category = PACK_CATEGORIES.includes(catSel.value) ? catSel.value : item.category;
      if (wtInput.value !== wtInput.defaultValue) item.weightG = clampInt(unitToGrams(wtInput.value), 0, 50000, item.weightG);
      item.note = nextNote;
      editingItemId = null;
      persistState();
      renderSummary();
      renderChecklist();
      showToast(ui.toastItemSaved);
    };
    actions.append(cancelBtn, saveBtn);
    box.append(nameInput, catSel, wtInput, noteInput, actions);
    return box;
  }

  function renderChecklist() {
    const ui = activeUi();
    const container = el('checklistContainer');
    const empty = el('emptyState');
    container.replaceChildren();

    const filtered = state.items.filter(matchesFilter);
    if (!state.items.length) {
      empty.textContent = ui.emptyList;
      empty.hidden = false;
      return;
    }
    if (!filtered.length) {
      empty.textContent = ui.emptyFiltered;
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    for (const cat of PACK_CATEGORIES) {
      const groupItems = filtered.filter(i => i.category === cat);
      if (!groupItems.length) continue;
      const card = document.createElement('div');
      card.className = 'cat-card';

      const packedInCat = groupItems.filter(i => i.checked).length;
      const catWeightG = groupItems.reduce((sum, i) => sum + i.weightG * i.qty, 0);
      const isCollapsed = Boolean(state.collapsed[cat]);

      const head = document.createElement('button');
      head.type = 'button';
      head.className = 'cat-head';
      head.setAttribute('aria-expanded', String(!isCollapsed));
      head.setAttribute('aria-label', ui.collapseCat + ': ' + catLabel(cat, ui));
      const titleWrap = document.createElement('span');
      titleWrap.className = 'cat-title-wrap';
      titleWrap.append(makeSvg(cat), document.createTextNode(catLabel(cat, ui)));
      const meta = document.createElement('span');
      meta.className = 'cat-meta num';
      meta.append(
        document.createTextNode(packedInCat + '/' + groupItems.length + ' · ' + formatItemWeight(catWeightG)),
        makeSvg('chevron', 'cat-chevron')
      );
      head.append(titleWrap, meta);
      head.onclick = () => {
        state.collapsed[cat] = !state.collapsed[cat];
        persistState();
        renderChecklist();
      };
      card.append(head);

      if (!isCollapsed) {
        const ul = document.createElement('ul');
        ul.className = 'cat-list';
        for (const item of groupItems) {
          const li = document.createElement('li');
          li.className = 'item-row' + (item.checked ? ' checked' : '');

          const checkBtn = document.createElement('button');
          checkBtn.type = 'button';
          checkBtn.className = 'check-btn';
          checkBtn.setAttribute('aria-pressed', String(item.checked));
          checkBtn.setAttribute('aria-label', ui.toggleItem + ': ' + item.name);
          const box = document.createElement('span');
          box.className = 'check-box';
          box.append(makeSvg('check'));
          checkBtn.append(box);
          checkBtn.onclick = () => {
            item.checked = !item.checked;
            persistState();
            renderSummary();
            renderChecklist();
          };

          const body = document.createElement('div');
          body.className = 'item-body';
          const titleLine = document.createElement('div');
          titleLine.className = 'item-title-line';
          const nameSpan = document.createElement('span');
          nameSpan.className = 'item-name';
          nameSpan.textContent = item.name;
          titleLine.append(nameSpan);

          const bagBtn = document.createElement('button');
          bagBtn.type = 'button';
          bagBtn.className = 'badge-btn' + (item.carryOn ? ' carry' : '');
          bagBtn.textContent = item.carryOn ? ui.carryOnBadge : ui.checkedBadge;
          bagBtn.setAttribute('aria-label', ui.toggleCarryOn + ': ' + item.name);
          bagBtn.onclick = () => {
            item.carryOn = !item.carryOn;
            persistState();
            renderSummary();
            renderChecklist();
          };
          titleLine.append(bagBtn);

          if (item.custom) {
            const cBadge = document.createElement('span');
            cBadge.className = 'badge-custom';
            cBadge.textContent = ui.customBadge;
            titleLine.append(cBadge);
          }
          body.append(titleLine);

          if (item.note) {
            const note = document.createElement('span');
            note.className = 'item-note';
            note.textContent = item.note;
            body.append(note);
          }

          const controls = document.createElement('div');
          controls.className = 'item-controls';

          const qtyStep = document.createElement('div');
          qtyStep.className = 'qty-stepper';
          const minus = document.createElement('button');
          minus.type = 'button';
          minus.className = 'qty-btn';
          minus.textContent = '−';
          minus.setAttribute('aria-label', ui.decreaseQty + ': ' + item.name);
          minus.onclick = () => {
            if (item.qty > 1) {
              item.qty -= 1;
              persistState();
              renderSummary();
              renderChecklist();
            }
          };
          const qVal = document.createElement('span');
          qVal.className = 'qty-val num';
          qVal.textContent = String(item.qty);
          const plus = document.createElement('button');
          plus.type = 'button';
          plus.className = 'qty-btn';
          plus.textContent = '+';
          plus.setAttribute('aria-label', ui.increaseQty + ': ' + item.name);
          plus.onclick = () => {
            item.qty = Math.min(99, item.qty + 1);
            persistState();
            renderSummary();
            renderChecklist();
          };
          qtyStep.append(minus, qVal, plus);

          const wtSpan = document.createElement('span');
          wtSpan.className = 'item-wt num';
          wtSpan.textContent = formatItemWeight(item.weightG * item.qty);

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'row-icon-btn';
          editBtn.setAttribute('aria-label', ui.editBtn + ': ' + item.name);
          editBtn.append(makeSvg('edit'));
          editBtn.onclick = () => {
            editingItemId = editingItemId === item.id ? null : item.id;
            renderChecklist();
          };

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'row-icon-btn del';
          delBtn.setAttribute('aria-label', ui.deleteBtn + ': ' + item.name);
          delBtn.append(makeSvg('trash'));
          delBtn.onclick = () => {
            const snap = captureSnapshot();
            state.items = state.items.filter(x => x.id !== item.id);
            if (editingItemId === item.id) editingItemId = null;
            persistState();
            renderSummary();
            renderChecklist();
            showToast(ui.toastItemDeleted, makeUndoRestore(snap));
          };

          controls.append(qtyStep, wtSpan, editBtn, delBtn);
          li.append(checkBtn, body, controls);
          if (editingItemId === item.id) {
            li.append(renderItemEditor(item, ui));
          }
          ul.append(li);
        }
        card.append(ul);
      }
      container.append(card);
    }
  }

  function downloadJsonFile(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('download', filename);
    a.setAttribute('href', url);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function renderTemplates() {
    const ui = activeUi();
    const savedBox = el('savedTemplatesList');
    savedBox.replaceChildren();
    if (!templates.length) {
      const p = document.createElement('p');
      p.className = 'helper-note';
      p.textContent = ui.noSavedTemplates;
      savedBox.append(p);
    } else {
      for (const tpl of templates) {
        const card = document.createElement('div');
        card.className = 'tpl-item';
        const info = document.createElement('div');
        info.className = 'tpl-info';
        const name = document.createElement('div');
        name.className = 'tpl-name';
        name.textContent = tpl.name;
        const meta = document.createElement('div');
        meta.className = 'tpl-meta num';
        const wt = tpl.items.reduce((s, i) => s + i.weightG * i.qty, 0);
        meta.textContent = tpl.trip.days + ' ' + ui.daysUnit + ' · ' + tpl.items.length + ' · ' + formatMajorWeight(wt);
        info.append(name, meta);

        const acts = document.createElement('div');
        acts.className = 'tpl-actions';
        const loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.className = 'tpl-load';
        loadBtn.textContent = ui.loadBtn;
        loadBtn.onclick = () => {
          const snap = captureSnapshot();
          state = {
            schema: 1,
            unit: tpl.unit || state.unit,
            trip: sanitizeTrip({ ...tpl.trip, title: tpl.name, titleCustomized: true, starterId: '' }, activeShellLang()),
            items: tpl.items.map(item => ({ ...item, id: uid('item') })),
            collapsed: {},
            filter: 'all'
          };
          editingItemId = null;
          persistState();
          setMobileTab('list');
          renderAll();
          showToast(ui.toastTemplateLoaded, makeUndoRestore(snap));
        };
        const expBtn = document.createElement('button');
        expBtn.type = 'button';
        expBtn.textContent = ui.exportTplBtn;
        expBtn.onclick = () => {
          const slug = tpl.name.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-').replace(/^-|-$/g, '') || 'template';
          downloadJsonFile('pack-list-' + slug + '.json', {
            type: 'pack-list-template',
            version: 1,
            exportedAt: new Date().toISOString(),
            template: tpl
          });
          showToast(ui.toastTemplateExported);
        };
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tpl-del';
        delBtn.textContent = ui.deleteBtn;
        delBtn.onclick = () => {
          const snap = captureSnapshot();
          templates = templates.filter(x => x.id !== tpl.id);
          persistTemplates();
          renderTemplates();
          showToast(ui.toastTemplateDeleted, makeUndoRestore(snap));
        };
        acts.append(loadBtn, expBtn, delBtn);
        card.append(info, acts);
        savedBox.append(card);
      }
    }

    const starterBox = el('starterTemplatesList');
    starterBox.replaceChildren();
    const zh = isZhUi();
    for (const starter of PACK_STARTER_TEMPLATES) {
      const card = document.createElement('div');
      card.className = 'tpl-item';
      const info = document.createElement('div');
      info.className = 'tpl-info';
      const name = document.createElement('div');
      name.className = 'tpl-name';
      name.textContent = zh ? starter.nameZh : starter.nameEn;
      const meta = document.createElement('div');
      meta.className = 'tpl-meta';
      meta.textContent = starter.trip.days + ' ' + ui.daysUnit + ' · ' + climateLabel(starter.trip.climate, ui);
      info.append(name, meta);

      const acts = document.createElement('div');
      acts.className = 'tpl-actions';
      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'tpl-load';
      loadBtn.textContent = ui.loadBtn;
      loadBtn.onclick = () => {
        const snap = captureSnapshot();
        state = buildStarterState(starter, activeShellLang());
        state.unit = snap.state.unit;
        editingItemId = null;
        persistState();
        setMobileTab('list');
        renderAll();
        showToast(ui.toastTemplateLoaded, makeUndoRestore(snap));
      };
      acts.append(loadBtn);
      card.append(info, acts);
      starterBox.append(card);
    }
  }

  function renderAll() {
    renderPlanControls();
    renderSummary();
    renderFilterBar();
    renderChecklist();
    renderTemplates();
  }

  // Mobile tabs
  function setMobileTab(tab) {
    mobileTab = ['list', 'plan', 'templates'].includes(tab) ? tab : 'list';
    document.querySelector('.workspace').dataset.mobileTab = mobileTab;
    const mapping = [
      ['tabList', 'list'],
      ['tabPlan', 'plan'],
      ['tabTemplates', 'templates']
    ];
    for (const [id, key] of mapping) {
      const active = mobileTab === key;
      el(id).classList.toggle('active', active);
      el(id).setAttribute('aria-selected', String(active));
    }
  }
  el('tabList').onclick = () => setMobileTab('list');
  el('tabPlan').onclick = () => setMobileTab('plan');
  el('tabTemplates').onclick = () => setMobileTab('templates');
  el('quickEditTrip').onclick = () => setMobileTab('plan');

  // Plan inputs wiring
  el('tripName').oninput = () => {
    state.trip.title = el('tripName').value.slice(0, 80);
    state.trip.titleCustomized = true;
    state.trip.starterId = '';
    persistState();
    el('activeTripTitle').textContent = state.trip.title || activeUi().appName;
  };
  el('tripDays').onchange = () => {
    state.trip.days = clampInt(el('tripDays').value, 1, 30, state.trip.days);
    persistState();
    renderPlanControls();
    renderSummary();
  };
  el('daysMinus').onclick = () => {
    state.trip.days = Math.max(1, state.trip.days - 1);
    persistState();
    renderPlanControls();
    renderSummary();
  };
  el('daysPlus').onclick = () => {
    state.trip.days = Math.min(30, state.trip.days + 1);
    persistState();
    renderPlanControls();
    renderSummary();
  };
  el('optRain').onclick = () => {
    state.trip.rain = !state.trip.rain;
    persistState();
    renderPlanControls();
    renderSummary();
  };
  el('optLaundry').onclick = () => {
    state.trip.laundry = !state.trip.laundry;
    persistState();
    renderPlanControls();
    renderSummary();
  };
  el('optIntl').onclick = () => {
    state.trip.intl = !state.trip.intl;
    persistState();
    renderPlanControls();
    renderSummary();
  };
  el('unitKg').onclick = () => {
    state.unit = 'kg';
    persistState();
    renderAll();
  };
  el('unitLb').onclick = () => {
    state.unit = 'lb';
    persistState();
    renderAll();
  };
  el('bagLimitInput').onchange = () => {
    state.trip.bagLimitG = limitInputToGrams(el('bagLimitInput').value);
    persistState();
    renderPlanControls();
    renderSummary();
  };

  el('generateBtn').onclick = () => {
    const snap = captureSnapshot();
    const keptCustom = state.items.filter(item => item.custom);
    const fresh = generatePackingItems(state.trip, activeShellLang()).map(item => ({
      ...item,
      nameCustomized: false,
      noteCustomized: false
    }));
    state.items = [...fresh, ...keptCustom];
    state.filter = 'all';
    state.collapsed = {};
    editingItemId = null;
    persistState();
    setMobileTab('list');
    renderAll();
    showToast(activeUi().toastGenerated, makeUndoRestore(snap));
  };

  // Search & quick add
  el('searchInput').oninput = () => {
    searchQuery = el('searchInput').value.trim();
    el('clearSearchBtn').hidden = !searchQuery;
    renderChecklist();
  };
  el('clearSearchBtn').onclick = () => {
    searchQuery = '';
    el('searchInput').value = '';
    el('clearSearchBtn').hidden = true;
    renderChecklist();
  };
  el('newItemCarry').onclick = () => {
    newItemCarryOn = !newItemCarryOn;
    el('newItemCarry').setAttribute('aria-pressed', String(newItemCarryOn));
  };
  el('itemActions').open = !matchMedia('(max-width: 820px)').matches;
  el('addItemForm').onsubmit = event => {
    event.preventDefault();
    const ui = activeUi();
    const name = cleanStr(el('newItemName').value, 80);
    if (!name) {
      showToast(ui.toastEmptyName);
      el('newItemName').focus();
      return;
    }
    const category = PACK_CATEGORIES.includes(el('newItemCat').value) ? el('newItemCat').value : 'custom';
    const weightG = clampInt(unitToGrams(el('newItemWeight').value), 0, 50000, 0);
    const qty = clampInt(el('newItemQty').value, 1, 99, 1);
    state.items.push({
      id: uid('custom'),
      ruleId: '',
      name,
      nameCustomized: true,
      category,
      qty,
      weightG,
      checked: false,
      carryOn: newItemCarryOn,
      note: '',
      noteCustomized: false,
      custom: true
    });
    state.collapsed[category] = false;
    el('newItemName').value = '';
    el('newItemWeight').value = '';
    el('newItemQty').value = '1';
    persistState();
    renderSummary();
    renderChecklist();
    showToast(ui.toastItemAdded);
  };

  // Bulk actions
  el('checkAllBtn').onclick = () => {
    const snap = captureSnapshot();
    for (const item of state.items) item.checked = true;
    persistState();
    renderSummary();
    renderChecklist();
    showToast(activeUi().toastCheckedAll, makeUndoRestore(snap));
  };
  el('uncheckAllBtn').onclick = () => {
    const snap = captureSnapshot();
    for (const item of state.items) item.checked = false;
    persistState();
    renderSummary();
    renderChecklist();
    showToast(activeUi().toastUncheckedAll, makeUndoRestore(snap));
  };
  el('resetSampleBtn').onclick = () => {
    const snap = captureSnapshot();
    state = buildStarterState(PACK_STARTER_TEMPLATES[0], activeShellLang());
    state.unit = snap.state.unit;
    editingItemId = null;
    persistState();
    renderAll();
    showToast(activeUi().toastResetSample, makeUndoRestore(snap));
  };

  function buildShareText() {
    const ui = activeUi();
    const totalG = state.items.reduce((s, i) => s + i.weightG * i.qty, 0);
    const packedCount = state.items.filter(i => i.checked).length;
    const lines = [
      ui.shareHeader + ' — ' + state.trip.title,
      state.trip.days + ' ' + ui.daysUnit + ' · ' + climateLabel(state.trip.climate, ui) +
        ' · ' + packedCount + '/' + state.items.length + ' · ' +
        formatMajorWeight(totalG) + ' / ' + formatMajorWeight(state.trip.bagLimitG),
      ''
    ];
    for (const cat of PACK_CATEGORIES) {
      const rows = state.items.filter(i => i.category === cat);
      if (!rows.length) continue;
      lines.push('[' + catLabel(cat, ui) + ']');
      for (const item of rows) {
        const mark = item.checked ? '[x]' : '[ ]';
        const qty = item.qty > 1 ? ' ×' + item.qty : '';
        const wt = item.weightG > 0 ? ' (' + formatItemWeight(item.weightG * item.qty) + ')' : '';
        lines.push(mark + ' ' + item.name + qty + wt);
      }
      lines.push('');
    }
    return lines.join('\n').trim();
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copyListBtn').onclick = async () => {
    const ui = activeUi();
    const ok = await copyText(buildShareText());
    showToast(ok ? ui.toastCopied : ui.toastCopyFailed);
  };
  el('shareBtn').onclick = async () => {
    const ui = activeUi();
    const text = buildShareText();
    if (navigator.share) {
      try {
        await navigator.share({ title: state.trip.title, text });
        showToast(ui.toastShared);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(text);
    showToast(ok ? ui.toastCopied : ui.toastCopyFailed);
  };

  // Templates & JSON backup
  el('saveTemplateForm').onsubmit = event => {
    event.preventDefault();
    const ui = activeUi();
    const name = cleanStr(el('templateNameInput').value, 60) || cleanStr(state.trip.title, 60);
    if (!name) {
      showToast(ui.toastNeedTripName);
      el('templateNameInput').focus();
      return;
    }
    const tpl = {
      id: uid('tpl'),
      name,
      unit: state.unit,
      updatedAt: new Date().toISOString(),
      trip: JSON.parse(JSON.stringify(state.trip)),
      items: JSON.parse(JSON.stringify(state.items))
    };
    templates.unshift(tpl);
    el('templateNameInput').value = '';
    persistTemplates();
    renderTemplates();
    showToast(ui.toastTemplateSaved);
  };

  el('exportBackupBtn').onclick = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJsonFile('pack-list-backup-' + stamp + '.json', {
      type: 'pack-list-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      state,
      templates
    });
    showToast(activeUi().toastBackupExported);
  };

  el('importBackupBtn').onclick = () => el('importFileInput').click();
  el('importFileInput').onchange = async () => {
    const input = el('importFileInput');
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const ui = activeUi();
    try {
      const text = await file.text();
      if (text.length > 2 * 1024 * 1024) throw Error('Too large');
      const data = JSON.parse(text);
      if ([data?.state, data?.template, data, ...(Array.isArray(data?.templates) ? data.templates : [])]
        .some(row => row?.items?.length > 400)) throw Error('Too many items');
      if (data && data.type === 'pack-list-backup' && data.state) {
        const cleanState = sanitizeState(data.state, activeShellLang());
        if (!cleanState) throw Error('Invalid state');
        const snap = captureSnapshot();
        state = cleanState;
        if (Array.isArray(data.templates)) {
          templates = data.templates.map(t => sanitizeTemplate(t, activeShellLang())).filter(Boolean);
        }
        editingItemId = null;
        persistState();
        persistTemplates();
        renderAll();
        showToast(ui.toastImportedBackup, makeUndoRestore(snap));
        return;
      }
      const candidate = data && data.type === 'pack-list-template' ? data.template : data;
      const tpl = sanitizeTemplate(candidate, activeShellLang());
      if (!tpl) throw Error('Invalid template');
      const snap = captureSnapshot();
      if (templates.some(row => row.id === tpl.id)) tpl.id = uid('tpl');
      templates.unshift(tpl);
      state = {
        schema: 1,
        unit: tpl.unit || state.unit,
        trip: sanitizeTrip({ ...tpl.trip, title: tpl.name, titleCustomized: true, starterId: '' }, activeShellLang()),
        items: tpl.items.map(item => ({ ...item, id: uid('item') })),
        collapsed: {},
        filter: 'all'
      };
      editingItemId = null;
      persistState();
      persistTemplates();
      setMobileTab('list');
      renderAll();
      showToast(ui.toastImportedTemplate, makeUndoRestore(snap));
    } catch {
      showToast(ui.toastImportFailed);
    }
  };

  // Help dialog
  const dialog = document.querySelector('dialog');
  el('help').onclick = () => dialog.showModal();
  el('openInstallHelp').onclick = () => dialog.showModal();

  // Boot
  applyTranslations();
  renderAll();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
