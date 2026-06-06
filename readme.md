# 🔐 PM - Password Manager

A lightweight and secure password manager built with **Vanilla JavaScript**, **Tailwind CSS**, and the **Web Crypto API**.

🌐 Live Demo: https://pm.mobinnz.ir/

## ✨ Features

- 🔑 Master Password Authentication
- 🔒 AES-GCM Encryption for stored passwords
- 🛡️ PBKDF2 Key Derivation with SHA-256
- 💾 Local Storage-based encrypted vault
- 🌙 Dark / Light Theme Toggle
- 🔍 Search saved accounts instantly
- 📋 One-click username & password copy
- 🔐 Lock / Unlock vault functionality
- 📱 Responsive design for desktop and mobile

## 🚀 How It Works

1. Create a master password.
2. A secure encryption key is generated using PBKDF2.
3. All credentials are encrypted using AES-GCM before being stored.
4. Encrypted data is saved locally in the browser.
5. The master password is never stored.

## 🛠️ Tech Stack

- JavaScript (ES6+)
- Tailwind CSS
- Vite
- Web Crypto API

## 📦 Installation

Clone the repository:

```bash
git clone https://github.com/your-username/password-manager.git
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## 🔒 Security Notes

- Passwords are encrypted using AES-GCM 256-bit encryption.
- Encryption keys are derived with PBKDF2 and SHA-256.
- Sensitive data remains on the user's device.
- No backend or external database is used.

## 📸 Preview

Visit the live demo:

https://pm.mobinnz.ir/

---

Made with 💙 by Mobin Nayebizade
