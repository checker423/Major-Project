# 🛡️ ThreadGuard — Real-Time Security Analysis Suite

> A professional, dark-themed cybersecurity toolkit built with HTML, CSS, and Vanilla JavaScript. No frameworks, no dependencies — just pure web tech.

---

## 📸 Overview

ThreadGuard is a browser-based security suite that provides real-time URL scanning, password tools, hash generation, QR code creation, and downloadable security reports — all in a sleek dark cyber-themed interface.

---

## ✨ Features

### 🔒 Secure Access Control
- Global passkey protection for all tools and dashboards
- Cyber-themed login interface with Matrix digital rain and interactive keypad
- Session-based authentication — automatically locks the system on new sessions
- Customizable passkey via the Settings page (default: `1234`)

### 🔍 URL Scanner
- Scans any URL for phishing, malware patterns, and suspicious content
- **3-Level threat system:**
  - ✅ **Level 1** — Safe URL (Score ≥ 70)
  - ⚠️ **Level 2** — Suspicious URL (Score 40–69)
  - 🚨 **Level 3** — Dangerous URL (Score < 40)
- Checks: HTTPS, suspicious keywords, bad TLDs, IP addresses, URL length, special characters, subdomains
- Scan history stored locally
❌ HTTPS nahi hai	-25
⚠️ Suspicious keywords mile (login, verify, bank, paypal...)	-10 per word (max -35)
🌐 Suspicious TLD (.xyz, .tk, .ru, .ml, .ga...)	-20
📏 URL 100+ characters ka hai	-10
🖥️ IP address use hua domain ki jagah	-20
🔗 3+ subdomains hain	-15
🔣 Special characters (@, %, ~) hain	-10
Score >= 70  →  ✅ Safe URL      (Level 1) — Green
Score 40-69  →  ⚠️ Suspicious   (Level 2) — Yellow  
Score < 40   →  🚨 Dangerous    (Level 3) — Red



### 🔐 Password Security (3 Tools)
| Tool | Description |
|---|---|
| 🎲 Password Generator | Cryptographically secure passwords with custom length & character sets |
| 🔐 Password Checker | Strength analysis, entropy calculation, crack time estimation |
| 🧠 Algo Password Generator | Build passwords using your own algorithm (First Letters / Leet Speak / CamelCase) + instant strength check |

### #️⃣ Hash Generator
- Generate MD5, SHA-1, SHA-256, SHA-512 hashes instantly

### 📱 QR Code Generator
- Generate QR codes for any text or URL
- Download as PNG

### 📋 Security Reports
- Real scan results only (no system noise)
- Filter by: All / Threats / Suspicious / Safe
- **Download as PDF** — full dark cyber-themed PDF report
- Clear all reports + reset stats with one click

### 🛡️ Dashboard
- Security score gauge
- Threat level indicator
- Recent activity feed
- Quick access to all tools

---

## 📁 Project Structure

```
cyber secure/
├── index.html                  # Landing page
├── login.html                  # Secure passkey login interface
├── README.md
│
├── pages/
│   ├── dashboard.html          # Main dashboard
│   ├── url-scanner.html        # URL scanner
│   ├── toolkit.html            # Toolkit overview
│   ├── reports.html            # Security reports + PDF export
│   ├── settings.html           # App settings
│   └── about.html              # About page
│
├── toolkit/
│   ├── password-generator.html # Random password generator
│   ├── password-checker.html   # Password strength checker
│   ├── algo-password.html      # Algorithm-based password generator
│   ├── hash-generator.html     # Hash generator (MD5/SHA)
│   └── qr-generator.html       # QR code generator
│
├── assets/
│   ├── css/
│   │   ├── variables.css       # Design tokens & CSS variables
│   │   ├── style.css           # Global styles
│   │   ├── sidebar.css         # Sidebar navigation
│   │   ├── navbar.css          # Top navbar
│   │   ├── cards.css           # Card components
│   │   ├── dashboard.css       # Dashboard specific styles
│   │   ├── scanner.css         # URL scanner styles
│   │   ├── toolkit.css         # Toolkit page styles
│   │   ├── notifications.css   # Reports/notifications styles
│   │   ├── animations.css      # Animations & transitions
│   │   └── responsive.css      # Mobile responsive styles
│   │
│   └── js/
│       ├── app.js              # App initialization, global search
│       ├── auth.js             # Global authentication guard & passkey logic
│       ├── ui.js               # Sidebar & navbar injection
│       ├── storage.js          # LocalStorage wrapper & stats
│       ├── utils.js            # Helper functions
│       ├── theme.js            # Dark/light theme toggle
│       ├── notifications.js    # Toast system (UI-only, no storage)
│       ├── dashboard.js        # Dashboard logic
│       └── scanner.js          # URL scanning engine
│
└── data/
    ├── suspicious-words.json   # Phishing keyword list
    └── common-passwords.json   # Common password blacklist
```

