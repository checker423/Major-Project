// ========== NOTIFICATIONS.JS ==========
const NotifSystem = {
  container: null,

  init() {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      document.body.appendChild(this.container);
    }
    this.updateBadge();
  },

  // show() = UI-only toast, NEVER saves to storage
  show(msg, type = 'info', duration = 4000) {
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️', threat: '🛡️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-msg">${Utils.escapeHtml(msg)}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;
    this.container.appendChild(toast);
    if (duration > 0) setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
    // ❌ No longer saves to storage — toasts are UI-only
    return toast;
  },

  // saveReport() = saves a real security event to Reports page
  saveReport(type, title, desc) {
    Storage.addNotification({ type, title, desc });
    this.updateBadge();
  },

  success(msg, dur) { return this.show(msg, 'success', dur); },
  error(msg, dur)   { return this.show(msg, 'error', dur); },
  warning(msg, dur) { return this.show(msg, 'warning', dur); },
  info(msg, dur)    { return this.show(msg, 'info', dur); },

  // threat() = shows toast AND saves to Reports (real security event)
  threat(msg, dur) {
    this.saveReport('threat', '🛡️ Threat Detected', msg);
    return this.show(msg, 'threat', dur);
  },

  updateBadge() {
    const count = Storage.getUnreadCount();
    const dot = document.querySelector('.navbar-notif-dot');
    if (dot) dot.style.display = count > 0 ? 'block' : 'none';
    const badge = document.querySelector('.nav-badge[data-key="notifications"]');
    if (badge) badge.textContent = count > 0 ? count : '';
  }
};

window.NotifSystem = NotifSystem;
