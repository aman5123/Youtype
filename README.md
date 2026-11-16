# YouType 

A premium, highly interactive, and beautiful web-based typing speed application built for keyboard enthusiasts. Track, log, and visualize your typing progression with real-time telemetric stats, customizable theme modes, and custom uploadable books!

---

## ✨ Features

- **🎯 Real-Time Telemetry**: Watch your speed and error data sync live. Beautiful line-graph representation of your WPM & Raw WPM progress across time, with red indicator blips showing exactly when and where typos were made.
- **🎨 Elite Theme Support**: Switch instantly between premium visual experiences:
  - ⬛ **Carbon** (Sleek dark theme)
  - 🟪 **Cyberpunk** (Neon pink, cyan, and glowing visual aesthetics)
  - 🟦 **Nord** (Muted ice-blue developer colors)
  - 🟩 **Matrix** (Retro green terminal cyberpunk styling)
  - 🔮 **Glassmorphism** (Modern translucent glass feel with colorful depth layers)
- **📚 Multiple Modes**:
  - **Time-Trial mode**: Beat the clock (15s / 30s / 60s / 120s sessions).
  - **Word limit mode**: Complete target lists (10 / 25 / 50 / 100 words).
  - **Book-Reader mode**: Read and practice typing actual books page-by-page (comes preloaded with *Alice in Wonderland* or upload your own `.txt` books!).
  - **Custom mode**: Design custom practice word lists.
- **⚡ Smooth Caret Cursor**: Micro-animated caret that matches professional typing engines.
- **📊 Robust Logging**: Keeps a history log of your last 100 sessions, calculating net speed (WPM), accuracy percentage, keystroke breakdown, and date/time.

---

## 🛠️ Tech Stack

- **Framework**: [React](https://react.dev/) + [Vite](https://vite.dev/) (Incredibly fast HMR build cycles)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) with localStorage persistence
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Effects**: [Canvas Confetti](https://github.com/catdad/canvas-confetti)
- **Styling**: Vanilla CSS custom variables & [Tailwind CSS v4](https://tailwindcss.com/)

---

## 🚀 Getting Started

### Prerequisites

Make sure you have **Node.js** (v18.0+) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/youtype.git
   cd youtype
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build the production application:**
   ```bash
   npm run build
   ```

---
** screen shots**
<img width="932" height="967" alt="image" src="https://github.com/user-attachments/assets/6ea7ffaf-5428-4331-a2d3-d6bd2f70742e" />

## 📖 Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Tab</kbd> | Instantly resets and starts a new practice session |
| <kbd>Backspace</kbd> | Corrects characters, and allows stepping back to correct previous words when typed field is empty |
| <kbd>Space</kbd> | Submits the current word and advances to the next word |

---

## 🧠 Design Philosophy

YouType is engineered to be as distraction-free as possible while typing, but highly informative once the session finishes. By avoiding unnecessary side-effects during active state updates, the application ensures maximum rendering performance and 100% correct keystroke-timing synchronization.
