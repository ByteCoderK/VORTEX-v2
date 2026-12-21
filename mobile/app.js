// VORTEX portal - Apple-style mockup with an optional live backend adapter.
//
// Root pages (swipe):  Chat  <--  Home  -->  Devices
// Pushed screens:      Settings, Activity, AI Personality, Access
// Bottom sheets:       Add Device, Device Detail, Add Access Key, Server, Theme
//
// Everything works with local mock data. Setting a Server URL in
// Settings -> Server switches devices, chat, and activity to the FastAPI
// backend (GET /ping, GET /devices, POST /devices/{id}/state, POST /ask,
// GET /stream_logs).

// ---------------------------------------------------------------------------
// Icons (inline SF-style SVGs)
// ---------------------------------------------------------------------------

const ICONS = {
  light:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 18.5h5M10.5 21.5h3"/><path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.66.5 1.15 1.27 1.15 2.1v.7h5.5v-.7c0-.83.49-1.6 1.15-2.1A6.5 6.5 0 0 0 12 2.5Z"/></svg>',
  wind:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/></svg>',
  ambient:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>',
  socket:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="9.6" cy="10.8" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.4" cy="10.8" r="1.1" fill="currentColor" stroke="none"/><path d="M8.8 15.2a4.2 4.2 0 0 0 6.4 0"/></svg>',
  sunrise:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v3M5.8 7.8l2 2M18.2 7.8l-2 2"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M3 21h18M3 17h2M19 17h2"/></svg>',
  moon:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z"/></svg>',
  lock:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  grid:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
  clock:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  sparkles:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9Z"/></svg>',
  server:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>',
  copy:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  minus:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>',
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'vortex-portal-v2';
const GREETING = "Hi. I'm VORTEX. How can I help?";
const CHAT_LIMIT = 60;
const ACTIVITY_LIMIT = 40;

const TONES = [
  { id: 'balanced', name: 'Balanced', desc: 'Helpful, calm, and even-tempered.' },
  { id: 'concise', name: 'Concise', desc: 'Short, direct answers.' },
  { id: 'warm', name: 'Warm', desc: 'Friendly and encouraging.' },
  { id: 'playful', name: 'Playful', desc: 'Light and a little witty.' },
  { id: 'professional', name: 'Professional', desc: 'Clear and businesslike.' },
];

const THEMES = [
  { id: 'system', name: 'Automatic' },
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
];

const CHIPS = ['Turn on the light', "What's the temperature?", 'Good night'];

const ALIASES = {
  light: ['light', 'lights', 'lamp'],
  wind: ['wind', 'fan'],
  ambient: ['ambient'],
  socket: ['socket', 'plug', 'outlet'],
};

const DEVICE_TYPES = [
  { id: 'light', name: 'Light', icon: 'light', tint: '#ff9f0a', placeholder: 'Living Room Light' },
  { id: 'wind', name: 'Wind', icon: 'wind', tint: '#30b0c7', placeholder: 'Bedroom Fan' },
  { id: 'ambient', name: 'Ambient', icon: 'ambient', tint: '#5856d6', placeholder: 'Desk Ambient' },
  { id: 'socket', name: 'Socket', icon: 'socket', tint: '#34c759', placeholder: 'Kitchen Socket' },
];

const SCENES = [
  {
    id: 'morning',
    name: 'Good Morning',
    icon: 'sunrise',
    g1: '#ffb340',
    g2: '#ff9500',
    apply: { light: true, ambient: true, wind: false, socket: false },
    message: 'Good morning scene activated',
  },
  {
    id: 'evening',
    name: 'Evening',
    icon: 'ambient',
    g1: '#bf5af2',
    g2: '#5e5ce6',
    apply: { light: true, ambient: true, wind: true, socket: false },
    message: 'Evening scene activated',
  },
  {
    id: 'night',
    name: 'Good Night',
    icon: 'moon',
    g1: '#48486e',
    g2: '#1c1c3e',
    apply: { light: false, ambient: false, wind: false, socket: false },
    message: 'Good night scene activated',
  },
  {
    id: 'away',
    name: 'Away',
    icon: 'lock',
    g1: '#30b0c7',
    g2: '#0a84ff',
    apply: { light: false, ambient: false, wind: false, socket: true },
    message: 'Away scene activated',
  },
];

function freshState() {
  return {
    theme: 'system',
    serverUrl: '',
    personality: { tone: 'balanced', instructions: '', creativity: 50, autoRun: true },
    accessKeys: [],
    permissions: { devices: true, chat: true, activity: true },
    devices: [
      { id: 'light', name: 'Light', icon: 'light', tint: '#ff9f0a', on: true, level: 80 },
      { id: 'wind', name: 'Wind', icon: 'wind', tint: '#30b0c7', on: false, level: 40 },
      { id: 'ambient', name: 'Ambient', icon: 'ambient', tint: '#5856d6', on: true, level: 60 },
      { id: 'socket', name: 'Socket', icon: 'socket', tint: '#34c759', on: false, level: 100 },
    ],
    activity: [
      { icon: 'light', tint: '#ff9f0a', text: 'Light turned on', time: 'Now' },
      { icon: 'ambient', tint: '#5856d6', text: 'Evening scene activated', time: '8:42 PM' },
      { icon: 'wind', tint: '#30b0c7', text: 'Wind turned off', time: '8:15 PM' },
    ],
    messages: [{ from: 'bot', text: GREETING }],
  };
}

function loadState() {
  const base = freshState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    const devices = Array.isArray(saved.devices) && saved.devices.length ? saved.devices : base.devices;
    return {
      ...base,
      ...saved,
      personality: { ...base.personality, ...(saved.personality || {}) },
      permissions: { ...base.permissions, ...(saved.permissions || {}) },
      devices: devices.map((device) => ({ level: 50, ...device })),
      activity: Array.isArray(saved.activity) ? saved.activity : base.activity,
      messages: Array.isArray(saved.messages) && saved.messages.length ? saved.messages : base.messages,
      accessKeys: Array.isArray(saved.accessKeys) ? saved.accessKeys : [],
    };
  } catch {
    return base;
  }
}

