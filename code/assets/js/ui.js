// ========== UI.JS — Shared Sidebar + Navbar injection ==========
const UI = {
  currentPage: '',

  init() {
    this.currentPage = window.location.pathname.split('/').pop() || 'index.html';
    this.injectSidebar();
    this.injectNavbar();
    this.setupSidebarToggle();
    this.setActiveNav();
    this.restoreCollapsed();
  },

  navItems: [
    { id: 'dashboard', label: 'Dashboard', icon: '🛡️', href: '../pages/dashboard.html', pages: ['dashboard.html'] },
    {
      id: 'toolkit', label: 'Toolkit', icon: '🔧', href: '../pages/toolkit.html', pages: ['toolkit.html'],
      sub: [
        { label: 'Password Generator', href: '../toolkit/password-generator.html', page: 'password-generator.html' },
        { label: 'Password Checker', href: '../toolkit/password-checker.html', page: 'password-checker.html' },
        { label: 'Algo Password Generator', href: '../toolkit/algo-password.html', page: 'algo-password.html' },
        { label: 'Hash Generator', href: '../toolkit/hash-generator.html', page: 'hash-generator.html' },
        { label: 'QR Generator', href: '../toolkit/qr-generator.html', page: 'qr-generator.html' },
      ]
    },
    { id: 'scanner', label: 'URL Scanner', icon: '🔍', href: '../pages/url-scanner.html', pages: ['url-scanner.html'] },
    { id: 'reports', label: 'Reports', icon: '📋', href: '../pages/reports.html', pages: ['reports.html'], badge: true },
    { id: 'settings', label: 'Settings', icon: '⚙️', href: '../pages/settings.html', pages: ['settings.html'] },
    { id: 'about', label: 'About', icon: '📖', href: '../pages/about.html', pages: ['about.html'] },
  ],

  injectSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    const unread = Storage.getUnreadCount();
    const subItems = (subs) => subs.map(s => `
      <a class="nav-sub-item" href="${s.href}" data-page="${s.page}">
        <span class="nav-sub-dot"></span>
        <span>${s.label}</span>
      </a>`).join('');

    const navHtml = this.navItems.map(item => {
      const hasSub = item.sub && item.sub.length;
      const badge = item.badge && unread > 0 ? `<span class="nav-badge" data-key="${item.id}">${unread}</span>` : '';
      const arrow = hasSub ? `<span class="nav-arrow">›</span>` : '';
      return `
        <a class="nav-item" href="${item.href}" data-id="${item.id}" data-tooltip="${item.label}" ${hasSub ? 'onclick="UI.toggleSub(event,this)"' : ''}>
          <span class="nav-icon">${item.icon}</span>
          <span class="nav-label">${item.label}</span>
          ${badge}${arrow}
        </a>
        ${hasSub ? `<div class="nav-submenu" data-parent="${item.id}">${subItems(item.sub)}</div>` : ''}
      `;
    }).join('');

    sidebar.innerHTML = `
      <div class="sidebar-logo">
        <div class="sidebar-logo-icon">🛡️</div>
        <div class="sidebar-logo-text">
          <h2>ThreadGuard</h2>
          <span>Real-Time Security Analysis Suite</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        <div class="nav-section-label">Navigation</div>
        ${navHtml}
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-user" style="display:flex; justify-content:space-between; align-items:center; width:100%">
          <div style="display:flex; align-items:center; gap:10px">
            <div class="user-avatar">CS</div>
            <div class="user-info">
              <div class="user-name">Admin User</div>
              <div class="user-role" style="color:var(--accent-green)">● System Active</div>
            </div>
          </div>
          <button onclick="Auth.logout()" title="Lock / Logout" style="background:none; border:none; color:var(--text-secondary); cursor:pointer; font-size:1.2rem; padding:4px; display:flex; align-items:center; transition:color 0.2s" onmouseover="this.style.color='var(--accent-red)'" onmouseout="this.style.color='var(--text-secondary)'">
            🔒
          </button>
        </div>
      </div>
    `;

    // Add overlay
    let overlay = document.getElementById('sidebar-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'sidebar-overlay';
      overlay.className = 'sidebar-overlay';
      overlay.addEventListener('click', () => this.closeMobile());
      document.body.appendChild(overlay);
    }
  },

  injectNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    const pageNames = {
      'dashboard.html': 'Dashboard', 'toolkit.html': 'Toolkit',
      'url-scanner.html': 'URL Scanner', 'reports.html': 'Reports',
      'settings.html': 'Settings', 'about.html': 'About',
      'password-checker.html': 'Password Checker', 'password-generator.html': 'Password Generator',
      'algo-password.html': 'Algo Password Generator',
      'hash-generator.html': 'Hash Generator',
      'qr-generator.html': 'QR Generator',
      'index.html': 'Home'
    };
    const pageName = pageNames[this.currentPage] || 'ThreadGuard';
    navbar.innerHTML = `
      <div class="navbar-left">
        <button class="navbar-mobile-toggle" onclick="UI.toggleMobile()" aria-label="Toggle menu">☰</button>
        <div class="breadcrumb">
          <span>ThreadGuard</span>
          <span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${pageName}</span>
        </div>
      </div>
      <div class="navbar-search">
        <span class="navbar-search-icon">🔍</span>
        <input type="text" placeholder="Search tools..." id="global-search" autocomplete="off">
      </div>
      <div class="navbar-right">
        <div class="navbar-status"><div class="status-dot"></div>Protected</div>
        <a href="../pages/reports.html" class="navbar-btn" title="Reports">
          📋<span class="navbar-notif-dot" style="display:none"></span>
        </a>
        <button class="navbar-btn" onclick="Theme.toggle()" title="Toggle theme">🌙</button>
        <button class="navbar-btn" onclick="UI.toggleSidebar()" title="Toggle sidebar">⊟</button>
      </div>
    `;
    // Init notif dot
    const count = Storage.getUnreadCount();
    const dot = navbar.querySelector('.navbar-notif-dot');
    if (dot && count > 0) dot.style.display = 'block';
  },

  setActiveNav() {
    document.querySelectorAll('.nav-item, .nav-sub-item').forEach(el => {
      const page = el.dataset.page || el.getAttribute('href')?.split('/').pop();
      if (page === this.currentPage) {
        el.classList.add('active');
        // Open parent submenu if sub-item
        if (el.classList.contains('nav-sub-item')) {
          const submenu = el.closest('.nav-submenu');
          if (submenu) { submenu.classList.add('open'); }
          const parent = submenu?.previousElementSibling;
          if (parent) { parent.classList.add('active', 'open'); }
        }
      }
    });
  },

  toggleSub(e, el) {
    e.preventDefault();
    const parentId = el.dataset.id;
    const submenu = document.querySelector(`.nav-submenu[data-parent="${parentId}"]`);
    if (submenu) {
      submenu.classList.toggle('open');
      el.classList.toggle('open');
    }
    // Navigate if not collapsed
    if (!document.getElementById('sidebar')?.classList.contains('collapsed')) {
      // just toggle, don't navigate
    }
  },

  toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');
    const navbar = document.getElementById('navbar');
    sidebar?.classList.toggle('collapsed');
    mainContent?.classList.toggle('collapsed');
    navbar?.classList.toggle('collapsed');
    Storage.saveSettings({ ...Storage.getSettings(), sidebarCollapsed: sidebar?.classList.contains('collapsed') });
  },

  restoreCollapsed() {
    const s = Storage.getSettings();
    if (s.sidebarCollapsed) {
      document.getElementById('sidebar')?.classList.add('collapsed');
      document.querySelector('.main-content')?.classList.add('collapsed');
      document.getElementById('navbar')?.classList.add('collapsed');
    }
  },

  toggleMobile() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    sidebar?.classList.toggle('mobile-open');
    overlay?.classList.toggle('active');
  },

  closeMobile() {
    document.getElementById('sidebar')?.classList.remove('mobile-open');
    document.getElementById('sidebar-overlay')?.classList.remove('active');
  },

  setupSidebarToggle() {
    // handled by injected buttons
  }
};

window.UI = UI;
