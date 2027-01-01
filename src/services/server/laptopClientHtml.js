// Self-contained offline web dashboard served directly from the Android phone at GET /
export const LAPTOP_CLIENT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Click &amp; Drop</title>
<style>
  :root {
    --primary: #1a56db;
    --primary-dark: #0b2f9e;
    --primary-light: #ebf2ff;
    --bg: #f3f6fb;
    --card: #ffffff;
    --input: #f1f5f9;
    --text: #0f172a;
    --muted: #64748b;
    --border: #e2e8f0;
    --success: #15803d;
    --success-bg: #dcfce7;
    --danger: #b91c1c;
    --danger-bg: #fee2e2;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
  }
  .hidden { display: none !important; }

  /* Login screen */
  .login-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: linear-gradient(135deg, #0b2f9e 0%, #1554d1 55%, #2563eb 100%);
  }
  .login-card {
    width: 100%;
    max-width: 420px;
    background: var(--card);
    border-radius: 24px;
    padding: 36px 28px;
    box-shadow: 0 24px 60px rgba(11, 27, 70, 0.35);
    text-align: center;
  }
  .logo-badge {
    width: 58px;
    height: 58px;
    border-radius: 16px;
    margin: 0 auto 14px;
    background: linear-gradient(135deg, #0b2f9e, #2563eb);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .login-card h1 { font-size: 24px; font-weight: 800; letter-spacing: -0.4px; }
  .login-card p { font-size: 14px; color: var(--muted); margin: 6px 0 24px; line-height: 1.5; }
  .pin-row {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-bottom: 18px;
  }
  .pin-input {
    width: 46px;
    height: 54px;
    border-radius: 12px;
    border: 2px solid var(--border);
    background: var(--input);
    font-size: 24px;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    text-align: center;
    color: var(--primary);
    outline: none;
    transition: border-color 0.15s, background 0.15s;
  }
  .pin-input:focus { border-color: var(--primary); background: #fff; }
  .pin-input.gap { margin-right: 8px; }
  .btn {
    border: none;
    border-radius: 999px;
    padding: 12px 22px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.15s, transform 0.08s;
  }
  .btn:hover { opacity: 0.92; }
  .btn:active { transform: scale(0.98); }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .btn-primary { background: linear-gradient(135deg, #0b2f9e, #2563eb); color: #fff; }
  .btn-full { width: 100%; padding: 14px; font-size: 15px; }
  .btn-tonal { background: var(--primary-light); color: var(--primary); }
  .btn-ghost { background: var(--input); color: var(--text); }
  .btn-danger { background: var(--danger-bg); color: var(--danger); }
  .error-msg {
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--danger-bg);
    color: var(--danger);
    font-size: 13px;
    font-weight: 500;
  }
  .offline-note {
    margin-top: 18px;
    font-size: 12px;
    color: var(--muted);
  }

  /* Dashboard */
  .topbar {
    background: linear-gradient(135deg, #0b2f9e 0%, #1a56db 100%);
    color: #fff;
    padding: 14px 20px;
    box-shadow: 0 4px 16px rgba(11, 47, 158, 0.2);
  }
  .topbar-inner {
    max-width: 1120px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; }
  .brand-mini {
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.18);
    display: flex; align-items: center; justify-content: center;
  }
  .topbar-actions { display: flex; align-items: center; gap: 10px; }
  .status-pill {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 6px 12px; border-radius: 999px;
    background: rgba(255,255,255,0.16);
    font-size: 12px; font-weight: 600;
  }
  .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #4ade80; }
  .btn-top {
    background: rgba(255,255,255,0.18);
    color: #fff;
    padding: 7px 14px;
    font-size: 13px;
  }

  .container {
    max-width: 1120px;
    margin: 22px auto;
    padding: 0 18px 40px;
  }
  .tip-bar {
    background: var(--primary-light);
    color: var(--primary-dark);
    border: 1px solid #c7d9ff;
    border-radius: 12px;
    padding: 10px 14px;
    font-size: 13px;
    margin-bottom: 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .grid {
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    gap: 20px;
  }
  @media (max-width: 820px) {
    .grid { grid-template-columns: 1fr; }
  }
  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 20px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  }
  .card + .card { margin-top: 16px; }
  .card-title {
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .drop-zone {
    border: 2px dashed #93c5fd;
    background: #f8fbff;
    border-radius: 16px;
    padding: 28px 18px;
    text-align: center;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }
  .drop-zone.dragover { border-color: var(--primary); background: var(--primary-light); }
  .drop-zone h3 { font-size: 16px; margin-bottom: 4px; }
  .drop-zone p { font-size: 13px; color: var(--muted); margin-bottom: 14px; }

  .progress-wrap {
    margin-top: 14px;
    background: var(--input);
    border-radius: 12px;
    padding: 12px;
  }
  .progress-meta {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    font-weight: 600;
    margin-bottom: 6px;
  }
  .progress-track {
    height: 8px;
    background: #dbeafe;
    border-radius: 999px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, #1a56db, #06b6d4);
    border-radius: 999px;
    transition: width 0.12s;
  }

  .list-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--border);
    border-radius: 12px;
    margin-top: 8px;
  }
  .item-info { min-width: 0; flex: 1; }
  .item-name {
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .item-sub { font-size: 12px; color: var(--muted); margin-top: 2px; }
  .badge {
    font-size: 11px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 999px;
  }
  .badge-sent { background: var(--primary-light); color: var(--primary); }
  .badge-recv { background: var(--success-bg); color: var(--success); }
  .empty {
    text-align: center;
    color: var(--muted);
    font-size: 13px;
    padding: 18px 10px;
    background: var(--input);
    border-radius: 12px;
  }

  textarea {
    width: 100%;
    min-height: 130px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--input);
    padding: 12px;
    font-size: 14px;
    font-family: inherit;
    color: var(--text);
    resize: vertical;
    outline: none;
  }
  textarea:focus { border-color: var(--primary); background: #fff; }
  .btn-row { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
  .btn-row .btn { flex: 1; min-width: 80px; padding: 10px 14px; }
  .img-preview {
    width: 100%;
    max-height: 220px;
    object-fit: contain;
    border-radius: 12px;
    background: var(--input);
    border: 1px solid var(--border);
    margin-bottom: 10px;
  }
  .clip-item {
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--input);
    font-size: 13px;
    margin-top: 6px;
    cursor: pointer;
    word-break: break-word;
  }
  .clip-item:hover { background: var(--primary-light); }
  .toast {
    position: fixed;
    left: 50%;
    bottom: 24px;
    transform: translateX(-50%);
    background: #0f172a;
    color: #fff;
    padding: 10px 18px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 10px 28px rgba(0,0,0,0.28);
    z-index: 99;
  }
</style>
</head>
<body>

  <!-- Login / PIN Screen -->
  <div id="loginScreen" class="login-wrap">
    <div class="login-card">
      <div class="logo-badge">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 3v12"/><path d="m21 11-4 4-4-4"/>
          <path d="M7 21V9"/><path d="m3 13 4-4 4 4"/>
        </svg>
      </div>
      <h1>Click &amp; Drop</h1>
      <p>Enter the 6-digit PIN shown on your Android phone to start sharing locally.</p>

      <div class="pin-row" id="pinRow">
        <input class="pin-input" maxlength="1" inputmode="numeric" />
        <input class="pin-input" maxlength="1" inputmode="numeric" />
        <input class="pin-input gap" maxlength="1" inputmode="numeric" />
        <input class="pin-input" maxlength="1" inputmode="numeric" />
        <input class="pin-input" maxlength="1" inputmode="numeric" />
        <input class="pin-input" maxlength="1" inputmode="numeric" />
      </div>

      <button id="connectBtn" class="btn btn-primary btn-full">Connect to Phone</button>
      <div id="loginError" class="error-msg hidden"></div>
      <div class="offline-note">100% local WiFi / Hotspot · Zero internet · Zero cloud</div>
    </div>
  </div>

  <!-- Connected Dashboard -->
  <div id="appScreen" class="hidden">
    <div class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <div class="brand-mini">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 3v12"/><path d="m21 11-4 4-4-4"/>
              <path d="M7 21V9"/><path d="m3 13 4-4 4 4"/>
            </svg>
          </div>
          <span>Click &amp; Drop</span>
        </div>
        <div class="topbar-actions">
          <span class="status-pill"><span class="status-dot"></span> Connected</span>
          <button id="disconnectBtn" class="btn btn-top">Disconnect</button>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="tip-bar">
        <span><strong>Tip:</strong> Press <strong>Ctrl+V</strong> anywhere to send a screenshot or copied text straight to your phone. Bookmark this page on Phone Hotspot for one-click access next time.</span>
      </div>

      <div class="grid">
        <!-- Left column: Files -->
        <div>
          <div class="card">
            <div class="card-title">Send Files to Phone</div>
            <div id="dropZone" class="drop-zone">
              <h3>Drop files here</h3>
              <p>Photos, videos, PDFs, zip archives — streamed directly over WiFi</p>
              <button id="pickBtn" type="button" class="btn btn-primary">Choose Files</button>
              <input id="fileInput" type="file" multiple class="hidden" />
            </div>

            <div id="uploadBox" class="progress-wrap hidden">
              <div class="progress-meta">
                <span id="uploadName">Uploading...</span>
                <span id="uploadStat">0%</span>
              </div>
              <div class="progress-track"><div id="uploadFill" class="progress-fill"></div></div>
            </div>
          </div>

          <div class="card">
            <div class="card-title">
              <span>Files from Phone</span>
              <span id="offerCount" class="badge badge-sent">0</span>
            </div>
            <div id="offersList"><div class="empty">Files shared from your phone will appear here.</div></div>
          </div>

          <div class="card">
            <div class="card-title">Session Files</div>
            <div id="historyList"><div class="empty">No files transferred yet.</div></div>
          </div>
        </div>

        <!-- Right column: Clipboard -->
        <div>
          <div class="card">
            <div class="card-title">
              <span>Shared Clipboard</span>
              <span id="clipSource" class="badge badge-sent hidden"></span>
            </div>
            <textarea id="clipText" placeholder="Type or paste a link, code, or note..."></textarea>
            <div class="btn-row">
              <button id="sendClipBtn" class="btn btn-primary">Send to Phone</button>
              <button id="copyClipBtn" class="btn btn-tonal">Copy</button>
              <button id="clearClipBtn" class="btn btn-ghost">Clear</button>
            </div>
          </div>

          <div class="card">
            <div class="card-title">Clipboard Screenshot</div>
            <div id="clipImageEmpty" class="empty">Press <strong>Ctrl+V</strong> with a screenshot copied to share it instantly.</div>
            <div id="clipImageBox" class="hidden">
              <img id="clipImageEl" class="img-preview" alt="Shared clipboard screenshot" />
              <a id="downloadImgLink" class="btn btn-tonal btn-full" style="display:block;text-align:center;text-decoration:none;" download="clipboard-image.png">Download Image</a>
            </div>
          </div>

          <div class="card">
            <div class="card-title">Recent Clips</div>
            <div id="clipsList"><div class="empty">No clips yet.</div></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div id="toast" class="toast hidden"></div>

<script>
(function () {
  let ws = null;
  let token = null;
  let pingTimer = null;
  let offers = [];
  let history = [];
  let clips = [];
  let uploadQueue = [];
  let uploading = false;

  const $ = (id) => document.getElementById(id);
  const pinInputs = Array.from(document.querySelectorAll('.pin-input'));

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(window._toastT);
    window._toastT = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function formatBytes(b) {
    if (!b || b <= 0) return '0 KB';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function showLoginError(msg) {
    const box = $('loginError');
    box.textContent = msg;
    box.classList.remove('hidden');
  }

  function getPin() {
    return pinInputs.map((i) => i.value.trim()).join('');
  }

  // Smooth PIN box typing, backspace, and full 6-digit paste
  pinInputs.forEach((inp, idx) => {
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/[^0-9]/g, '').slice(0, 1);
      if (inp.value && idx < pinInputs.length - 1) pinInputs[idx + 1].focus();
      if (getPin().length === 6) connectWithPin();
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !inp.value && idx > 0) pinInputs[idx - 1].focus();
      if (e.key === 'Enter') connectWithPin();
    });
    inp.addEventListener('paste', (e) => {
      const text = (e.clipboardData || window.clipboardData).getData('text').replace(/[^0-9]/g, '');
      if (text.length >= 6) {
        e.preventDefault();
        pinInputs.forEach((box, i) => { box.value = text[i] || ''; });
        connectWithPin();
      }
    });
  });
  pinInputs[0].focus();

  $('connectBtn').addEventListener('click', connectWithPin);

  function connectWithPin() {
    const pin = getPin();
    if (pin.length !== 6) {
      showLoginError('Please enter all 6 digits.');
      return;
    }
    $('loginError').classList.add('hidden');
    $('connectBtn').disabled = true;
    $('connectBtn').textContent = 'Connecting...';

    if (ws) { try { ws.close(); } catch (e) {} }
    const wsUrl = 'ws://' + location.host + '/ws';
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'auth', pin, deviceName: navigator.platform || 'Laptop Browser' }));
    };

    ws.onmessage = (evt) => {
      let msg;
      try { msg = JSON.parse(evt.data); } catch (e) { return; }
      handleServerMessage(msg);
    };

    ws.onerror = () => {
      resetLogin('Could not reach phone. Check WiFi / Hotspot.');
    };

    ws.onclose = () => {
      stopPing();
      if (token) {
        token = null;
        $('appScreen').classList.add('hidden');
        $('loginScreen').classList.remove('hidden');
        resetLogin('Disconnected from phone. Enter PIN to reconnect.');
      } else {
        $('connectBtn').disabled = false;
        $('connectBtn').textContent = 'Connect to Phone';
      }
    };
  }

  function resetLogin(errorMsg) {
    $('connectBtn').disabled = false;
    $('connectBtn').textContent = 'Connect to Phone';
    if (errorMsg) showLoginError(errorMsg);
  }

  function stopPing() {
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
  }

  function handleServerMessage(msg) {
    if (msg.type === 'auth_ok') {
      token = msg.token;
      $('loginScreen').classList.add('hidden');
      $('appScreen').classList.remove('hidden');
      toast('Connected to phone!');
      pingTimer = setInterval(() => {
        if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'ping' }));
      }, 25000);
      return;
    }
    if (msg.type === 'auth_error' || msg.type === 'busy') {
      resetLogin(msg.message || 'Authentication failed.');
      pinInputs.forEach((b) => { b.value = ''; });
      pinInputs[0].focus();
      if (ws) ws.close();
      return;
    }
    if (msg.type === 'file_offer') {
      offers.unshift(msg.file);
      history.unshift({ name: msg.file.name, size: msg.file.size, dir: 'From Phone' });
      renderOffers();
      renderHistory();
      toast('New file from phone: ' + msg.file.name);
      return;
    }
    if (msg.type === 'clipboard_text') {
      $('clipText').value = msg.text || '';
      setSourceBadge('From Phone');
      addClip(msg.text || '');
      toast('Clipboard updated from phone');
      return;
    }
    if (msg.type === 'clipboard_image') {
      const imgUrl = '/clipboard-image?token=' + encodeURIComponent(token) + '&t=' + Date.now();
      showClipboardImage(imgUrl, msg.name || 'clipboard-image.png');
      toast('Image received from phone');
      return;
    }
    if (msg.type === 'disconnect') {
      token = null;
      if (ws) ws.close();
      $('appScreen').classList.add('hidden');
      $('loginScreen').classList.remove('hidden');
      resetLogin('Phone ended the session.');
    }
  }

  function setSourceBadge(text) {
    const el = $('clipSource');
    el.textContent = text;
    el.classList.remove('hidden');
  }

  function renderOffers() {
    $('offerCount').textContent = offers.length;
    const box = $('offersList');
    if (offers.length === 0) {
      box.innerHTML = '<div class="empty">Files shared from your phone will appear here.</div>';
      return;
    }
    box.innerHTML = offers.map((f) => {
      const url = '/download?id=' + encodeURIComponent(f.id) + '&token=' + encodeURIComponent(token);
      return '<div class="list-item">' +
        '<div class="item-info"><div class="item-name">' + escapeHtml(f.name) + '</div>' +
        '<div class="item-sub">' + formatBytes(f.size) + '</div></div>' +
        '<a class="btn btn-tonal" style="text-decoration:none;padding:8px 14px;" href="' + url + '" download="' + escapeHtml(f.name) + '">Download</a>' +
      '</div>';
    }).join('');
  }

  function renderHistory() {
    const box = $('historyList');
    if (history.length === 0) {
      box.innerHTML = '<div class="empty">No files transferred yet.</div>';
      return;
    }
    box.innerHTML = history.map((item) => {
      const cls = item.dir === 'To Phone' ? 'badge-sent' : 'badge-recv';
      return '<div class="list-item">' +
        '<div class="item-info"><div class="item-name">' + escapeHtml(item.name) + '</div>' +
        '<div class="item-sub">' + formatBytes(item.size) + '</div></div>' +
        '<span class="badge ' + cls + '">' + item.dir + '</span>' +
      '</div>';
    }).join('');
  }

  function addClip(text) {
    const t = (text || '').trim();
    if (!t || clips[0] === t) return;
    clips.unshift(t);
    if (clips.length > 10) clips.pop();
    const box = $('clipsList');
    box.innerHTML = clips.map((c, idx) =>
      '<div class="clip-item" data-idx="' + idx + '">' + escapeHtml(c.slice(0, 140)) + '</div>'
    ).join('');
    box.querySelectorAll('.clip-item').forEach((el) => {
      el.addEventListener('click', () => {
        const val = clips[Number(el.dataset.idx)];
        $('clipText').value = val;
        copyTextSafe(val);
      });
    });
  }

  function showClipboardImage(url, name) {
    $('clipImageEmpty').classList.add('hidden');
    $('clipImageBox').classList.remove('hidden');
    $('clipImageEl').src = url;
    $('downloadImgLink').href = url;
    $('downloadImgLink').download = name;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Reliable copy helper that works on plain HTTP (192.168.x.x)
  function copyTextSafe(text) {
    if (!text) { toast('Nothing to copy'); return; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast('Copied!')).catch(() => fallbackCopy(text));
      return;
    }
    fallbackCopy(text);
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); toast('Copied!'); } catch (e) { toast('Select text and press Ctrl+C'); }
    document.body.removeChild(ta);
  }

  // File drag & drop + picker
  const dropZone = $('dropZone');
  $('pickBtn').addEventListener('click', () => $('fileInput').click());
  dropZone.addEventListener('click', (e) => { if (e.target.id === 'dropZone') $('fileInput').click(); });
  $('fileInput').addEventListener('change', (e) => {
    enqueueFiles(Array.from(e.target.files || []));
    e.target.value = '';
  });
  ['dragenter', 'dragover'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); });
  });
  dropZone.addEventListener('drop', (e) => {
    enqueueFiles(Array.from(e.dataTransfer.files || []));
  });

  function enqueueFiles(files) {
    if (!token) return;
    files.forEach((f) => uploadQueue.push(f));
    processUploadQueue();
  }

  function processUploadQueue() {
    if (uploading || uploadQueue.length === 0) return;
    uploading = true;
    const file = uploadQueue.shift();
    uploadOneFile(file).finally(() => {
      uploading = false;
      processUploadQueue();
    });
  }

  function uploadOneFile(file) {
    return new Promise((resolve) => {
      const box = $('uploadBox');
      const fill = $('uploadFill');
      box.classList.remove('hidden');
      $('uploadName').textContent = file.name;
      $('uploadStat').textContent = '0%';
      fill.style.width = '0%';

      const start = Date.now();
      const xhr = new XMLHttpRequest();
      const url = '/upload?name=' + encodeURIComponent(file.name) +
        '&size=' + encodeURIComponent(file.size) +
        '&mimeType=' + encodeURIComponent(file.type || 'application/octet-stream') +
        '&token=' + encodeURIComponent(token);

      xhr.open('POST', url, true);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');

      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        const pct = Math.min(100, Math.round((e.loaded / e.total) * 100));
        const sec = Math.max(0.05, (Date.now() - start) / 1000);
        const mbps = (e.loaded / (1024 * 1024)) / sec;
        fill.style.width = pct + '%';
        $('uploadStat').textContent = pct + '% · ' + mbps.toFixed(1) + ' MB/s';
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          history.unshift({ name: file.name, size: file.size, dir: 'To Phone' });
          renderHistory();
          toast('Sent to phone: ' + file.name);
        } else {
          toast('Upload failed: ' + file.name);
        }
        setTimeout(() => box.classList.add('hidden'), 1200);
        resolve();
      };

      xhr.onerror = () => {
        toast('Upload error: ' + file.name);
        box.classList.add('hidden');
        resolve();
      };

      xhr.send(file);
    });
  }

  // Clipboard actions + Ctrl+V screenshot paste
  $('sendClipBtn').addEventListener('click', () => {
    const val = $('clipText').value.trim();
    if (!val || !ws || ws.readyState !== 1) return;
    ws.send(JSON.stringify({ type: 'clipboard_text', text: val }));
    setSourceBadge('From Laptop');
    addClip(val);
    toast('Sent text to phone');
  });
  $('copyClipBtn').addEventListener('click', () => copyTextSafe($('clipText').value));
  $('clearClipBtn').addEventListener('click', () => { $('clipText').value = ''; });

  $('disconnectBtn').addEventListener('click', () => {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'disconnect' }));
    token = null;
    stopPing();
    if (ws) { try { ws.close(); } catch (e) {} }
    $('appScreen').classList.add('hidden');
    $('loginScreen').classList.remove('hidden');
    pinInputs.forEach((b) => { b.value = ''; });
    resetLogin('Disconnected. Enter PIN to reconnect.');
    pinInputs[0].focus();
  });

  window.addEventListener('paste', (e) => {
    if (!token || !e.clipboardData) return;
    const items = Array.from(e.clipboardData.items || []);
    const imgItem = items.find((it) => it.type && it.type.startsWith('image/'));
    if (!imgItem) return;

    const blob = imgItem.getAsFile();
    if (!blob) return;
    e.preventDefault();

    const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
    const name = 'screenshot-' + Date.now() + '.' + ext;
    const xhr = new XMLHttpRequest();
    const url = '/upload-clipboard-image?name=' + encodeURIComponent(name) +
      '&size=' + encodeURIComponent(blob.size) +
      '&mimeType=' + encodeURIComponent(blob.type) +
      '&token=' + encodeURIComponent(token);

    xhr.open('POST', url, true);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const reader = new FileReader();
        reader.onload = () => showClipboardImage(reader.result, name);
        reader.readAsDataURL(blob);
        toast('Screenshot sent to phone!');
      } else {
        toast('Screenshot upload failed');
      }
    };
    xhr.onerror = () => toast('Screenshot upload error');
    xhr.send(blob);
  });
})();
</script>
</body>
</html>`;