const state = loadState();
const DEVICES = state.devices;
let serverOnline = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable - keep running in memory */
  }
}

// ---------------------------------------------------------------------------
// Elements
// ---------------------------------------------------------------------------

const $ = (selector) => document.querySelector(selector);

const pager = $('#pager');
const dotsEl = $('#dots');
const devicesEl = $('#devices');
const scenesEl = $('#scenes');
const overviewEl = $('#overview');
const messagesEl = $('#messages');
const chipsEl = $('#chips');
const activityEl = $('#activity');
const activityEmptyEl = $('#activity-empty');
const form = $('#chat-form');
const input = $('#chat-input');
const sendBtn = $('#send');
const toneListEl = $('#tone-list');
const instructionsEl = $('#personality-instructions');
const creativityEl = $('#creativity');
const creativityValueEl = $('#creativity-value');
const autoDeviceEl = $('#auto-device');
const accessListEl = $('#access-list');
const accessFormEl = $('#access-form');
const accessResultEl = $('#access-result');
const accessNameInput = $('#access-name');
const accessKeyTextEl = $('#access-key-text');
const deviceTypesEl = $('#device-types');
const deviceNameInput = $('#device-name');
const serverUrlInput = $('#server-url');
const serverDotEl = $('#server-dot');
const serverStatusTextEl = $('#server-status-text');
const themeListEl = $('#theme-list');
const detailNameEl = $('#detail-name');
const detailIconEl = $('#detail-icon');
const detailStateEl = $('#detail-state');
const detailSwitchEl = $('#detail-switch');
const detailSliderWrap = $('#detail-slider-wrap');
const detailLevelEl = $('#detail-level');
const detailLevelLabel = $('#detail-level-label');
const detailLevelValue = $('#detail-level-value');
const backdrop = $('#sheet-backdrop');
const toastEl = $('#toast');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let toastTimer = null;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 1900);
}

function toneName(id) {
  return (TONES.find((tone) => tone.id === id) || TONES[0]).name;
}

function themeName(id) {
  return (THEMES.find((theme) => theme.id === id) || THEMES[0]).name;
}

function levelLabel(device) {
  if (device.icon === 'socket') return null;
  return device.icon === 'wind' ? 'Speed' : 'Brightness';
}

function normalizeUrl(raw) {
  let value = String(raw || '').trim().replace(/\/+$/, '');
  if (!value) return '';
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    new URL(value);
    return value;
  } catch {
    return '';
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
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
}

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

function resolvedTheme() {
  if (state.theme === 'light' || state.theme === 'dark') return state.theme;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme() {
  const root = document.documentElement;
  if (state.theme === 'light' || state.theme === 'dark') root.dataset.theme = state.theme;
  else delete root.dataset.theme;
  const meta = $('#theme-color');
  if (meta) meta.setAttribute('content', resolvedTheme() === 'dark' ? '#000000' : '#f2f2f7');
}

if (window.matchMedia) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystemThemeChange = () => {
    if (state.theme === 'system') applyTheme();
  };
  if (media.addEventListener) media.addEventListener('change', onSystemThemeChange);
  else if (media.addListener) media.addListener(onSystemThemeChange);
}

// ---------------------------------------------------------------------------
// Backend adapter (FastAPI: vortex_api.py)
// ---------------------------------------------------------------------------

