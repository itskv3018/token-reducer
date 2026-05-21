# ⚡ Token Reducer — AI Context Optimizer

> Reduce AI token usage by up to **60%** without losing code meaning, performance, or efficiency.

[![CI](https://github.com/your-username/token-reducer/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/token-reducer/actions/workflows/ci.yml)
[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/token-reducer.token-reducer)](https://marketplace.visualstudio.com/items?itemName=token-reducer.token-reducer)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Works with **any AI** — ChatGPT, Claude, Gemini, GitHub Copilot, Continue, Cursor, and more.

---

## 📋 Table of Contents

- [What is Token Reducer?](#what-is-token-reducer)
- [Installation](#installation)
- [How to Use](#how-to-use)
- [Features](#features)
- [Compression Levels](#compression-levels)
- [Settings](#settings)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Supported Languages](#supported-languages)
- [Project Structure](#project-structure)
- [Development Setup](#development-setup)
- [Contributing](#contributing)
- [Deploy to Marketplace](#deploy-to-marketplace)

---

## What is Token Reducer?

When you paste code into an AI chat (ChatGPT, Claude, etc.) or use an AI coding assistant, every character costs tokens. More tokens = higher cost + slower responses + hitting context limits faster.

Token Reducer **compresses your code before it reaches the AI** — removing comments, blank lines, duplicate imports, and redundant whitespace — while keeping the logic 100% intact.

**Example:**

```
Before: 847 tokens  →  After: 312 tokens  (63% reduction)
```

The AI still understands your code perfectly. You just pay for less.

---

## Installation

### Option 1 — VS Code Marketplace (recommended)
1. Open VS Code
2. Press `Ctrl+Shift+X` to open Extensions
3. Search for **"Token Reducer"**
4. Click **Install**

### Option 2 — Install from VSIX (manual)
1. Download `token-reducer-x.x.x.vsix` from [GitHub Releases](https://github.com/your-username/token-reducer/releases)
2. Open VS Code
3. Press `Ctrl+Shift+X` → click `···` (top right) → **Install from VSIX...**
4. Select the downloaded `.vsix` file
5. Reload VS Code when prompted

### Option 3 — Build from source
```bash
git clone https://github.com/your-username/token-reducer.git
cd token-reducer
npm install
npm run compile
# Then press F5 in VS Code to launch Extension Development Host
```

---

## How to Use

### 🚀 Quick Start (3 steps)

**Step 1** — Open any code file in VS Code

**Step 2** — Select the code you want to send to AI (or skip to compress the whole file)

**Step 3** — Press `Ctrl+Alt+C` → compressed code is copied to your clipboard

Now paste it into ChatGPT, Claude, Gemini, or any AI chat. Done.

---

### Method 1 — Copy Compressed to Clipboard `Ctrl+Alt+C`

The fastest workflow. Select code → press shortcut → paste into AI.

```
1. Select your code (or don't, to compress the whole file)
2. Press Ctrl+Alt+C  (Mac: Cmd+Alt+C)
3. Open ChatGPT / Claude / Gemini
4. Paste (Ctrl+V)
5. Ask your question
```

The AI receives the compressed version. You save tokens. The AI still understands everything.

---

### Method 2 — Compress and Preview `Ctrl+Alt+T`

Opens the compressed code in a side panel so you can review it before copying.

```
1. Select your code
2. Press Ctrl+Alt+T  (Mac: Cmd+Alt+T)
3. A new tab opens beside your file showing the compressed version
4. Review it, then copy manually if you want
```

---

### Method 3 — Right-Click Menu

Right-click anywhere in the editor:

```
Right-click → Token Reducer: Compress Selection for AI
Right-click → Token Reducer: Copy Compressed to Clipboard
Right-click → Token Reducer: Show Token Count
```

---

### Method 4 — Command Palette

Press `Ctrl+Shift+P` and type **"Token Reducer"** to see all commands:

| Command | What it does |
|---------|-------------|
| `Token Reducer: Compress Selection for AI` | Compress selected code, open in side panel |
| `Token Reducer: Compress Entire File for AI` | Compress whole file, open in side panel |
| `Token Reducer: Copy Compressed to Clipboard` | Compress + copy in one step |
| `Token Reducer: Show Token Count` | Show token count for selection or file |
| `Token Reducer: Show Dashboard` | Open stats dashboard |
| `Token Reducer: Open Settings` | Open extension settings |

---

### Method 5 — Status Bar

The bottom status bar always shows the token count for your current file or selection:

```
⚡ ~1.2k tokens        ← click to see details
↓ 847 saved            ← tokens saved this session, click for dashboard
```

- **Green** = low token count (< 1k)
- **Yellow** = medium (1k–4k)
- **Orange warning** = high (4k–8k)
- **Red warning** = very high (8k+)

---

### Real-World Workflow Examples

#### Asking ChatGPT to review your code
```
1. Open your file in VS Code
2. Press Ctrl+Alt+C  (copies compressed version)
3. Go to chat.openai.com
4. Type: "Review this code for bugs:"
5. Paste (Ctrl+V)
6. Send
```

#### Using with GitHub Copilot Chat
```
1. Select the relevant function
2. Press Ctrl+Alt+C
3. Open Copilot Chat (Ctrl+Shift+I)
4. Paste and ask your question
```

#### Using with Claude / Anthropic
```
1. Select multiple files worth of context
2. Press Ctrl+Alt+C
3. Paste into claude.ai
4. Claude gets the full context at lower token cost
```

#### Compressing before using Continue / Cursor
```
1. Select code in editor
2. Press Ctrl+Alt+T to preview compressed version
3. Copy from the preview tab
4. Use in your AI assistant
```

---

## Features

### ⚡ Smart Compression
Removes everything the AI doesn't need to understand your code:
- Inline comments (`// ...`, `# ...`, `/* ... */`)
- Excessive blank lines
- Trailing whitespace
- Duplicate import statements
- Redundant type annotations (aggressive mode)
- Console/debug statements (aggressive mode)

### 🔢 Live Token Counter
Real-time token count in the status bar. Updates as you type or change your selection. Helps you know when you're approaching context limits.

### 📋 One-Shortcut Copy
`Ctrl+Alt+C` compresses and copies in a single action. No extra steps.

### 📊 Dashboard
Tracks how many tokens you've saved over time. Open with `Ctrl+Shift+P` → "Token Reducer: Show Dashboard".

### 🌐 Works with Any AI
Token Reducer doesn't integrate with any specific AI — it just compresses your code before you paste it. So it works with:
- ChatGPT (chat.openai.com)
- Claude (claude.ai)
- Gemini (gemini.google.com)
- GitHub Copilot Chat
- Continue (VS Code extension)
- Cursor
- Any other AI tool

---

## Compression Levels

Set in Settings (`Ctrl+,` → search "Token Reducer"):

### Light
- Removes extra blank lines (3+ → 1)
- Trims trailing whitespace
- Best for: when you want minimal changes

### Medium *(default, recommended)*
- Everything in Light, plus:
- Removes inline and block comments
- Preserves JSDoc / docstring comments
- Normalizes internal whitespace
- Deduplicates import statements
- Best for: everyday use

### Aggressive
- Everything in Medium, plus:
- Shortens common variable names (`response` → `res`, `error` → `err`)
- Removes TypeScript type annotations
- Removes `console.log` / `console.error` statements
- Collapses simple arrow functions
- Best for: maximum token savings, large files

---

## Settings

Open with `Ctrl+,` and search **"Token Reducer"**, or via Command Palette → "Token Reducer: Open Settings".

| Setting | Default | Description |
|---------|---------|-------------|
| `tokenReducer.compressionLevel` | `medium` | `light`, `medium`, or `aggressive` |
| `tokenReducer.showStatusBar` | `true` | Show token count in status bar |
| `tokenReducer.autoCompress` | `false` | Auto-compress when copying |
| `tokenReducer.preserveDocComments` | `true` | Keep JSDoc/docstrings |
| `tokenReducer.showSavingsNotification` | `true` | Show savings popup after compression |
| `tokenReducer.targetModel` | `gpt-4` | Model for token cost estimation |

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Alt+T` | Compress selection → open in side panel |
| `Ctrl+Alt+C` | Compress + copy to clipboard |

You can customize these in `File → Preferences → Keyboard Shortcuts` → search "tokenReducer".

---

## Supported Languages

| Language | Comment Removal | Notes |
|----------|----------------|-------|
| JavaScript | ✅ `//` and `/* */` | Preserves JSDoc |
| TypeScript | ✅ `//` and `/* */` | Also removes type annotations (aggressive) |
| JSX / TSX | ✅ | Same as JS/TS |
| Python | ✅ `#` and `"""` | Preserves docstrings |
| HTML | ✅ `<!-- -->` | |
| CSS / SCSS / Less | ✅ `/* */` | |
| Java | ✅ `//` and `/* */` | |
| C / C++ | ✅ `//` and `/* */` | |
| C# | ✅ `//` and `/* */` | |
| Go | ✅ `//` and `/* */` | |
| Rust | ✅ `//` and `/* */` | |
| Other | ✅ (C-style fallback) | |

---

## Project Structure

```
token-reducer/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              # Runs tests on every push/PR
│   │   └── release.yml         # Publishes to marketplace on tag
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── pull_request_template.md
│
├── src/
│   ├── extension.ts            # Entry point, registers all commands
│   ├── compressor.ts           # Core compression engine
│   ├── tokenCounter.ts         # Token estimation logic
│   ├── statusBar.ts            # Status bar token counter
│   ├── dashboard.ts            # Webview dashboard panel
│   ├── statsTracker.ts         # Session + all-time stats
│   └── test/
│       ├── standalone.test.ts  # Unit tests (run without VS Code)
│       ├── compressor.test.ts  # VS Code integration tests
│       ├── index.ts            # Test runner entry
│       └── runTest.ts          # VS Code test launcher
│
├── images/
│   ├── icon.png                # Extension icon (128x128)
│   ├── icon.svg                # SVG version
│   └── icon-small.svg          # Activity bar icon
│
├── out/                        # Compiled JS (git-ignored)
├── node_modules/               # Dependencies (git-ignored)
│
├── .eslintrc.json              # ESLint config
├── .gitignore
├── .vscodeignore               # Files excluded from VSIX
├── CHANGELOG.md
├── LICENSE
├── package.json                # Extension manifest + scripts
├── README.md
├── tsconfig.json               # Main TypeScript config
└── tsconfig.test.json          # Test TypeScript config
```

---

## Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- [VS Code](https://code.visualstudio.com/) v1.85 or higher
- Git

### Clone and install
```bash
git clone https://github.com/your-username/token-reducer.git
cd token-reducer
npm install
```

### Run in development
```bash
# Compile TypeScript
npm run compile

# Then in VS Code, press F5
# This opens a new VS Code window with the extension loaded
```

### Run tests
```bash
npm test
```

### Watch mode (auto-recompile on save)
```bash
npm run watch
# Then press F5 in VS Code
```

### Package as VSIX
```bash
npm run package
# Creates token-reducer-x.x.x.vsix
```

---

## Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run tests: `npm test`
5. Commit: `git commit -m "feat: add my feature"`
6. Push: `git push origin feature/my-feature`
7. Open a Pull Request

Please use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages:
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `test:` tests
- `chore:` maintenance

---

## Deploy to Marketplace

### First-time setup
1. Go to [marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage)
2. Sign in with a Microsoft account
3. Create a publisher (e.g. `your-username`)
4. Update `"publisher"` in `package.json` to match
5. Get a Personal Access Token from [dev.azure.com](https://dev.azure.com) → User Settings → Personal Access Tokens
   - Scope: **Marketplace → Manage**

### Manual publish
```bash
npx vsce login your-publisher-name
npx vsce publish
```

### Automated publish via GitHub Actions
1. Go to your GitHub repo → **Settings → Secrets → Actions**
2. Add secret: `VSCE_PAT` = your Personal Access Token
3. Push a tag to trigger the release workflow:
```bash
git tag v1.0.0
git push origin v1.0.0
```
The workflow will automatically build, test, create a GitHub Release, and publish to the marketplace.

---

## License

MIT — see [LICENSE](LICENSE)
