<div align="center">

# 🔐 Authentiq

### Digital Asset Verification Platform

**Secure digital integrity with local cryptographic primitives and AI-driven analysis.**

[![Live Demo](https://img.shields.io/badge/Demo-Live-blue?style=for-the-badge)](https://authentiq-zeta.vercel.app)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev)

</div>

---

## ✨ Features

- **🔒 SHA-256 Signatures** — Local-only hashing ensures your actual data never leaves your browser
- **⛓️ Immutable Chain** — Every proof is timestamped and recorded permanently in your personal registry ledger
- **🤖 AI Engine** — Intelligent provenance memos generated automatically using Google Gemini
- **📱 PWA Support** — Install as a native app on any device
- **🌙 Dark Mode** — Beautiful Apple-inspired dark and light themes

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)

### Installation

```bash
# Clone the repository
git clone https://github.com/m4rc-dev/Authentiq.git

# Navigate to project directory
cd Authentiq

# Install dependencies
npm install
```

### Configuration

Create a `.env.local` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React 19 | UI Framework |
| TypeScript | Type Safety |
| Vite | Build Tool |
| Tailwind CSS | Styling |
| Google Gemini | AI Analysis |
| Web Crypto API | SHA-256 Hashing |

---

## 📁 Project Structure

```
authentiq/
├── components/       # Reusable UI components
├── pages/           # Route pages
│   ├── Home.tsx     # Landing page
│   ├── Auth.tsx     # Authentication
│   ├── Dashboard.tsx # User dashboard
│   ├── Upload.tsx   # Asset upload & verification
│   ├── Pricing.tsx  # Pricing plans
│   └── VerifyPublic.tsx # Public verification
├── services/        # Business logic & APIs
├── App.tsx          # Main application
├── index.tsx        # Entry point
└── index.html       # HTML template
```

---

## 📄 License

This project is for portfolio demonstration purposes.

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/m4rc-dev">m4rc-dev</a></sub>
</div>