---

## 🚀 How to Run

### Option 1 — Direct Open
Simply open `index.html` in any modern browser. No server needed.

### Option 2 — Local Server (recommended)
```bash
# Using VS Code Live Server extension (recommended)
# Right-click index.html → "Open with Live Server"

# OR using Python
python -m http.server 5500

# OR using Node.js
npx serve .
```

Then open: `http://127.0.0.1:5500`

---

## 🧠 How URL Scanning Works

The scanner uses **pattern-based local analysis** — no external API calls:

| Check | Penalty |
|---|---|
| No HTTPS | -25 pts |
| Suspicious keywords (login, verify, bank...) | -10 per word (max -35) |
| Suspicious TLD (.xyz, .tk, .ru...) | -20 pts |
| URL > 100 characters | -10 pts |
| IP address used as domain | -20 pts |
| More than 2 subdomains | -15 pts |
| Special characters (@, %, ~) | -10 pts |

**Final score → Level assigned (1, 2, or 3)**

---

## 📄 PDF Report Format

Downloaded reports include:
- **Dark cyber-themed background** (`#060810`)
- ThreadGuard branded header with green accent
- 4-stat summary cards (Scans / Threats / Suspicious / Safe)
- Color-coded entries per scan result
- Timestamp, URL, and verdict for each entry
- Auto multi-page support
- Footer with page numbers

---

## 💾 Data Storage

All data is stored in **browser LocalStorage** under the `ThreadGuard_` prefix:

| Key | Content |
|---|---|
| `ThreadGuard_stats` | Scan counts, threat counts |
| `ThreadGuard_scanHistory` | Last 50 scanned URLs |
| `ThreadGuard_notifications` | Security reports (real events only) |
| `ThreadGuard_settings` | User preferences |
| `ThreadGuard_passkey` | Custom user passkey (default: 1234) |

> 🔑 **Session State:** The login session is maintained using `SessionStorage` (`ThreadGuard_Auth`). Closing the browser tab locks the system.
> ⚠️ Clearing browser data will reset all stats, history, and passkeys.

---

## 🔧 Tech Stack

| Technology | Usage |
|---|---|
| HTML5 | Structure & semantics |
| Vanilla CSS | Styling, animations, glassmorphism |
| Vanilla JavaScript (ES6+) | All logic, no frameworks |
| Web Audio API | Sound effects for login & security alerts |
| Web Crypto API | Cryptographically secure password generation |
| LocalStorage & SessionStorage | Persistent data storage & session auth |
| jsPDF (CDN) | PDF report generation |
| QRCode.js (CDN) | QR code generation |

---

## 🎨 Design System

- **Primary font:** Inter (Google Fonts)
- **Mono font:** JetBrains Mono
- **Background:** `#060810` → `#0a0e1c`
- **Accent Green:** `#00ff41`
- **Accent Cyan:** `#00d4ff`
- **Accent Red:** `#ff4757`
- **Theme:** Dark mode default, Light mode toggle available

---

## 👤 Author

**Vansh**
ThreadGuard Security Suite — 2026

---

> 🔒 *This toolkit is for educational and personal use only. URL scanning is pattern-based and does not replace professional security tools.*
