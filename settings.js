// Global settings panel — injected on every page via <script src="settings.js">
document.addEventListener("DOMContentLoaded", () => {

    // ── Eye toggle ──
    const headerActions = document.querySelector(".header-actions");
    if (headerActions && !document.getElementById("globalEyeBtn")) {
        const eyeBtn = document.createElement("button");
        eyeBtn.id = "globalEyeBtn";
        eyeBtn.className = "icon-btn";
        eyeBtn.title = "Toggle card amounts";
        eyeBtn.innerHTML = '<i class="fa-regular fa-eye"></i>';
        headerActions.insertBefore(eyeBtn, headerActions.firstChild);
    }
    let amountsHidden = localStorage.getItem("amountsHidden") === "1";
    applyAmountToggle(amountsHidden);
    document.getElementById("globalEyeBtn")?.addEventListener("click", () => {
        amountsHidden = !amountsHidden;
        localStorage.setItem("amountsHidden", amountsHidden ? "1" : "0");
        applyAmountToggle(amountsHidden);
    });
    function applyAmountToggle(isHidden) {
        const btn = document.getElementById("globalEyeBtn");
        if (btn) btn.innerHTML = isHidden ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
        document.querySelectorAll(".card-num").forEach(el => {
            el.style.filter = isHidden ? "blur(6px)" : "none";
            el.style.userSelect = isHidden ? "none" : "";
        });
    }

    // ── Compact sidebar on load ──
    function applyCompactSidebar(compact) {
        const sidebar = document.querySelector('.sidebar');
        const header  = document.querySelector('.top-header');
        const content = document.querySelector('.content-area');
        if (!sidebar) return;

        // Wrap bare text nodes in nav-items with a span on first run
        sidebar.querySelectorAll('.nav-item').forEach(a => {
            Array.from(a.childNodes).forEach(node => {
                if (node.nodeType === 3 && node.textContent.trim()) {
                    const span = document.createElement('span');
                    span.className = 'nav-label';
                    span.textContent = node.textContent;
                    a.replaceChild(span, node);
                }
            });
        });

        if (compact) {
            sidebar.style.width = '64px';
            sidebar.querySelectorAll('.nav-label, .menu-section-title, .logo-text, .user-info').forEach(el => el.style.display = 'none');
            sidebar.querySelectorAll('.nav-item').forEach(a => { a.style.justifyContent = 'center'; a.style.padding = '12px 0'; a.style.margin = '1px 4px'; });
            sidebar.querySelectorAll('.nav-item i').forEach(i => { i.style.fontSize = '18px'; i.style.width = 'auto'; });
            sidebar.querySelectorAll('.logo-area').forEach(el => { el.style.justifyContent = 'center'; el.style.padding = '14px 0'; });
            const logoImg = sidebar.querySelector('.logo-img');
            if (logoImg) { logoImg.style.width = '36px'; logoImg.style.height = '36px'; }
            sidebar.querySelector('.sidebar-user')?.style.setProperty('justify-content', 'center');
            if (header)  header.style.left  = '64px';
            if (content) { content.style.marginLeft = '64px'; content.style.width = 'calc(100% - 64px)'; }
        } else {
            sidebar.style.width = '260px';
            sidebar.querySelectorAll('.nav-label, .menu-section-title, .logo-text, .user-info').forEach(el => el.style.display = '');
            sidebar.querySelectorAll('.nav-item').forEach(a => { a.style.justifyContent = ''; a.style.padding = ''; a.style.margin = ''; });
            sidebar.querySelectorAll('.nav-item i').forEach(i => { i.style.fontSize = ''; i.style.width = '18px'; });
            sidebar.querySelectorAll('.logo-area').forEach(el => { el.style.justifyContent = ''; el.style.padding = ''; });
            const logoImg = sidebar.querySelector('.logo-img');
            if (logoImg) { logoImg.style.width = '52px'; logoImg.style.height = '52px'; }
            sidebar.querySelector('.sidebar-user')?.style.setProperty('justify-content', '');
            if (header)  header.style.left  = '260px';
            if (content) { content.style.marginLeft = '260px'; content.style.width = 'calc(100% - 260px)'; }
        }
    }
    applyCompactSidebar(localStorage.getItem('compactSidebar') === '1');

    // ── Sidebar theme on load ──
    const themeMap = {
        maroon: 'linear-gradient(180deg,#7A0C11 0%,#5a0a0d 100%)',
        dark:   'linear-gradient(180deg,#1a1a2e 0%,#16213e 100%)',
        slate:  'linear-gradient(180deg,#2d3748 0%,#1a202c 100%)',
        forest: 'linear-gradient(180deg,#1b4332 0%,#081c15 100%)'
    };
    const savedTheme = localStorage.getItem('sidebarTheme');
    if (savedTheme && themeMap[savedTheme]) {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) sidebar.style.background = themeMap[savedTheme];
    }

    // ── Font size on load ──
    const savedSize = localStorage.getItem('fontSize');
    if (savedSize) document.querySelector('.content-area')?.style.setProperty('font-size', savedSize);

    // ── Password validation ──
    function validatePassword(nw, cur, con) {
        if (nw === cur)             return '❌ New password must be different from current password.';
        if (nw.length < 8)          return '❌ At least 8 characters required.';
        if (!/[A-Z]/.test(nw))      return '❌ At least 1 uppercase letter (A–Z) required.';
        if (!/[a-z]/.test(nw))      return '❌ At least 1 lowercase letter (a–z) required.';
        if (!/[0-9]/.test(nw))      return '❌ At least 1 number (0–9) required.';
        if (!/[!@#$%^&*]/.test(nw)) return '❌ At least 1 special character (!@#$%^&*) required.';
        if (nw !== con)             return '❌ New password and confirm password must match.';
        return null; // valid
    }

    // ── Get current role ──
    function getCurrentRole() {
        return localStorage.getItem('ramyum_role') || localStorage.getItem('userRole') || '';
    }

    // ── Build modal ──
    document.getElementById('globalSettingsModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'globalSettingsModal';
    modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:999999;align-items:center;justify-content:center;font-family:"Glory",sans-serif;';

    modal.innerHTML = `
    <div style="background:#fff;width:580px;max-height:88vh;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.18);display:flex;flex-direction:column;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#7A0C11,#c62828);padding:20px 24px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">
        <div>
          <div style="color:#fff;font-size:18px;font-weight:700;"><i class="fa-solid fa-gear" style="margin-right:8px;"></i>System Settings</div>
          <div style="color:rgba(255,255,255,0.6);font-size:12px;margin-top:2px;">RAM-YUM Financial Management System</div>
        </div>
        <button id="sCloseBtn" style="background:rgba(255,255,255,0.15);border:none;color:#fff;width:32px;height:32px;border-radius:50%;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;">&times;</button>
      </div>
      <div style="display:flex;border-bottom:1px solid #eee;background:#fafafa;flex-shrink:0;">
        <button class="s-tab active-tab" data-tab="general" style="flex:1;padding:12px 4px;border:none;background:none;font-size:12px;font-weight:600;color:#7A0C11;cursor:pointer;border-bottom:2px solid #7A0C11;font-family:'Glory',sans-serif;"><i class="fa-solid fa-sliders" style="display:block;font-size:16px;margin-bottom:3px;"></i>General</button>
        <button class="s-tab" data-tab="account" style="flex:1;padding:12px 4px;border:none;background:none;font-size:12px;font-weight:600;color:#666;cursor:pointer;border-bottom:2px solid transparent;font-family:'Glory',sans-serif;"><i class="fa-solid fa-user-shield" style="display:block;font-size:16px;margin-bottom:3px;"></i>Account</button>
        <button class="s-tab" data-tab="appear" style="flex:1;padding:12px 4px;border:none;background:none;font-size:12px;font-weight:600;color:#666;cursor:pointer;border-bottom:2px solid transparent;font-family:'Glory',sans-serif;"><i class="fa-solid fa-palette" style="display:block;font-size:16px;margin-bottom:3px;"></i>Appearance</button>
        <button class="s-tab" data-tab="data" style="flex:1;padding:12px 4px;border:none;background:none;font-size:12px;font-weight:600;color:#666;cursor:pointer;border-bottom:2px solid transparent;font-family:'Glory',sans-serif;"><i class="fa-solid fa-database" style="display:block;font-size:16px;margin-bottom:3px;"></i>Data</button>
        <button class="s-tab" data-tab="about" style="flex:1;padding:12px 4px;border:none;background:none;font-size:12px;font-weight:600;color:#666;cursor:pointer;border-bottom:2px solid transparent;font-family:'Glory',sans-serif;"><i class="fa-solid fa-circle-info" style="display:block;font-size:16px;margin-bottom:3px;"></i>About</button>
      </div>
      <div style="overflow-y:auto;flex-grow:1;padding:24px;">

        <!-- GENERAL -->
        <div class="s-panel" id="tab-general">
          <div class="s-section-title">Display Preferences</div>
          <div class="s-row">
            <div class="s-row-label"><i class="fa-regular fa-eye" style="color:#7A0C11;margin-right:8px;"></i>Hide Card Amounts</div>
            <label class="s-toggle"><input type="checkbox" id="s-hideAmounts"><span class="s-slider"></span></label>
          </div>
          <div class="s-row">
            <div class="s-row-label"><i class="fa-solid fa-sidebar" style="color:#7A0C11;margin-right:8px;"></i>Compact Sidebar (icons only)</div>
            <label class="s-toggle"><input type="checkbox" id="s-compactSidebar"><span class="s-slider"></span></label>
          </div>
          <div class="s-section-title" style="margin-top:20px;">Session Info</div>
          <div class="s-row">
            <div class="s-row-label"><i class="fa-solid fa-user-tag" style="color:#7A0C11;margin-right:8px;"></i>Current Role</div>
            <span id="s-currentRole" style="font-weight:700;color:#7A0C11;font-size:13px;"></span>
          </div>
          <div class="s-row">
            <div class="s-row-label"><i class="fa-solid fa-user" style="color:#7A0C11;margin-right:8px;"></i>Logged in as</div>
            <span id="s-currentUser" style="font-weight:600;color:#333;font-size:13px;"></span>
          </div>
        </div>

        <!-- ACCOUNT -->
        <div class="s-panel" id="tab-account" style="display:none;">
          <div id="s-accountContent"></div>
        </div>

        <!-- APPEARANCE -->
        <div class="s-panel" id="tab-appear" style="display:none;">
          <div class="s-section-title">Sidebar Theme</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px;">
            <div class="s-theme-card active-theme" data-theme="maroon" style="background:linear-gradient(135deg,#7A0C11,#5a0a0d);"><span style="color:#fff;font-size:12px;font-weight:600;">Maroon (Default)</span></div>
            <div class="s-theme-card" data-theme="dark" style="background:linear-gradient(135deg,#1a1a2e,#16213e);"><span style="color:#fff;font-size:12px;font-weight:600;">Dark Navy</span></div>
            <div class="s-theme-card" data-theme="slate" style="background:linear-gradient(135deg,#2d3748,#1a202c);"><span style="color:#fff;font-size:12px;font-weight:600;">Slate Gray</span></div>
            <div class="s-theme-card" data-theme="forest" style="background:linear-gradient(135deg,#1b4332,#081c15);"><span style="color:#fff;font-size:12px;font-weight:600;">Forest Green</span></div>
          </div>
          <div class="s-section-title">Font Size</div>
          <div class="s-row">
            <div class="s-row-label"><i class="fa-solid fa-text-height" style="color:#7A0C11;margin-right:8px;"></i>Content Font Size</div>
            <select id="s-fontSize" style="padding:6px 10px;border:1px solid #ddd;border-radius:6px;font-family:'Glory',sans-serif;font-size:13px;">
              <option value="13px">Small (13px)</option>
              <option value="14px" selected>Default (14px)</option>
              <option value="15px">Large (15px)</option>
              <option value="16px">Extra Large (16px)</option>
            </select>
          </div>
        </div>

        <!-- DATA -->
        <div class="s-panel" id="tab-data" style="display:none;">
          <div class="s-section-title">Storage Overview</div>
          <div id="s-storageStats" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:20px;"></div>
          <div class="s-section-title">Backup & Restore</div>
          <div style="display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;">
            <button class="s-btn-secondary" id="s-exportAll"><i class="fa-solid fa-file-export" style="margin-right:6px;"></i>Export All as JSON</button>
            <button class="s-btn-secondary" id="s-importBtn"><i class="fa-solid fa-file-import" style="margin-right:6px;"></i>Import JSON Backup</button>
            <input type="file" id="s-importFile" accept=".json" style="display:none;">
          </div>
          <div id="s-importMsg" style="font-size:12px;margin-bottom:16px;"></div>
          <div class="s-section-title">Danger Zone</div>
          <div style="border:1px solid #ffcdd2;background:#fff8f8;border-radius:8px;padding:16px;">
            <p style="font-size:13px;color:#b71c1c;margin:0 0 12px;"><i class="fa-solid fa-triangle-exclamation" style="margin-right:6px;"></i>These actions are permanent and cannot be undone.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="s-btn-danger" id="s-clearDemoData"><i class="fa-solid fa-broom" style="margin-right:6px;"></i>Clear Demo Data</button>
              <button class="s-btn-danger" id="s-clearAll"><i class="fa-solid fa-trash" style="margin-right:6px;"></i>Clear All Data</button>
            </div>
          </div>
        </div>

        <!-- ABOUT -->
        <div class="s-panel" id="tab-about" style="display:none;">
          <div style="text-align:center;padding:20px 0 10px;">
            <div style="width:70px;height:70px;background:linear-gradient(135deg,#7A0C11,#c62828);border-radius:16px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;">
              <i class="fa-solid fa-store" style="color:#fff;font-size:28px;"></i>
            </div>
            <div style="font-size:20px;font-weight:800;color:#7A0C11;">RAM-YUM Store</div>
            <div style="font-size:13px;color:#888;margin-top:4px;">Financial Management System</div>
            <div style="display:inline-block;background:#f3f3f3;border-radius:20px;padding:4px 14px;font-size:12px;font-weight:700;color:#555;margin-top:10px;">Version 1.0.0</div>
          </div>
          <div style="margin-top:20px;border-top:1px solid #eee;padding-top:20px;">
            <div class="s-about-row"><span>System</span><span>Browser-based FMS</span></div>
            <div class="s-about-row"><span>Storage</span><span>localStorage (client-side)</span></div>
            <div class="s-about-row"><span>Modules</span><span>9 financial modules</span></div>
            <div class="s-about-row"><span>Roles</span><span>Owner · Manager · Cashier</span></div>
            <div class="s-about-row"><span>Charts</span><span>Chart.js v4.4.3</span></div>
            <div class="s-about-row"><span>Icons</span><span>Font Awesome 6.4</span></div>
            <div class="s-about-row"><span>Fonts</span><span>Glory · Roboto (Google Fonts)</span></div>
          </div>
        </div>

      </div>
      <div style="padding:14px 24px;border-top:1px solid #eee;display:flex;justify-content:flex-end;background:#fafafa;flex-shrink:0;">
        <button id="sCloseBtnFooter" style="padding:9px 22px;background:#7A0C11;color:#fff;border:none;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;font-family:'Glory',sans-serif;">Close</button>
      </div>
    </div>`;

    // ── Styles ──
    const style = document.createElement('style');
    style.textContent = `
      .s-tab { transition: color 0.15s, border-bottom-color 0.15s; }
      .active-tab { color:#7A0C11 !important; border-bottom-color:#7A0C11 !important; }
      .s-section-title { font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#999;margin-bottom:12px; }
      .s-row { display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #f5f5f5; }
      .s-row-label { font-size:13px;color:#333;font-weight:500; }
      .s-toggle { position:relative;display:inline-block;width:42px;height:24px; }
      .s-toggle input { opacity:0;width:0;height:0; }
      .s-slider { position:absolute;inset:0;background:#ccc;border-radius:24px;cursor:pointer;transition:0.2s; }
      .s-slider:before { content:"";position:absolute;height:18px;width:18px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:0.2s; }
      .s-toggle input:checked + .s-slider { background:#7A0C11; }
      .s-toggle input:checked + .s-slider:before { transform:translateX(18px); }
      .s-field { margin-bottom:12px; }
      .s-field label { display:block;font-size:12px;font-weight:600;color:#555;margin-bottom:5px; }
      .s-field input { width:100%;padding:9px 12px;border:1px solid #ddd;border-radius:7px;font-size:13px;font-family:'Glory',sans-serif;outline:none;box-sizing:border-box; }
      .s-field input:focus { border-color:#7A0C11; }
      .s-btn-primary { background:#7A0C11;color:#fff;border:none;padding:9px 18px;border-radius:7px;font-weight:600;font-size:13px;cursor:pointer;font-family:'Glory',sans-serif; }
      .s-btn-secondary { background:#fff;color:#333;border:1px solid #ddd;padding:9px 16px;border-radius:7px;font-weight:600;font-size:13px;cursor:pointer;font-family:'Glory',sans-serif; }
      .s-btn-secondary:hover { background:#f5f5f5; }
      .s-btn-danger { background:#fff;color:#c62828;border:1px solid #ffcdd2;padding:9px 16px;border-radius:7px;font-weight:600;font-size:13px;cursor:pointer;font-family:'Glory',sans-serif; }
      .s-btn-danger:hover { background:#ffebee; }
      .s-theme-card { padding:16px;border-radius:10px;cursor:pointer;border:3px solid transparent;transition:border-color 0.15s; }
      .active-theme { border-color:#fff !important;box-shadow:0 0 0 2px #7A0C11; }
      .s-about-row { display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f5f5;font-size:13px; }
      .s-about-row span:first-child { color:#888;font-weight:500; }
      .s-about-row span:last-child { color:#333;font-weight:600; }
      .s-stat-card { background:#f9f9f9;border:1px solid #eee;border-radius:8px;padding:10px 14px;font-size:12px; }
      .s-stat-card strong { display:block;font-size:18px;font-weight:700;color:#7A0C11;margin-bottom:2px; }
      .s-req { font-size:11px;color:#888;margin:0 0 2px;display:flex;align-items:center;gap:5px; }
      .s-req.ok { color:#2e7d32; }
      .s-req.fail { color:#c62828; }

      /* ── Compact sidebar ── */
      .sidebar-compact { width: 64px !important; }
      .sidebar-compact .logo-text,
      .sidebar-compact .menu-section-title,
      .sidebar-compact .user-info,
      .sidebar-compact .sidebar-footer-label { display: none !important; }
      .sidebar-compact .logo-area { justify-content: center; padding: 16px 0; }
      .sidebar-compact .logo-img  { width: 36px; height: 36px; }
      .sidebar-compact .nav-item  { justify-content: center; padding: 12px 0; margin: 1px 4px; }
      .sidebar-compact .nav-item span,
      .sidebar-compact .nav-item *:not(i) { display: none !important; }
      .sidebar-compact .nav-item i { width: auto; font-size: 18px; margin: 0; }
      .sidebar-compact .sidebar-user { justify-content: center; padding: 12px 0; }
      .sidebar-compact .user-avatar { margin: 0; font-size: 22px; }
      .sidebar-compact #authLogoutBtn { margin: 0; }
    `;
    document.head.appendChild(style);
    document.body.appendChild(modal);

    // ── Open / close ──
    const gearBtn = document.querySelector(".header-actions .fa-gear")?.parentElement
                 || [...document.querySelectorAll(".header-actions .icon-btn")].find(b => b.innerHTML.includes('gear'));
    if (gearBtn) gearBtn.addEventListener('click', () => { openSettings(); modal.style.display = 'flex'; });
    document.getElementById('sCloseBtn').addEventListener('click', () => modal.style.display = 'none');
    document.getElementById('sCloseBtnFooter').addEventListener('click', () => modal.style.display = 'none');
    modal.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });

    // ── Tab switching ──
    document.querySelectorAll('.s-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.s-tab').forEach(t => { t.classList.remove('active-tab'); t.style.color='#666'; t.style.borderBottomColor='transparent'; });
            btn.classList.add('active-tab'); btn.style.color='#7A0C11'; btn.style.borderBottomColor='#7A0C11';
            document.querySelectorAll('.s-panel').forEach(p => p.style.display = 'none');
            document.getElementById('tab-' + btn.dataset.tab).style.display = 'block';
        });
    });

    // ── Populate on open ──
    function openSettings() {
        const role = getCurrentRole();
        document.getElementById('s-currentRole').textContent = role || '—';
        document.getElementById('s-currentUser').textContent = localStorage.getItem('ramyum_username') || role || '—';
        document.getElementById('s-hideAmounts').checked = localStorage.getItem('amountsHidden') === '1';
        document.getElementById('s-compactSidebar').checked = localStorage.getItem('compactSidebar') === '1';

        // Account tab — only show password form for the logged-in role
        const accountEl = document.getElementById('s-accountContent');
        const isOwner   = role === 'Owner' || role === 'Admin';
        const isManager = role === 'Manager';

        if (!isOwner && !isManager) {
            accountEl.innerHTML = `<div style="text-align:center;padding:40px 0;color:#999;font-size:13px;"><i class="fa-solid fa-lock" style="font-size:28px;margin-bottom:12px;display:block;color:#ddd;"></i>Password changes are not available for the Cashier role.</div>`;
        } else {
            const label = isOwner ? 'Owner' : 'Manager';
            const curId = 's-curPass', newId = 's-newPass', conId = 's-conPass', msgId = 's-passMsg', reqId = 's-passReq';
            const storageKey = isOwner ? 'ownerPassword' : 'managerPassword';
            const defaultPass = isOwner ? 'owner123' : 'manager123';
            accountEl.innerHTML = `
              <div class="s-section-title">Change ${label} Password</div>
              <div style="background:#f9f9f9;border:1px solid #eee;border-radius:8px;padding:14px;margin-bottom:16px;">
                <p style="font-size:12px;font-weight:600;color:#555;margin:0 0 8px;">Password Requirements</p>
                <div id="${reqId}">
                  <p class="s-req" data-req="len"><span>○</span> At least 8 characters</p>
                  <p class="s-req" data-req="upper"><span>○</span> At least 1 uppercase letter (A–Z)</p>
                  <p class="s-req" data-req="lower"><span>○</span> At least 1 lowercase letter (a–z)</p>
                  <p class="s-req" data-req="num"><span>○</span> At least 1 number (0–9)</p>
                  <p class="s-req" data-req="special"><span>○</span> At least 1 special character (!@#$%^&amp;*)</p>
                  <p class="s-req" data-req="diff"><span>○</span> Must be different from current password</p>
                  <p class="s-req" data-req="match"><span>○</span> New password and confirm must match</p>
                </div>
              </div>
              <div class="s-field"><label>Current Password</label><div style="position:relative;"><input type="password" id="${curId}" placeholder="Enter your current password" style="padding-right:38px;"><button type="button" onclick="togglePassVis('${curId}',this)" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#999;font-size:13px;"><i class="fa-regular fa-eye"></i></button></div></div>
              <div class="s-field"><label>New Password</label><div style="position:relative;"><input type="password" id="${newId}" placeholder="Enter new password" style="padding-right:38px;"><button type="button" onclick="togglePassVis('${newId}',this)" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#999;font-size:13px;"><i class="fa-regular fa-eye"></i></button></div></div>
              <div class="s-field"><label>Confirm New Password</label><div style="position:relative;"><input type="password" id="${conId}" placeholder="Repeat new password" style="padding-right:38px;"><button type="button" onclick="togglePassVis('${conId}',this)" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#999;font-size:13px;"><i class="fa-regular fa-eye"></i></button></div></div>
              <button class="s-btn-primary" id="s-savePass" style="width:100%;margin-top:4px;"><i class="fa-solid fa-key" style="margin-right:6px;"></i>Update ${label} Password</button>
              <div id="${msgId}" style="margin-top:10px;font-size:13px;font-weight:600;text-align:center;"></div>`;

            // Live requirement checker
            function checkReqs() {
                const cur = localStorage.getItem(storageKey);
                const nw  = document.getElementById(newId)?.value || '';
                const con = document.getElementById(conId)?.value || '';
                const checks = {
                    len:     nw.length >= 8,
                    upper:   /[A-Z]/.test(nw),
                    lower:   /[a-z]/.test(nw),
                    num:     /[0-9]/.test(nw),
                    special: /[!@#$%^&*]/.test(nw),
                    diff:    nw.length > 0 && nw !== cur,
                    match:   nw.length > 0 && nw === con
                };
                Object.entries(checks).forEach(([key, ok]) => {
                    const el = document.querySelector(`[data-req="${key}"]`);
                    if (!el) return;
                    el.classList.toggle('ok', ok);
                    el.classList.toggle('fail', !ok && (key === 'match' ? con.length > 0 : nw.length > 0));
                    el.querySelector('span').textContent = ok ? '✓' : '○';
                });
            }

            // Attach listeners after render (use setTimeout to ensure DOM is ready)
            setTimeout(() => {
                document.getElementById(newId)?.addEventListener('input', checkReqs);
                document.getElementById(conId)?.addEventListener('input', checkReqs);
                document.getElementById('s-savePass')?.addEventListener('click', () => {
                    const cur = document.getElementById(curId).value;
                    const nw  = document.getElementById(newId).value;
                    const con = document.getElementById(conId).value;
                    const stored = localStorage.getItem(storageKey);
                    const msg = document.getElementById(msgId);
                    if (cur !== stored) { msg.style.color='#c62828'; msg.textContent='❌ Current password is incorrect.'; return; }
                    const err = validatePassword(nw, stored, con);
                    if (err) { msg.style.color='#c62828'; msg.textContent=err; return; }
                    localStorage.setItem(storageKey, nw);
                    msg.style.color='#2e7d32'; msg.textContent='✅ Password updated successfully!';
                    [curId, newId, conId].forEach(id => { const el = document.getElementById(id); if(el) el.value=''; });
                    checkReqs();
                });
            }, 50);
        }

        // Appearance
        const st = localStorage.getItem('sidebarTheme') || 'maroon';
        document.querySelectorAll('.s-theme-card').forEach(c => c.classList.toggle('active-theme', c.dataset.theme === st));
        document.getElementById('s-fontSize').value = localStorage.getItem('fontSize') || '14px';

        // Data stats
        const modules = { 'General Ledger':'ledgerEntries','Accts Payable':'ramYumPayables','Accts Receivable':'ramYumReceivables','Disbursements':'disbursements','Collections':'collections','Cash':'cashTransactions','Budget':'budgetCategories','Tax':'taxRecords' };
        const statsEl = document.getElementById('s-storageStats');
        statsEl.innerHTML = '';
        Object.entries(modules).forEach(([label, key]) => {
            const count = (JSON.parse(localStorage.getItem(key)) || []).length;
            statsEl.innerHTML += `<div class="s-stat-card"><strong>${count}</strong>${label}</div>`;
        });
    }

    // ── General toggles ──
    document.getElementById('s-hideAmounts').addEventListener('change', e => {
        amountsHidden = e.target.checked;
        localStorage.setItem('amountsHidden', amountsHidden ? '1' : '0');
        applyAmountToggle(amountsHidden);
    });
    document.getElementById('s-compactSidebar').addEventListener('change', e => {
        const compact = e.target.checked;
        localStorage.setItem('compactSidebar', compact ? '1' : '0');
        applyCompactSidebar(compact);
    });

    // ── Appearance ──
    document.querySelectorAll('.s-theme-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.s-theme-card').forEach(c => c.classList.remove('active-theme'));
            card.classList.add('active-theme');
            localStorage.setItem('sidebarTheme', card.dataset.theme);
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) sidebar.style.background = themeMap[card.dataset.theme];
        });
    });
    document.getElementById('s-fontSize').addEventListener('change', e => {
        localStorage.setItem('fontSize', e.target.value);
        document.querySelector('.content-area')?.style.setProperty('font-size', e.target.value);
    });

    // ── Data: Export ──
    document.getElementById('s-exportAll').addEventListener('click', () => {
        const keys = ['ledgerEntries','ramYumPayables','ramYumReceivables','disbursements','collections','cashTransactions','budgetCategories','taxRecords'];
        const backup = {}; keys.forEach(k => { backup[k] = JSON.parse(localStorage.getItem(k)) || []; });
        backup._exportedAt = new Date().toISOString();
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)], {type:'application/json'}));
        a.download = 'ramyum-backup-' + new Date().toISOString().slice(0,10) + '.json';
        a.click();
    });
    document.getElementById('s-importBtn').addEventListener('click', () => document.getElementById('s-importFile').click());
    document.getElementById('s-importFile').addEventListener('change', e => {
        const file = e.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            try {
                const data = JSON.parse(ev.target.result);
                ['ledgerEntries','ramYumPayables','ramYumReceivables','disbursements','collections','cashTransactions','budgetCategories','taxRecords'].forEach(k => { if (data[k]) localStorage.setItem(k, JSON.stringify(data[k])); });
                document.getElementById('s-importMsg').style.color = '#2e7d32';
                document.getElementById('s-importMsg').textContent = '✅ Imported successfully. Reload to see changes.';
                openSettings();
            } catch { document.getElementById('s-importMsg').style.color='#c62828'; document.getElementById('s-importMsg').textContent='❌ Invalid file.'; }
        };
        reader.readAsText(file);
    });
    document.getElementById('s-clearDemoData').addEventListener('click', () => {
        if (!confirm('Remove all demo data? This cannot be undone.')) return;
        localStorage.removeItem('demoSeeded');
        ['ledgerEntries','ramYumPayables','ramYumReceivables','disbursements','collections','cashTransactions','budgetCategories','taxRecords'].forEach(k => localStorage.removeItem(k));
        openSettings();
        document.getElementById('s-importMsg').style.color='#2e7d32';
        document.getElementById('s-importMsg').textContent='✅ Demo data cleared.';
    });
    document.getElementById('s-clearAll').addEventListener('click', () => {
        const r = getCurrentRole();
        if (r !== 'Owner' && r !== 'Admin') { alert('Only Owners can clear all data.'); return; }
        if (!confirm('⚠️ Delete ALL data and settings? This cannot be undone.')) return;
        localStorage.clear(); alert('All data cleared. Reloading...'); location.reload();
    });

    // ── Password field visibility toggle ──
    window.togglePassVis = function(inputId, btn) {
        const input = document.getElementById(inputId);
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.innerHTML = isHidden ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
    };

});