const Backend = {
  async ping(url) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch(`${url}/ping`, { signal: controller.signal, cache: 'no-store' });
      return response.ok;
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  },

  authHeaders(extra = {}) {
    const headers = { ...extra };
    const key = state.accessKeys[0];
    if (key && key.key) headers.Authorization = `Bearer ${key.key}`;
    return headers;
  },

  // POST /ask  { query, personality... } -> { ATLAS: string }
  async ask(query) {
    if (!state.serverUrl || !state.permissions.chat) return null;
    try {
      const response = await fetch(`${state.serverUrl}/ask`, {
        method: 'POST',
        headers: this.authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          query,
          personality: state.personality.tone,
          instructions: state.personality.instructions,
          creativity: state.personality.creativity,
          auto_run: state.personality.autoRun,
        }),
      });
      if (!response.ok) return null;
      const data = await response.json();
      return typeof data.ATLAS === 'string' && data.ATLAS.trim() ? data.ATLAS.trim() : null;
    } catch {
      return null;
    }
  },

  // GET /devices -> { devices: [{ id, label, icon, state }] }
  async syncDevices() {
    if (!state.serverUrl || !state.permissions.devices) return;
    try {
      const response = await fetch(`${state.serverUrl}/devices`, { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data.devices)) return;
      const iconMap = { LIGHT: 'light', FAN: 'wind', AMBIENT: 'ambient', POWER: 'socket' };
      for (const remote of data.devices) {
        const id = String(remote.id || '').toLowerCase();
        const local = DEVICES.find((device) => device.id === id && !device.custom);
        if (!local) continue;
        local.on = String(remote.state || '').toUpperCase() === 'ON';
        const mappedIcon = iconMap[String(remote.icon || '').toUpperCase()];
        if (mappedIcon) local.icon = mappedIcon;
      }
      renderDevices();
      renderOverview();
      saveState();
    } catch {
      /* offline - keep local state */
    }
  },

  // POST /devices/{id}/state  { state: "ON" | "OFF" }
  async setState(device, on) {
    if (!state.serverUrl || device.custom || !state.permissions.devices) return true;
    try {
      const response = await fetch(`${state.serverUrl}/devices/${encodeURIComponent(device.id)}/state`, {
        method: 'POST',
        headers: this.authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ state: on ? 'ON' : 'OFF' }),
      });
      return response.ok;
    } catch {
      return false;
    }
  },
};

// ---------------------------------------------------------------------------
// Overlay navigation (screens + sheets) with Android back-button support
// ---------------------------------------------------------------------------

const overlayStack = [];
let pendingClose = false;

function openOverlay(type, id, options = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  if (type === 'sheet') backdrop.classList.add('open');
  if (type === 'screen' && options.back) {
    const label = el.querySelector('.nav-back-text');
    if (label) label.textContent = options.back;
  }
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
  overlayStack.push({ type, id });
  if (type === 'screen') onScreenOpened(id);
  history.pushState({ overlay: overlayStack.length }, '');
}

function closeTopOverlay() {
  if (pendingClose || !overlayStack.length) return;
  pendingClose = true;
  history.back();
  window.setTimeout(() => {
    pendingClose = false;
  }, 600);
}

window.addEventListener('popstate', () => {
  pendingClose = false;
  const top = overlayStack.pop();
  if (!top) return;
  const el = document.getElementById(top.id);
  if (!el) return;
  el.classList.remove('open');
  el.setAttribute('aria-hidden', 'true');
  if (top.type === 'sheet') {
    if (!overlayStack.some((item) => item.type === 'sheet')) backdrop.classList.remove('open');
    onSheetClosed(top.id);
  } else {
    onScreenClosed(top.id);
  }
});

function onScreenOpened(id) {
  if (id === 'screen-activity') startLogStream();
  if (id === 'screen-access') renderAccessList();
  if (id === 'screen-settings') refreshSummaries();
}

function onScreenClosed(id) {
  if (id === 'screen-activity') stopLogStream();
  if (id === 'screen-personality') personalityDraft = null;
}

function onSheetClosed(id) {
  if (id === 'sheet-detail') detailDeviceId = null;
}

// ---------------------------------------------------------------------------
// Pager: Chat | Home | Devices
// ---------------------------------------------------------------------------

const PAGE_COUNT = 3;
const dotButtons = [];

function pageIndex() {
  return Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth));
}

function goToPage(index, behavior = 'smooth') {
  const clamped = Math.max(0, Math.min(PAGE_COUNT - 1, index));
  pager.scrollTo({ left: clamped * pager.clientWidth, behavior });
}

function updateDots() {
  const current = pageIndex();
  dotButtons.forEach((dot, index) => {
    dot.classList.toggle('active', index === current);
    dot.setAttribute('aria-current', index === current ? 'page' : 'false');
  });
}

let scrollRaf = 0;

function initPager() {
  ['Chat', 'Home', 'Devices'].forEach((label, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('aria-label', label);
    dot.addEventListener('click', () => goToPage(index));
    dotsEl.append(dot);
    dotButtons.push(dot);
  });

  pager.addEventListener(
    'scroll',
    () => {
      window.cancelAnimationFrame(scrollRaf);
      scrollRaf = window.requestAnimationFrame(updateDots);
    },
    { passive: true },
  );

  window.addEventListener('resize', () => {
    const current = pageIndex();
    pager.scrollLeft = current * pager.clientWidth;
    updateDots();
  });

  pager.scrollLeft = pager.clientWidth; // start on Home
  updateDots();
}

// ---------------------------------------------------------------------------
// Devices
// ---------------------------------------------------------------------------

function refreshDeviceViews(device) {
  renderDevices();
  renderOverview();
  if (detailDeviceId && detailDeviceId === device.id) renderDetail();
}

async function setDevice(device, on, { silent = false } = {}) {
  if (!device || device.on === on) return;
  const previous = device.on;
  device.on = on;
  refreshDeviceViews(device);
  if (!silent) logActivity(`${device.name} turned ${on ? 'on' : 'off'}`, device);
  saveState();

  const ok = await Backend.setState(device, on);
  if (!ok) {
    device.on = previous;
    refreshDeviceViews(device);
    if (!silent) {
      logActivity(`${device.name} did not respond`, device);
      toast('Server unreachable');
    }
    saveState();
  }
}

function toggleDevice(id) {
  const device = DEVICES.find((item) => item.id === id);
  if (device) setDevice(device, !device.on);
}

