const bootScreen = document.getElementById('bootScreen');
const bootBar = document.getElementById('bootBar');
const desktop = document.getElementById('desktop');
const clock = document.getElementById('clock');
const date = document.getElementById('date');
const cpuStat = document.getElementById('cpuStat');
const memStat = document.getElementById('memStat');
const windowLayer = document.getElementById('windowLayer');
const template = document.getElementById('windowTemplate');
const notificationStack = document.getElementById('notificationStack');
const palette = document.getElementById('palette');
const paletteInput = document.getElementById('paletteInput');
const paletteList = document.getElementById('paletteList');

let z = 20;
const paletteCommands = ['open terminal', 'open notes', 'open files', 'open settings', 'open music', 'open paint', 'toggle theme', 'show notification'];
const fakeFiles = ['mission_report.txt', 'alpha-drone.log', 'vault.key', 'satellite-map.png', 'system_core.cfg', 'kunal_signature.sig'];

function runBoot() {
  let progress = 0;
  const timer = setInterval(() => {
    progress += 4 + Math.random() * 4;
    bootBar.style.width = `${Math.min(progress, 100)}%`;
    if (progress >= 100) {
      clearInterval(timer);
      bootScreen.style.opacity = '0';
      bootScreen.style.pointerEvents = 'none';
      desktop.classList.add('active');
      setTimeout(() => bootScreen.remove(), 450);
      toast('Welcome Commander', 'DoomsageOS by kunal dewangan is ready.');
    }
  }, 75);
}

function tickClock() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  date.textContent = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  cpuStat.textContent = `${Math.floor(16 + Math.random() * 50)}%`;
  memStat.textContent = `${Math.floor(30 + Math.random() * 45)}%`;
}

function toast(title, msg) {
  const node = document.createElement('article');
  node.className = 'toast';
  node.innerHTML = `<strong>${title}</strong><p>${msg}</p>`;
  notificationStack.prepend(node);
  setTimeout(() => node.remove(), 3200);
}

function createWindow(app) {
  const map = {
    terminal: ['Neural Terminal', renderTerminal],
    notes: ['Notes Vault', renderNotes],
    calc: ['Quantum Calculator', renderCalculator],
    files: ['Shadow Files', renderFiles],
    music: ['SynthWave Player', renderMusic],
    paint: ['Nano Paint', renderPaint],
    settings: ['Settings Hub', renderSettings],
    about: ['About DoomsageOS', renderAbout],
  };

  const entry = map[app];
  if (!entry) return;

  const node = template.content.firstElementChild.cloneNode(true);
  const title = node.querySelector('h2');
  const body = node.querySelector('.window-body');
  const closeBtn = node.querySelector('.close');
  const minBtn = node.querySelector('.minimize');
  const maxBtn = node.querySelector('.maximize');

  title.textContent = entry[0];
  entry[1](body);

  node.style.left = `${120 + Math.floor(Math.random() * 180)}px`;
  node.style.top = `${30 + Math.floor(Math.random() * 110)}px`;
  node.style.zIndex = ++z;

  node.addEventListener('mousedown', () => {
    node.style.zIndex = ++z;
  });

  closeBtn.addEventListener('click', () => node.remove());
  minBtn.addEventListener('click', () => {
    node.style.display = 'none';
    toast(entry[0], 'Window minimized. Click app icon to re-open.');
  });
  maxBtn.addEventListener('click', () => node.classList.toggle('max'));

  makeDraggable(node, node.querySelector('.window-head'));
  windowLayer.appendChild(node);
}

