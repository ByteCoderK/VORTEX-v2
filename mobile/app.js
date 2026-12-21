// VORTEX portal - self-contained mockup.
// Device states, chat replies, and the activity feed are all local mock data.

const ICONS = {
  light:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 18.5h5M10.5 21.5h3"/><path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.66.5 1.15 1.27 1.15 2.1v.7h5.5v-.7c0-.83.49-1.6 1.15-2.1A6.5 6.5 0 0 0 12 2.5Z"/></svg>',
  wind:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/></svg>',
  ambient:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>',
  socket:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="9.6" cy="10.8" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.4" cy="10.8" r="1.1" fill="currentColor" stroke="none"/><path d="M8.8 15.2a4.2 4.2 0 0 0 6.4 0"/></svg>',
};

// Initial mock states: Light and Ambient are on, Wind and Socket are off.
const DEVICES = [
  { id: 'light', name: 'Light', icon: 'light', tint: '#ff9f0a', on: true },
  { id: 'wind', name: 'Wind', icon: 'wind', tint: '#30b0c7', on: false },
  { id: 'ambient', name: 'Ambient', icon: 'ambient', tint: '#5856d6', on: true },
  { id: 'socket', name: 'Socket', icon: 'socket', tint: '#34c759', on: false },
];

const ALIASES = {
  light: ['light', 'lights', 'lamp'],
  wind: ['wind', 'fan'],
  ambient: ['ambient'],
  socket: ['socket', 'plug', 'outlet'],
};

const CHIPS = ['Turn on the light', "What's the temperature?", 'Good night'];

const devicesEl = document.querySelector('#devices');
const summaryEl = document.querySelector('#summary');
const messagesEl = document.querySelector('#messages');
const chipsEl = document.querySelector('#chips');
const activityEl = document.querySelector('#activity');
const form = document.querySelector('#chat-form');
const input = document.querySelector('#chat-input');
const sendBtn = document.querySelector('#send');

// ---------- Devices ----------

function renderDevices() {
  devicesEl.replaceChildren();
  for (const device of DEVICES) {
    const card = document.createElement('article');
    card.className = `device${device.on ? ' on' : ''}`;
    card.style.setProperty('--tint', device.tint);
    card.innerHTML = `
      <div class="device-top">
        <div class="device-icon" aria-hidden="true">${ICONS[device.icon]}</div>
        <button class="switch" type="button" role="switch" aria-checked="${device.on}" aria-label="${device.name}"></button>
      </div>
      <div class="device-meta">
        <div class="device-name">${device.name}</div>
        <div class="device-state">${device.on ? 'On' : 'Off'}</div>
      </div>`;
    card.querySelector('.switch').addEventListener('click', () => toggleDevice(device.id));
    devicesEl.append(card);
  }
  const onCount = DEVICES.filter((d) => d.on).length;
  summaryEl.textContent = `${onCount} of ${DEVICES.length} on`;
}

function toggleDevice(id) {
  const device = DEVICES.find((d) => d.id === id);
  if (device) setDevice(device, !device.on);
}

function setDevice(device, on) {
  if (!device || device.on === on) return;
  device.on = on;
  renderDevices();
  logActivity(`${device.name} turned ${on ? 'on' : 'off'}`, device);
}

// ---------- Activity ----------

const ACTIVITY = [
  { icon: 'light', tint: '#ff9f0a', text: 'Light turned on', time: 'Now' },
  { icon: 'ambient', tint: '#5856d6', text: 'Evening scene activated', time: '8:42 PM' },
  { icon: 'wind', tint: '#30b0c7', text: 'Wind turned off', time: '8:15 PM' },
];

function renderActivity() {
  activityEl.replaceChildren();
  for (const item of ACTIVITY) {
    const row = document.createElement('li');
    row.className = 'row';

    const badge = document.createElement('span');
    badge.className = 'row-icon';
    badge.style.setProperty('--tint', item.tint);
    badge.innerHTML = ICONS[item.icon] || '';

    const text = document.createElement('span');
    text.className = 'row-text';
    text.textContent = item.text;

    const time = document.createElement('span');
    time.className = 'row-time';
    time.textContent = item.time;

    row.append(badge, text, time);
    activityEl.append(row);
  }
}

function logActivity(text, device) {
  ACTIVITY.unshift({ icon: device.icon, tint: device.tint, text, time: 'Now' });
  if (ACTIVITY.length > 6) ACTIVITY.pop();
  renderActivity();
}

// ---------- Chat ----------

let busy = false;

function updateSend() {
  sendBtn.disabled = input.value.trim().length === 0;
}

function addMessage(text, from) {
  const bubble = document.createElement('div');
  bubble.className = `bubble ${from}`;
  bubble.textContent = text;
  messagesEl.append(bubble);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function showTyping() {
  const bubble = document.createElement('div');
  bubble.className = 'bubble bot typing';
  bubble.innerHTML = '<i></i><i></i><i></i>';
  messagesEl.append(bubble);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return bubble;
}

function sendMessage(raw) {
  const text = raw.trim();
  if (!text || busy) return;
  busy = true;
  addMessage(text, 'user');
  input.value = '';
  updateSend();

  const typing = showTyping();
  window.setTimeout(() => {
    typing.remove();
    addMessage(reply(text), 'bot');
    busy = false;
  }, 750);
}

function findDevice(q) {
  return DEVICES.find((device) => ALIASES[device.id].some((alias) => q.includes(alias)));
}

// Predefined mock replies for the VORTEX chatbot.
function reply(raw) {
  const q = raw.toLowerCase();

  if (/good\s*night/.test(q)) {
    for (const device of DEVICES) setDevice(device, false);
    return 'Good night. Everything is off.';
  }

  if (/good\s*morning/.test(q)) {
    for (const device of DEVICES) setDevice(device, device.id === 'light' || device.id === 'ambient');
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

for (const text of CHIPS) {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'chip';
  chip.textContent = text;
  chip.addEventListener('click', () => sendMessage(text));
  chipsEl.append(chip);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener('input', updateSend);

renderDevices();
renderActivity();
addMessage("Hi. I'm VORTEX. How can I help?", 'bot');
updateSend();