function renderDevices() {
  devicesEl.replaceChildren();
  for (const device of DEVICES) {
    const card = document.createElement('article');
    card.className = `device${device.on ? ' on' : ''}`;
    card.style.setProperty('--tint', device.tint);
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-label', `${device.name}, ${device.on ? 'on' : 'off'}`);

    const top = document.createElement('div');
    top.className = 'device-top';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'device-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = ICONS[device.icon] || ICONS.light;

    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'switch';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', String(device.on));
    sw.setAttribute('aria-label', `${device.name} power`);
    sw.addEventListener('click', (event) => {
      event.stopPropagation();
      setDevice(device, !device.on);
    });

    top.append(iconWrap, sw);

    const meta = document.createElement('div');
    meta.className = 'device-meta';
    const nameEl = document.createElement('div');
    nameEl.className = 'device-name';
    nameEl.textContent = device.name;
    const stateEl = document.createElement('div');
    stateEl.className = 'device-state';
    stateEl.textContent = device.on ? 'On' : 'Off';
    meta.append(nameEl, stateEl);

    card.append(top, meta);
    card.addEventListener('click', () => openDeviceDetail(device.id));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDeviceDetail(device.id);
      }
    });

    devicesEl.append(card);
  }
}

// ---------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------

function renderScenes() {
  scenesEl.replaceChildren();
  for (const scene of SCENES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scene';
    button.style.setProperty('--g1', scene.g1);
    button.style.setProperty('--g2', scene.g2);

    const iconWrap = document.createElement('span');
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = ICONS[scene.icon] || ICONS.sparkles;

    const nameEl = document.createElement('span');
    nameEl.className = 'scene-name';
    nameEl.textContent = scene.name;

    button.append(iconWrap, nameEl);
    button.addEventListener('click', () => applyScene(scene));
    scenesEl.append(button);
  }
}

function applyScene(scene) {
  for (const device of DEVICES) {
    if (Object.prototype.hasOwnProperty.call(scene.apply, device.id)) {
      setDevice(device, scene.apply[device.id], { silent: true });
    }
  }
  logActivity(scene.message, { icon: scene.icon, tint: scene.g1 });
  toast(`${scene.name} applied`);
}

// ---------------------------------------------------------------------------
// Overview tiles
// ---------------------------------------------------------------------------

function renderOverview() {
  overviewEl.replaceChildren();
  const onCount = DEVICES.filter((device) => device.on).length;
  const latest = state.activity[0] ? state.activity[0].text : 'No activity';
  const tiles = [
    {
      icon: 'grid',
      tint: '#007aff',
      name: 'Devices',
      value: `${onCount} of ${DEVICES.length} on`,
      action: () => goToPage(2),
    },
    {
      icon: 'clock',
      tint: '#ff9f0a',
      name: 'Activity',
      value: latest,
      action: () => openOverlay('screen', 'screen-activity', { back: 'Home' }),
    },
    {
      icon: 'sparkles',
      tint: '#af52de',
      name: 'AI Personality',
      value: toneName(state.personality.tone),
      action: () => openPersonalityScreen('Home'),
    },
    {
      icon: 'server',
      tint: '#34c759',
      name: 'Server',
      value: state.serverUrl ? (serverOnline ? 'Connected' : 'Offline') : 'Mock mode',
      action: () => openServerSheet(),
    },
  ];

  for (const tile of tiles) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';

    const iconWrap = document.createElement('span');
    iconWrap.className = 'tile-icon';
    iconWrap.style.setProperty('--tint', tile.tint);
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = ICONS[tile.icon];

    const textWrap = document.createElement('span');
    textWrap.className = 'tile-text';
    const nameEl = document.createElement('span');
    nameEl.className = 'tile-name';
    nameEl.textContent = tile.name;
    const valueEl = document.createElement('span');
    valueEl.className = 'tile-value';
    valueEl.textContent = tile.value;
    textWrap.append(nameEl, valueEl);

    button.append(iconWrap, textWrap);
    button.addEventListener('click', tile.action);
    overviewEl.append(button);
  }
}

// ---------------------------------------------------------------------------
// Activity
// ---------------------------------------------------------------------------

let logStream = null;
let logFlushScheduled = false;

function renderActivity() {
  activityEl.replaceChildren();
  activityEmptyEl.hidden = state.activity.length > 0;
  for (const item of state.activity) {
    const row = document.createElement('li');
    row.className = 'row';

    const badge = document.createElement('span');
    badge.className = 'row-icon';
    badge.style.setProperty('--tint', item.tint || '#8e8e93');
    badge.setAttribute('aria-hidden', 'true');
    badge.innerHTML = ICONS[item.icon] || ICONS.server;

    const text = document.createElement('span');
    text.className = 'row-text';
    text.textContent = item.text;

    const time = document.createElement('span');
    time.className = 'row-time';
    time.textContent = item.time || 'Now';

    row.append(badge, text, time);
    activityEl.append(row);
  }
}

function logActivity(text, meta = {}) {
  state.activity.unshift({
    icon: meta.icon || 'server',
    tint: meta.tint || '#8e8e93',
    text,
    time: 'Now',
  });
  if (state.activity.length > ACTIVITY_LIMIT) state.activity.length = ACTIVITY_LIMIT;
  saveState();
  renderActivity();
  refreshSummaries();
}