function renderTerminal(container) {
  const commands = {
    help: 'Commands: help, status, clear, open [app], theme, notify, whoami',
    status: 'All systems nominal. Tactical layer synced.',
    whoami: 'DoomsageOS by kunal dewangan // elite mode.',
    theme: 'Theme toggled.',
  };

  const output = document.createElement('div');
  output.className = 'terminal-output';
  output.textContent = 'DoomsageOS Terminal v2.0\nType help for command list.\n';

  const input = document.createElement('input');
  input.className = 'terminal-input';
  input.placeholder = 'run command';

  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    const raw = input.value.trim();
    if (!raw) return;
    output.textContent += `\n> ${raw}\n`;

    const [cmd, arg] = raw.split(' ');
    if (cmd === 'clear') {
      output.textContent = '';
    } else if (cmd === 'open' && arg) {
      createWindow(arg);
      output.textContent += `Opening ${arg}...\n`;
    } else if (cmd === 'theme') {
      document.body.classList.toggle('sunset');
      output.textContent += `${commands.theme}\n`;
    } else if (cmd === 'notify') {
      toast('Terminal', 'Notification requested from terminal.');
      output.textContent += 'Notification fired.\n';
    } else {
      output.textContent += `${commands[cmd] || 'Unknown command'}\n`;
    }

    input.value = '';
    output.scrollTop = output.scrollHeight;
  });

  container.append(output, input);
}

function renderNotes(container) {
  const head = document.createElement('p');
  head.textContent = 'Autosave tactical notes (local browser storage).';
  const area = document.createElement('textarea');
  area.className = 'notes-area';
  area.value = localStorage.getItem('doom_notes') || '';
  area.addEventListener('input', () => localStorage.setItem('doom_notes', area.value));
  container.append(head, area);
}

function renderCalculator(container) {
  const wrap = document.createElement('div');
  wrap.className = 'calc-grid';
  wrap.innerHTML = `
    <div class="calc-display" id="calcDisplay">0</div>
    ${['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+'].map((x) => `<button class="calc-btn">${x}</button>`).join('')}
    <button class="calc-btn" style="grid-column:1/-1">C</button>
  `;
  const display = wrap.querySelector('#calcDisplay');
  let expr = '0';
  wrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.calc-btn');
    if (!btn) return;
    const v = btn.textContent;
    if (v === 'C') expr = '0';
    else if (v === '=') {
      try { expr = String(Function(`return (${expr})`)()); } catch { expr = 'ERR'; }
    } else expr = expr === '0' || expr === 'ERR' ? v : expr + v;
    display.textContent = expr;
  });
  container.append(wrap);
}

function renderFiles(container) {
  const list = document.createElement('div');
  list.className = 'file-list';
  fakeFiles.forEach((name) => {
    const card = document.createElement('div');
    card.className = 'file-card';
    card.innerHTML = `<strong>${name}</strong><p>${(Math.random() * 9 + 1).toFixed(1)} MB</p>`;
    card.addEventListener('dblclick', () => toast('File Opened', `${name} preview unavailable in demo.`));
    list.append(card);
  });
  container.append(list);
}

function renderMusic(container) {
  const box = document.createElement('div');
  box.className = 'player-box';
  box.innerHTML = `
    <h3>Now Playing: Neon Pulse</h3>
    <p>Artist: Kunal Synth Grid</p>
    <div class="player-controls">
      <button class="calc-btn">⏮</button>
      <button class="calc-btn" id="playBtn">▶</button>
      <button class="calc-btn">⏭</button>
    </div>
    <div class="progress"><span id="musicProgress"></span></div>
  `;

  const playBtn = box.querySelector('#playBtn');
  const prog = box.querySelector('#musicProgress');
  let playing = false;
  let n = 35;
  let timer;

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? '⏸' : '▶';
    if (playing) {
      timer = setInterval(() => {
        n = (n + 2) % 100;
        prog.style.width = `${n}%`;
      }, 200);
    } else {
      clearInterval(timer);
    }
  });

  container.append(box);
}

