import * as vscode from 'vscode';
import { StatsTracker } from './statsTracker';

export class DashboardPanel {
  public static currentPanel: DashboardPanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];
  private statsTracker: StatsTracker;

  public static createOrShow(extensionUri: vscode.Uri, statsTracker: StatsTracker) {
    const column = vscode.window.activeTextEditor
      ? vscode.ViewColumn.Beside
      : undefined;

    if (DashboardPanel.currentPanel) {
      DashboardPanel.currentPanel._panel.reveal(column);
      DashboardPanel.currentPanel.update(statsTracker);
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      'tokenReducerDashboard',
      '⚡ Token Reducer Dashboard',
      column || vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
      }
    );

    DashboardPanel.currentPanel = new DashboardPanel(panel, extensionUri, statsTracker);
  }

  private constructor(
    panel: vscode.WebviewPanel,
    extensionUri: vscode.Uri,
    statsTracker: StatsTracker
  ) {
    this._panel = panel;
    this._extensionUri = extensionUri;
    this.statsTracker = statsTracker;

    this._update();

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    this._panel.webview.onDidReceiveMessage(
      message => {
        switch (message.command) {
          case 'clearHistory':
            statsTracker.clearHistory();
            this._update();
            vscode.window.showInformationMessage('Token Reducer history cleared.');
            break;
          case 'openSettings':
            vscode.commands.executeCommand('workbench.action.openSettings', 'tokenReducer');
            break;
          case 'refresh':
            this._update();
            break;
        }
      },
      null,
      this._disposables
    );
  }

  public update(statsTracker: StatsTracker) {
    this.statsTracker = statsTracker;
    this._update();
  }

  private _update() {
    const sessionStats = this.statsTracker.getSessionStats();
    const allTimeStats = this.statsTracker.getAllTimeStats();
    const recentRecords = this.statsTracker.getRecentRecords(10);

    this._panel.webview.html = this._getHtmlContent(sessionStats, allTimeStats, recentRecords);
  }

  private _getHtmlContent(
    session: ReturnType<StatsTracker['getSessionStats']>,
    allTime: ReturnType<StatsTracker['getAllTimeStats']>,
    recent: ReturnType<StatsTracker['getRecentRecords']>
  ): string {
    const recentRows = recent.map(r => {
      const date = new Date(r.timestamp).toLocaleTimeString();
      const pct = Math.round((r.savedTokens / r.originalTokens) * 100);
      return `
        <tr>
          <td>${date}</td>
          <td>${r.originalTokens.toLocaleString()}</td>
          <td>${r.compressedTokens.toLocaleString()}</td>
          <td class="saved">-${r.savedTokens.toLocaleString()} (${pct}%)</td>
        </tr>
      `;
    }).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Token Reducer Dashboard</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--vscode-font-family);
      background: var(--vscode-editor-background);
      color: var(--vscode-editor-foreground);
      padding: 24px;
      line-height: 1.6;
    }
    h1 { font-size: 1.5rem; margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
    h2 { font-size: 1rem; margin: 24px 0 12px; color: var(--vscode-descriptionForeground); text-transform: uppercase; letter-spacing: 0.05em; }
    .subtitle { color: var(--vscode-descriptionForeground); margin-bottom: 24px; font-size: 0.9rem; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 8px; }
    .card {
      background: var(--vscode-editor-inactiveSelectionBackground);
      border: 1px solid var(--vscode-panel-border);
      border-radius: 8px;
      padding: 16px;
      text-align: center;
    }
    .card .value { font-size: 2rem; font-weight: bold; color: var(--vscode-charts-green); }
    .card .label { font-size: 0.8rem; color: var(--vscode-descriptionForeground); margin-top: 4px; }
    .card.warning .value { color: var(--vscode-charts-yellow); }
    .card.info .value { color: var(--vscode-charts-blue); }
    .card.purple .value { color: var(--vscode-charts-purple); }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th { text-align: left; padding: 8px 12px; background: var(--vscode-editor-inactiveSelectionBackground); color: var(--vscode-descriptionForeground); font-weight: 600; }
    td { padding: 8px 12px; border-bottom: 1px solid var(--vscode-panel-border); }
    .saved { color: var(--vscode-charts-green); font-weight: 600; }
    .empty { text-align: center; padding: 32px; color: var(--vscode-descriptionForeground); }
    .actions { display: flex; gap: 12px; margin-top: 24px; flex-wrap: wrap; }
    button {
      padding: 8px 16px;
      border: 1px solid var(--vscode-button-border, transparent);
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
      font-family: inherit;
    }
    .btn-primary {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }
    .btn-primary:hover { background: var(--vscode-button-hoverBackground); }
    .btn-secondary {
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }
    .btn-secondary:hover { background: var(--vscode-button-secondaryHoverBackground); }
    .btn-danger {
      background: transparent;
      color: var(--vscode-errorForeground);
      border-color: var(--vscode-errorForeground);
    }
    .section { margin-bottom: 32px; }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      background: var(--vscode-badge-background);
      color: var(--vscode-badge-foreground);
      margin-left: 8px;
    }
    .tip {
      background: var(--vscode-textBlockQuote-background);
      border-left: 3px solid var(--vscode-charts-blue);
      padding: 12px 16px;
      border-radius: 0 4px 4px 0;
      font-size: 0.85rem;
      margin-top: 16px;
    }
  </style>