function queueLogLine(line) {
  state.activity.unshift({ icon: 'server', tint: '#34c759', text: line, time: 'Now' });
  if (state.activity.length > ACTIVITY_LIMIT) state.activity.length = ACTIVITY_LIMIT;
  if (logFlushScheduled) return;
  logFlushScheduled = true;
  window.requestAnimationFrame(() => {
    logFlushScheduled = false;
    saveState();
    renderActivity();
    refreshSummaries();
  });
}

function startLogStream() {
  stopLogStream();
  if (!state.serverUrl || !state.permissions.activity || typeof EventSource === 'undefined') return;
  try {
    logStream = new EventSource(`${state.serverUrl}/stream_logs`);
    logStream.onmessage = (event) => {
      const line = String(event.data || '').trim();
      if (line) queueLogLine(line);
    };
  } catch {
    logStream = null;
  }
}

function stopLogStream() {
  if (logStream) {
    logStream.close();
    logStream = null;
  }
}

// ---------------------------------------------------------------------------
// Settings summaries
// ---------------------------------------------------------------------------

function updateSettingsValues() {
  $('#settings-activity-count').textContent = `${state.activity.length}`;
  $('#settings-access-count').textContent = `${state.accessKeys.length}`;
  $('#settings-personality-value').textContent = toneName(state.personality.tone);
  $('#settings-server-value').textContent = state.serverUrl ? (serverOnline ? 'Connected' : 'Offline') : 'Mock mode';
  $('#settings-theme-value').textContent = themeName(state.theme);
  $('#settings-version').textContent = (window.VORTEX_BUILD && window.VORTEX_BUILD.version) || 'dev';
}