function renderPaint(container) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="setting-row">
      <label>Brush color </label><input type="color" id="paintColor" value="#45ffd7">
      <button class="calc-btn" id="clearCanvas">Clear</button>
    </div>
    <div class="canvas-wrap"><canvas id="paintCanvas" width="680" height="260"></canvas></div>
  `;
  const canvas = wrap.querySelector('#paintCanvas');
  const ctx = canvas.getContext('2d');
  const color = wrap.querySelector('#paintColor');
  let draw = false;

  canvas.addEventListener('mousedown', () => { draw = true; });
  canvas.addEventListener('mouseup', () => { draw = false; ctx.beginPath(); });
  canvas.addEventListener('mousemove', (e) => {
    if (!draw) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = color.value;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  });

  wrap.querySelector('#clearCanvas').addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));
  container.append(wrap);
}

function renderSettings(container) {
  container.innerHTML = `
    <div class="setting-row">
      <label><strong>Theme</strong></label>
      <button class="calc-btn" id="themeToggle">Toggle Quantum / Sunset</button>
    </div>
    <div class="setting-row">
      <label><strong>Desktop Blur</strong></label>
      <input id="blurRange" type="range" min="0" max="20" value="12" />
    </div>
    <div class="setting-row">
      <label><strong>System Name</strong></label>
      <p>DoomsageOS by kunal dewangan</p>
    </div>
  `;

  container.querySelector('#themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('sunset');
  });

  container.querySelector('#blurRange').addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--dynamic-blur', `${e.target.value}px`);
  });
}

function renderAbout(container) {
  container.innerHTML = `
    <h3>DoomsageOS by kunal dewangan</h3>
    <p>Ultra-enhanced website OS demo packed with apps, widgets, notifications, command palette, and custom themes.</p>
    <ul>
      <li>8 built-in apps</li>
      <li>Live widgets and toasts</li>
      <li>Window manager with drag, resize, maximize</li>
      <li>Command palette and terminal shortcuts</li>
    </ul>
  `;
}

function makeDraggable(win, handle) {
  let dragging = false;
  let ox = 0;
  let oy = 0;
  handle.addEventListener('mousedown', (e) => {
    dragging = true;
    ox = e.clientX - win.offsetLeft;
    oy = e.clientY - win.offsetTop;
  });
  document.addEventListener('mousemove', (e) => {
    if (!dragging || win.classList.contains('max')) return;
    win.style.left = `${e.clientX - ox}px`;
    win.style.top = `${e.clientY - oy}px`;
  });
  document.addEventListener('mouseup', () => { dragging = false; });
}

function openPalette() {
  palette.classList.remove('hidden');
  paletteInput.value = '';
  renderPaletteItems(paletteCommands);
  paletteInput.focus();
}

function closePalette() {
  palette.classList.add('hidden');
}

function renderPaletteItems(items) {
  paletteList.innerHTML = '';
  items.forEach((cmd) => {
    const li = document.createElement('li');
    li.textContent = cmd;
    li.addEventListener('click', () => executePalette(cmd));
    paletteList.append(li);
  });
}

function executePalette(command) {
  closePalette();
  if (command.startsWith('open ')) createWindow(command.replace('open ', ''));
  if (command === 'toggle theme') document.body.classList.toggle('sunset');
  if (command === 'show notification') toast('Palette', 'Command successfully executed.');
}

document.querySelectorAll('[data-app]').forEach((el) => {
  el.addEventListener('click', () => createWindow(el.dataset.app));
});

document.getElementById('newNoteBtn').addEventListener('click', () => createWindow('notes'));
document.getElementById('openPaletteBtn').addEventListener('click', openPalette);
document.getElementById('notifyBtn').addEventListener('click', () => toast('DoomsageOS', 'Everything is running flawlessly.'));

paletteInput.addEventListener('input', () => {
  const q = paletteInput.value.toLowerCase();
  renderPaletteItems(paletteCommands.filter((c) => c.includes(q)));
});
paletteInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const value = paletteList.firstElementChild?.textContent;
    if (value) executePalette(value);
  }
  if (e.key === 'Escape') closePalette();
});

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openPalette();
  }
  if (e.key === 'Escape') closePalette();
});

runBoot();
tickClock();
setInterval(tickClock, 1000);
