/* RAM-YUM Store — Shared auth & role module.
   Three real accounts: Cashier, Owner, Admin. Cashier can only access
   Accounts Payable, Accounts Receivable, and Collection Management (no
   General Ledger, Budget, Cash, Tax, Financial Reporting, Disbursement, or
   Dashboard); Owner and Admin can access everything and can delete records;
   Cashier cannot delete records.

   There's still no backend, so "logged in" is a per-browser session stored
   in localStorage and the "database" of accounts is hardcoded below. This is
   fine for a prototype/demo but is NOT real security — anyone who opens this
   file can read the demo passwords, and localStorage can be edited by hand
   in devtools. A real deployment needs server-side authentication (hashed
   passwords, sessions/tokens checked on the server) instead of this. */

(function (global) {
  const SESSION_USER_KEY = 'ramyum_username';
  const SESSION_ROLE_KEY = 'ramyum_role';

  // Demo accounts only — replace with real server-side auth before going live.
  // Passwords are stored in localStorage so they can be changed via Settings.
  if (!localStorage.getItem('ownerPassword'))   localStorage.setItem('ownerPassword',   'owner123');
  if (!localStorage.getItem('managerPassword')) localStorage.setItem('managerPassword', 'manager123');
  if (!localStorage.getItem('cashierPassword')) localStorage.setItem('cashierPassword', 'cashier123');
  if (!localStorage.getItem('adminPassword'))   localStorage.setItem('adminPassword',   'admin123');

  function getAccounts() {
    return [
      { username: 'cashier', password: localStorage.getItem('cashierPassword'), role: 'Cashier', displayName: 'Cashier' },
      { username: 'owner',   password: localStorage.getItem('ownerPassword'),   role: 'Owner',   displayName: 'Owner'   },
      { username: 'admin',   password: localStorage.getItem('adminPassword'),   role: 'Admin',   displayName: 'Admin'   },
      { username: 'manager', password: localStorage.getItem('managerPassword'), role: 'Manager', displayName: 'Manager' }
    ];
  }

  // Pages each role is allowed to open. Cashier is deliberately limited to
  // Accounts Payable and Accounts Receivable only, per the access policy.
  const ALL_PAGES = [
    'index.html',
    'general-ledger.html',
    'accounts-payable.html',
    'accounts-receivable.html',
    'disbursement-management.html',
    'collection-management.html',
    'budget-management.html',
    'cash-management.html',
    'financial-reporting.html',
    'tax-management.html'
  ];

  const PAGE_ACCESS = {
    Cashier: ['accounts-payable.html', 'accounts-receivable.html', 'collection-management.html'],
    Owner: ALL_PAGES,
    Admin: ALL_PAGES
  };

  // Where each role lands right after logging in.
  const LANDING_PAGE = {
    Cashier: 'accounts-payable.html',
    Owner: 'index.html',
    Admin: 'index.html'
  };

  function currentPageFile() {
    const path = global.location.pathname;
    const file = path.substring(path.lastIndexOf('/') + 1);
    return file || 'index.html';
  }

  function getUsername() {
    return localStorage.getItem(SESSION_USER_KEY);
  }

  function getRole() {
    const r = localStorage.getItem(SESSION_ROLE_KEY);
    return PAGE_ACCESS.hasOwnProperty(r) ? r : null;
  }

  function isAuthenticated() {
    return !!getUsername() && !!getRole();
  }

  function canAccess(pageFile, role) {
    role = role || getRole();
    if (!role) return false;
    const allowed = PAGE_ACCESS[role] || [];
    return allowed.indexOf(pageFile) !== -1;
  }

  function canDelete() {
    const r = getRole();
    return r === 'Owner' || r === 'Admin';
  }

  // Attempts to log in. Returns { ok: true, role } on success or
  // { ok: false, message } on failure. Purely client-side demo check.
  function login(username, password) {
    const uname = (username || '').trim().toLowerCase();
    const account = getAccounts().filter(function (a) { return a.username === uname; })[0];

    if (!account || account.password !== password) {
      return { ok: false, message: 'Incorrect username or password.' };
    }

    localStorage.setItem(SESSION_USER_KEY, account.displayName);
    localStorage.setItem(SESSION_ROLE_KEY, account.role);
    return { ok: true, role: account.role, landingPage: LANDING_PAGE[account.role] };
  }

  function logout() {
    // Show a full-screen logout overlay before redirecting
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:linear-gradient(135deg,#7A0C11,#c62828);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:999999;gap:20px;';
    overlay.innerHTML = `
      <img src="image/logo.png" alt="RAM-YUM" style="width:80px;height:80px;border-radius:50%;border:4px solid rgba(255,255,255,0.3);animation:fadeIn 0.4s ease;" onerror="this.style.display='none'">
      <div style="text-align:center;">
        <div style="color:#fff;font-size:22px;font-weight:800;letter-spacing:1px;font-family:'Glory',sans-serif;">Signing Out</div>
        <div style="color:rgba(255,255,255,0.65);font-size:13px;margin-top:4px;font-family:'Glory',sans-serif;">See you next time!</div>
      </div>
      <div style="width:48px;height:48px;border:4px solid rgba(255,255,255,0.25);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div>
      <style>
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity:0; transform:scale(0.85); } to { opacity:1; transform:scale(1); } }
      </style>`;
    document.body.appendChild(overlay);

    // Clear session then redirect after a short delay
    setTimeout(() => {
      localStorage.removeItem(SESSION_USER_KEY);
      localStorage.removeItem(SESSION_ROLE_KEY);
      global.location.href = 'login.html';
    }, 1200);
  }

  // Call this as early as possible on every protected page (in <head>,
  // before the body renders) so an unauthenticated or unauthorized visitor
  // is redirected before the page's content is ever shown.
  function guardPage() {
    const page = currentPageFile();
    if (page === 'login.html') return; // never guard the login page itself

    if (!isAuthenticated()) {
      global.location.replace('login.html');
      return;
    }

    const role = getRole();
    if (!canAccess(page, role)) {
      // Not authorized for this page — send them to the page their role
      // actually lands on, with a flag so that page can show a notice.
      const landing = LANDING_PAGE[role] || 'login.html';
      global.location.replace(landing + '?denied=1');
    }
  }

  // Injects the logged-in user's name/role into the sidebar footer (replacing
  // the old freely-switchable role dropdown), adds a working Logout button,
  // and hides any nav-menu links the current role isn't allowed to open.
  function mountUserBadge() {
    const container = document.querySelector('.sidebar-user');
    if (!container) return;

    const role = getRole();
    const username = getUsername();

    const nameSpan = container.querySelector('.user-name');
    const emailSpan = container.querySelector('.user-email');
    if (nameSpan) nameSpan.textContent = username || 'Guest';
    if (emailSpan) emailSpan.textContent = role ? role + ' Account' : '';

    // Hide the old three-dots menu if present — replaced by a direct Logout button below.
    const moreIcon = container.querySelector('.user-more');
    if (moreIcon) moreIcon.style.display = 'none';

    if (!document.getElementById('authLogoutBtn')) {
      const logoutBtn = document.createElement('button');
      logoutBtn.id = 'authLogoutBtn';
      logoutBtn.title = 'Log out';
      logoutBtn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i>';
      logoutBtn.style.cssText = 'background:none; border:none; color:#c62828; font-size:16px; cursor:pointer; padding:6px;';
      logoutBtn.addEventListener('click', function () {
        if (confirm('Log out of your ' + (role || '') + ' session?')) logout();
      });
      container.appendChild(logoutBtn);
    }

    // Hide sidebar nav links this role isn't permitted to open.
    document.querySelectorAll('.nav-menu .nav-item').forEach(function (link) {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      if (!canAccess(href, role)) {
        link.style.display = 'none';
      }
    });

    // If we landed here after being redirected away from a restricted page, say so.
    const params = new URLSearchParams(global.location.search);
    if (params.get('denied') === '1') {
      const banner = document.createElement('div');
      banner.textContent = 'Access denied: your ' + role + ' account cannot open that page.';
      banner.style.cssText = 'background:#ffebee; color:#c62828; border:1px solid #ffcdd2; padding:12px 16px; border-radius:6px; font-size:13px; font-weight:600; margin-bottom:20px;';
      const contentArea = document.querySelector('.content-area');
      if (contentArea) contentArea.insertBefore(banner, contentArea.firstChild);
      global.history.replaceState({}, document.title, global.location.pathname);
    }
  }

  // Builds a delete button's HTML, already disabled/tooltipped if the current
  // role isn't allowed to delete. Use this instead of hand-rolling the button
  // in every table so the permission check can't be forgotten on a new page.
  function deleteButtonHtml(dataAttr, extraClass) {
    const allowed = canDelete();
    const cls = 'delete-record-btn' + (extraClass ? ' ' + extraClass : '');
    const disabledAttr = allowed ? '' : 'disabled';
    const title = allowed ? 'Delete this record' : 'Only Owners and Admins can delete records';
    const style = 'padding:6px 10px; font-size:12px; font-weight:600; border:1px solid ' +
      (allowed ? '#f3c9c9' : '#e5e5e5') + '; background:white; border-radius:6px; ' +
      (allowed ? 'cursor:pointer; color:#c62828;' : 'cursor:not-allowed; color:#bbb;') + ' margin-left:6px;';
    return '<button ' + dataAttr + ' class="' + cls + '" ' + disabledAttr +
      ' title="' + title + '" style="' + style + '"><i class="fa-solid fa-trash-can"></i></button>';
  }

  function blockedAlert() {
    alert('Only Owners and Admins can delete records.');
  }

  global.RamyumRoles = {
    login, logout, getRole, getUsername, isAuthenticated, canAccess, canDelete,
    deleteButtonHtml, blockedAlert, mountUserBadge, guardPage, LANDING_PAGE
  };

  // Run the guard immediately (this script is loaded in <head>, before the
  // body renders) so unauthorized visitors are redirected before any content
  // or data is shown, rather than after a flash of the page.
  guardPage();
})(window);