function refreshSummaries() {
  renderOverview();
  updateSettingsValues();
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

let busy = false;

function updateSend() {
  sendBtn.disabled = input.value.trim().length === 0;
}

function scrollMessages() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function appendBubble(text, from, animate = true) {
  const bubble = document.createElement('div');
  bubble.className = `bubble ${from}`;
  bubble.textContent = text;
  if (!animate) bubble.style.animation = 'none';
  messagesEl.append(bubble);
  scrollMessages();
  return bubble;
}

function renderChat() {
  messagesEl.replaceChildren();
  for (const message of state.messages) appendBubble(message.text, message.from, false);
  scrollMessages();
}

function addMessage(text, from) {
  state.messages.push({ from, text });
  if (state.messages.length > CHAT_LIMIT) state.messages.shift();
  saveState();
  appendBubble(text, from);
}

function showTyping() {
  const bubble = document.createElement('div');
  bubble.className = 'bubble bot typing';
  bubble.innerHTML = '<i></i><i></i><i></i>';
  messagesEl.append(bubble);
  scrollMessages();
  return bubble;
}

async function sendMessage(raw) {
  const text = String(raw || '').trim();
  if (!text || busy) return;
  busy = true;
  addMessage(text, 'user');
  input.value = '';
  updateSend();

  const typing = showTyping();
  const started = Date.now();
  let answer = null;

  if (state.serverUrl && state.permissions.chat) {
    answer = await Backend.ask(text);
    if (answer) await Backend.syncDevices();
  }
  if (!answer) answer = mockReply(text);

  const wait = Math.max(0, 650 - (Date.now() - started));
  window.setTimeout(() => {
    typing.remove();
    addMessage(answer, 'bot');
    busy = false;
  }, wait);
}

function findDevice(q) {
  return DEVICES.find((device) => {
    if (device.custom) return q.includes(device.name.toLowerCase());
    return (ALIASES[device.id] || []).some((alias) => q.includes(alias));
  });
}

// Predefined replies used when no backend server is configured.
function mockReply(raw) {
  const q = raw.toLowerCase();

  if (/good\s*night/.test(q)) {
    for (const device of DEVICES) setDevice(device, false, { silent: true });
    logActivity('Good night scene activated', { icon: 'moon', tint: '#48486e' });
    return 'Good night. Everything is off.';
  }

  if (/good\s*morning/.test(q)) {
    for (const device of DEVICES) {
      setDevice(device, device.id === 'light' || device.id === 'ambient', { silent: true });
    }
    logActivity('Good morning scene activated', { icon: 'sunrise', tint: '#ffb340' });
    return 'Good morning. Light and ambient are on.';
  }

  const device = findDevice(q);
  if (device) {
    const wantsOff = /\boff\b|\bdisable\b|\bstop\b|\bshut\b/.test(q);
    const wantsOn = /\bon\b|\benable\b|\bstart\b/.test(q);
    if (wantsOn && !wantsOff) {
      setDevice(device, true);
      return `${device.name} is on.`;
    }
    if (wantsOff && !wantsOn) {
      setDevice(device, false);
      return `${device.name} is off.`;
    }
  }

  if (/\b(temperature|temp|weather|warm|cold)\b/.test(q)) {
    return "It's 24° inside. Clear skies outside.";
  }
  if (/^(hi|hello|hey|yo)\b/.test(q)) {
    return 'Hello. How can I help?';
  }
  if (/\b(thanks|thank you)\b/.test(q)) {
    return "You're welcome.";
  }
  if (/\b(help|what can you do)\b/.test(q)) {
    return 'Ask me to turn any device on or off, or try "Good night".';
  }
  return 'I can control the light, wind, ambient, and socket. Try "turn on the light".';
}

function renderChips() {
  chipsEl.replaceChildren();
  for (const text of CHIPS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = text;
    chip.addEventListener('click', () => sendMessage(text));
    chipsEl.append(chip);
  }
}

// ---------------------------------------------------------------------------
// Device detail sheet
// ---------------------------------------------------------------------------

let detailDeviceId = null;

function currentDetailDevice() {
  return DEVICES.find((device) => device.id === detailDeviceId);
}

function renderDetail() {
  const device = currentDetailDevice();
  if (!device) return;
  detailNameEl.textContent = device.name;
  detailIconEl.style.setProperty('--tint', device.tint);
  detailIconEl.classList.toggle('off', !device.on);
  detailIconEl.innerHTML = ICONS[device.icon] || ICONS.light;
  detailStateEl.textContent = device.on ? 'On' : 'Off';
  detailSwitchEl.setAttribute('aria-checked', String(device.on));

  const label = levelLabel(device);
  detailSliderWrap.hidden = !label;
  if (label) {
    const level = device.level ?? 50;
    detailLevelLabel.textContent = label;
    detailLevelEl.value = String(level);
    detailLevelValue.textContent = `${level}%`;
  }
}

function openDeviceDetail(deviceId) {
  const device = DEVICES.find((item) => item.id === deviceId);
  if (!device) return;
  detailDeviceId = device.id;
  renderDetail();
  openOverlay('sheet', 'sheet-detail');
}

// ---------------------------------------------------------------------------
// Add device sheet
// ---------------------------------------------------------------------------

let newDeviceType = 'light';

function renderDeviceTypes() {
  deviceTypesEl.replaceChildren();
  for (const type of DEVICE_TYPES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `type-option${newDeviceType === type.id ? ' selected' : ''}`;
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', String(newDeviceType === type.id));

    const iconWrap = document.createElement('span');
    iconWrap.className = 'type-icon';
    iconWrap.style.setProperty('--tint', type.tint);
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = ICONS[type.icon];

    const label = document.createElement('span');
    label.textContent = type.name;

    button.append(iconWrap, label);
    button.addEventListener('click', () => {
      newDeviceType = type.id;
      deviceNameInput.placeholder = type.placeholder;
      renderDeviceTypes();
    });
    deviceTypesEl.append(button);
  }
}

function openAddDeviceSheet() {
  newDeviceType = 'light';
  deviceNameInput.value = '';
  deviceNameInput.placeholder = DEVICE_TYPES[0].placeholder;
  renderDeviceTypes();
  openOverlay('sheet', 'sheet-device');
}

function createDevice() {
  const type = DEVICE_TYPES.find((item) => item.id === newDeviceType) || DEVICE_TYPES[0];
  const name = deviceNameInput.value.trim() || type.placeholder;
  const device = {
    id: `custom-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`,
    name,
    icon: type.icon,
    tint: type.tint,
    on: false,
    level: type.id === 'socket' ? 100 : 50,
    custom: true,
  };
  DEVICES.push(device);
  state.devices = DEVICES;
  saveState();
  renderDevices();
  logActivity(`Added ${device.name}`, device);
  toast(`${device.name} added`);
  closeTopOverlay();
}

// ---------------------------------------------------------------------------
// AI Personality screen
// ---------------------------------------------------------------------------

let personalityDraft = null;

function renderToneList() {
  toneListEl.replaceChildren();
  for (const tone of TONES) {
    const selected = personalityDraft && personalityDraft.tone === tone.id;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `choice${selected ? ' selected' : ''}`;
    row.setAttribute('role', 'radio');
    row.setAttribute('aria-checked', String(selected));

    const textWrap = document.createElement('span');
    textWrap.className = 'choice-text';
    const nameEl = document.createElement('span');
    nameEl.className = 'choice-name';
    nameEl.textContent = tone.name;
    const descEl = document.createElement('span');
    descEl.className = 'choice-desc';
    descEl.textContent = tone.desc;
    textWrap.append(nameEl, descEl);

    const check = document.createElement('span');
    check.className = 'choice-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = ICONS.check;

    row.append(textWrap, check);
    row.addEventListener('click', () => {
      if (!personalityDraft) return;
      personalityDraft.tone = tone.id;
      renderToneList();
    });
    toneListEl.append(row);
  }
}

function openPersonalityScreen(fromLabel = 'Settings') {
  personalityDraft = { ...state.personality };
  renderToneList();
  instructionsEl.value = personalityDraft.instructions || '';
  creativityEl.value = String(personalityDraft.creativity ?? 50);
  creativityValueEl.textContent = `${creativityEl.value}%`;
  autoDeviceEl.setAttribute('aria-checked', String(!!personalityDraft.autoRun));
  openOverlay('screen', 'screen-personality', { back: fromLabel });
}

function savePersonality() {
  if (!personalityDraft) return;
  state.personality = {
    tone: personalityDraft.tone,
    instructions: instructionsEl.value.trim(),
    creativity: Number(creativityEl.value),
    autoRun: !!personalityDraft.autoRun,
  };
  saveState();
  refreshSummaries();
  toast('Personality saved');
  closeTopOverlay();
}

// ---------------------------------------------------------------------------
// Access screen
// ---------------------------------------------------------------------------

let pendingAccessKey = null;

function maskKey(key) {
  const value = String(key || '');
  return value.length > 14 ? `${value.slice(0, 7)}••••••••${value.slice(-4)}` : value;
}

function generateKey() {
  const bytes = new Uint8Array(18);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `vx_live_${hex}`;
}

function renderAccessList() {
  accessListEl.replaceChildren();
  if (!state.accessKeys.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-row';
    empty.textContent = 'No access keys yet';
    accessListEl.append(empty);
    return;
  }

  for (const item of state.accessKeys) {
    const row = document.createElement('div');
    row.className = 'access-row';

    const textWrap = document.createElement('div');
    textWrap.className = 'access-text';
    const nameEl = document.createElement('div');
    nameEl.className = 'access-name';
    nameEl.textContent = item.name;
    const keyEl = document.createElement('div');
    keyEl.className = 'access-key';
    keyEl.textContent = maskKey(item.key);
    textWrap.append(nameEl, keyEl);

    const actions = document.createElement('div');
    actions.className = 'access-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'mini-btn';
    copyBtn.setAttribute('aria-label', `Copy ${item.name} key`);
    copyBtn.innerHTML = ICONS.copy;
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(item.key);
      toast(ok ? 'Key copied' : 'Copy failed');
    });

    const revokeBtn = document.createElement('button');
    revokeBtn.type = 'button';
    revokeBtn.className = 'mini-btn danger';
    revokeBtn.setAttribute('aria-label', `Revoke ${item.name} key`);
    revokeBtn.innerHTML = ICONS.minus;
    revokeBtn.addEventListener('click', () => {
      state.accessKeys = state.accessKeys.filter((key) => key.id !== item.id);
      saveState();
      renderAccessList();
      updateSettingsValues();
      toast('Access revoked');
    });

    actions.append(copyBtn, revokeBtn);
    row.append(textWrap, actions);
    accessListEl.append(row);
  }
}