</head>
<body>
  <h1>⚡ Token Reducer <span class="badge">Dashboard</span></h1>
  <p class="subtitle">Reduce AI token usage without losing performance or efficiency</p>

  <div class="section">
    <h2>This Session</h2>
    <div class="cards">
      <div class="card">
        <div class="value">${session.totalSaved.toLocaleString()}</div>
        <div class="label">Tokens Saved</div>
      </div>
      <div class="card info">
        <div class="value">${session.total}</div>
        <div class="label">Compressions</div>
      </div>
      <div class="card warning">
        <div class="value">${session.avgReduction}%</div>
        <div class="label">Avg Reduction</div>
      </div>
      <div class="card purple">
        <div class="value">${session.totalOriginal.toLocaleString()}</div>
        <div class="label">Original Tokens</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>All Time</h2>
    <div class="cards">
      <div class="card">
        <div class="value">${allTime.totalSaved.toLocaleString()}</div>
        <div class="label">Total Tokens Saved</div>
      </div>
      <div class="card info">
        <div class="value">${allTime.totalCompressions}</div>
        <div class="label">Total Compressions</div>
      </div>
      <div class="card warning">
        <div class="value">${allTime.avgReduction}%</div>
        <div class="label">Avg Reduction</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>Recent Compressions</h2>
    ${recent.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Time</th>
          <th>Original</th>
          <th>Compressed</th>
          <th>Saved</th>
        </tr>
      </thead>
      <tbody>
        ${recentRows}
      </tbody>
    </table>
    ` : `<div class="empty">No compressions yet. Use Ctrl+Alt+T to compress code!</div>`}
  </div>

  <div class="tip">
    💡 <strong>Tip:</strong> Use <kbd>Ctrl+Alt+C</kbd> to copy compressed code directly to clipboard before pasting into any AI chat (ChatGPT, Claude, Gemini, etc.)
  </div>

  <div class="actions">
    <button class="btn-primary" onclick="refresh()">🔄 Refresh</button>
    <button class="btn-secondary" onclick="openSettings()">⚙️ Settings</button>
    <button class="btn-danger" onclick="clearHistory()">🗑️ Clear History</button>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    function refresh() { vscode.postMessage({ command: 'refresh' }); }
    function openSettings() { vscode.postMessage({ command: 'openSettings' }); }
    function clearHistory() {
      if (confirm('Clear all compression history?')) {
        vscode.postMessage({ command: 'clearHistory' });
      }
    }
  </script>
</body>
</html>`;
  }

  public dispose() {
    DashboardPanel.currentPanel = undefined;
    this._panel.dispose();
    while (this._disposables.length) {
      const d = this._disposables.pop();
      if (d) d.dispose();
    }
  }
}
