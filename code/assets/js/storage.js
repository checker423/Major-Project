// ========== STORAGE.JS ==========
const Storage = {
  prefix: 'ThreadGuard_',

  set(key, value) {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch (e) { console.warn('Storage.set failed:', e); }
  },

  get(key, defaultVal = null) {
    try {
      const item = localStorage.getItem(this.prefix + key);
      return item !== null ? JSON.parse(item) : defaultVal;
    } catch { return defaultVal; }
  },

  remove(key) {
    localStorage.removeItem(this.prefix + key);
  },

  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(this.prefix))
      .forEach(k => localStorage.removeItem(k));
  },

  // Scan history
  addScanHistory(entry) {
    const history = this.get('scanHistory', []);
    history.unshift({ ...entry, id: Utils.genId(), timestamp: Date.now() });
    if (history.length > 50) history.splice(50);
    this.set('scanHistory', history);
    return history;
  },

  getScanHistory() { return this.get('scanHistory', []); },
  clearScanHistory() { this.remove('scanHistory'); },

  // Settings
  getSettings() {
    return this.get('settings', {
      theme: 'dark', notifications: true, sounds: true,
      autoScan: false, sidebarCollapsed: false,
      defaultHashAlgorithm: 'SHA-256', passwordDefaultLength: 16
    });
  },
  saveSettings(s) { this.set('settings', s); },

  // Stats
  incrementStat(stat) {
    const stats = this.get('stats', { scans: 0, threats: 0, tools: 0, reports: 0 });
    stats[stat] = (stats[stat] || 0) + 1;
    this.set('stats', stats);
    return stats;
  },
  getStats() {
    return this.get('stats', { scans: 0, threats: 0, tools: 0, reports: 0 });
  },

  // Notifications
  getNotifications() { return this.get('notifications', []); },
  addNotification(n) {
    const notifs = this.getNotifications();
    notifs.unshift({ ...n, id: Utils.genId(), timestamp: Date.now(), read: false });
    this.set('notifications', notifs);
    this.incrementStat('reports');
    return notifs;
  },
  markAllRead() {
    const notifs = this.getNotifications().map(n => ({ ...n, read: true }));
    this.set('notifications', notifs);
    return notifs;
  },
  getUnreadCount() {
    return this.getNotifications().filter(n => !n.read).length;
  }
};

window.Storage = Storage;