function openAddAccessSheet() {
  pendingAccessKey = null;
  accessNameInput.value = '';
  accessFormEl.hidden = false;
  accessResultEl.hidden = true;
  openOverlay('sheet', 'sheet-access');
}

function createAccessKey() {
  const name = accessNameInput.value.trim() || 'Access Key';
  const key = generateKey();
  state.accessKeys.push({
    id: `key-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`,
    name,
    key,
    created: Date.now(),
  });
  saveState();
  renderAccessList();
  updateSettingsValues();
  pendingAccessKey = key;
  accessKeyTextEl.textContent = key;
  accessFormEl.hidden = true;
  accessResultEl.hidden = false;
}

// ---------------------------------------------------------------------------
// Theme sheet
// ---------------------------------------------------------------------------

function renderThemeList() {
  themeListEl.replaceChildren();
  for (const theme of THEMES) {
    const selected = state.theme === theme.id;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `choice${selected ? ' selected' : ''}`;
    row.setAttribute('role', 'radio');
    row.setAttribute('aria-checked', String(selected));

    const textWrap = document.createElement('span');
    textWrap.className = 'choice-text';
    const nameEl = document.createElement('span');
    nameEl.className = 'choice-name';
    nameEl.textContent = theme.name;
    textWrap.append(nameEl);

    const check = document.createElement('span');
    check.className = 'choice-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = ICONS.check;

    row.append(textWrap, check);
    row.addEventListener('click', () => {
      state.theme = theme.id;
      saveState();
      applyTheme();
      renderThemeList();
      updateSettingsValues();
    });
    themeListEl.append(row);
  }
}

// ---------------------------------------------------------------------------
// Server sheet
// ---------------------------------------------------------------------------

function setSheetStatus(text, cls = '') {
  serverDotEl.className = `status-dot${cls ? ` ${cls}` : ''}`;
  serverStatusTextEl.textContent = text;
}

function openServerSheet() {
  serverUrlInput.value = state.serverUrl;
  if (!state.serverUrl) setSheetStatus('Mock mode', '');
  else setSheetStatus(serverOnline ? 'Connected' : 'Offline', serverOnline ? 'ok' : 'bad');
  openOverlay('sheet', 'sheet-server');
}

async function testServerFromSheet() {
  const raw = serverUrlInput.value;
  const url = normalizeUrl(raw);
  if (raw.trim() && !url) {
    setSheetStatus('Invalid URL', 'bad');
    return;
  }
  if (!url) {
    setSheetStatus('Mock mode', '');
    return;
  }
  setSheetStatus('Testing…', '');
  const ok = await Backend.ping(url);
  setSheetStatus(ok ? 'Connected' : 'Unreachable', ok ? 'ok' : 'bad');
}

async function saveServerFromSheet() {
  const raw = serverUrlInput.value;
  const url = normalizeUrl(raw);
  if (raw.trim() && !url) {
    setSheetStatus('Invalid URL', 'bad');
    return;
  }
  state.serverUrl = url;
  saveState();
  serverOnline = false;
  stopLogStream();

  if (url) {
    setSheetStatus('Testing…', '');
    serverOnline = await Backend.ping(url);
    setSheetStatus(serverOnline ? 'Connected' : 'Unreachable', serverOnline ? 'ok' : 'bad');
    if (serverOnline) await Backend.syncDevices();
  }

  updateSettingsValues();
  renderOverview();
  toast(url ? (serverOnline ? 'Server connected' : 'Saved — server unreachable') : 'Using mock data');
  closeTopOverlay();
}

// ---------------------------------------------------------------------------
// Event wiring
// ---------------------------------------------------------------------------

function setSwitch(el, checked) {
  el.setAttribute('aria-checked', String(checked));
}

function bindEvents() {
  // Back buttons, close buttons, backdrop
  for (const button of document.querySelectorAll('[data-back], [data-close-overlay]')) {
    button.addEventListener('click', closeTopOverlay);
  }
  backdrop.addEventListener('click', () => {
    const top = overlayStack[overlayStack.length - 1];
    if (top && top.type === 'sheet') closeTopOverlay();
  });

  // Home header gear + settings rows
  $('#open-settings').addEventListener('click', () => {
    refreshSummaries();
    openOverlay('screen', 'screen-settings', { back: 'Home' });
  });

  for (const button of document.querySelectorAll('[data-open]')) {
    button.addEventListener('click', () => {
      const id = button.dataset.open;
      if (id === 'screen-personality') openPersonalityScreen('Settings');
      else openOverlay('screen', id, { back: 'Settings' });
    });
  }

  // Chat
  renderChips();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });
  input.addEventListener('input', updateSend);
  $('#clear-chat').addEventListener('click', () => {
    if (busy) return;
    state.messages = [{ from: 'bot', text: GREETING }];
    saveState();
    renderChat();
    toast('New chat');
  });

  // Devices
  $('#add-device').addEventListener('click', openAddDeviceSheet);
  $('#device-create').addEventListener('click', createDevice);
  deviceNameInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') createDevice();
  });

  detailSwitchEl.addEventListener('click', () => {
    const device = currentDetailDevice();
    if (device) setDevice(device, !device.on);
  });
  detailLevelEl.addEventListener('input', () => {
    const device = currentDetailDevice();
    if (!device) return;
    device.level = Number(detailLevelEl.value);
    detailLevelValue.textContent = `${device.level}%`;
    if (device.level > 0 && !device.on) setDevice(device, true, { silent: true });
    saveState();
  });
  detailLevelEl.addEventListener('change', () => {
    const device = currentDetailDevice();
    if (!device) return;
    const label = levelLabel(device) || 'Level';
    logActivity(`${device.name} ${label.toLowerCase()} set to ${device.level}%`, device);
  });

  // Activity screen
  $('#clear-activity').addEventListener('click', () => {
    state.activity = [];
    saveState();
    renderActivity();
    refreshSummaries();
    toast('Activity cleared');
  });

  // Personality screen
  creativityEl.addEventListener('input', () => {
    creativityValueEl.textContent = `${creativityEl.value}%`;
    if (personalityDraft) personalityDraft.creativity = Number(creativityEl.value);
  });
  autoDeviceEl.addEventListener('click', () => {
    if (!personalityDraft) return;
    personalityDraft.autoRun = !personalityDraft.autoRun;
    setSwitch(autoDeviceEl, personalityDraft.autoRun);
  });
  $('#save-personality').addEventListener('click', savePersonality);

  // Access screen
  $('#add-access').addEventListener('click', openAddAccessSheet);
  $('#access-create').addEventListener('click', createAccessKey);
  accessNameInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') createAccessKey();
  });
  $('#copy-access-key').addEventListener('click', async () => {
    if (!pendingAccessKey) return;
    const ok = await copyText(pendingAccessKey);
    toast(ok ? 'Key copied' : 'Copy failed');
  });
  $('#access-done').addEventListener('click', closeTopOverlay);

  const permBindings = [
    ['#perm-devices', 'devices'],
    ['#perm-chat', 'chat'],
    ['#perm-activity', 'activity'],
  ];
  for (const [selector, key] of permBindings) {
    const el = $(selector);
    setSwitch(el, state.permissions[key]);
    el.addEventListener('click', () => {
      state.permissions[key] = !state.permissions[key];
      setSwitch(el, state.permissions[key]);
      saveState();
      if (key === 'devices' && state.permissions[key]) Backend.syncDevices();
      if (key === 'activity') {
        if (state.permissions[key]) {
          const activityOpen = document.getElementById('screen-activity').classList.contains('open');
          if (activityOpen) startLogStream();
        } else {
          stopLogStream();
        }
      }
    });
  }

  // Server sheet
  $('#open-server').addEventListener('click', openServerSheet);
  $('#server-test').addEventListener('click', testServerFromSheet);
  $('#server-save').addEventListener('click', saveServerFromSheet);
  serverUrlInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') saveServerFromSheet();
  });

  // Theme sheet
  $('#open-appearance').addEventListener('click', () => {
    renderThemeList();
    openOverlay('sheet', 'sheet-appearance');
  });
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------

function init() {
  applyTheme();
  renderDevices();
  renderScenes();
  renderActivity();
  renderAccessList();
  renderOverview();
  updateSettingsValues();
  renderChat();
  updateSend();
  bindEvents();
  initPager();

  if (state.serverUrl) {
    Backend.ping(state.serverUrl).then(async (ok) => {
      serverOnline = ok;
      updateSettingsValues();
      renderOverview();
      if (ok) await Backend.syncDevices();
    });
  }
}

init();
