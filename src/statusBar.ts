import * as vscode from 'vscode';
import { TokenCounter } from './tokenCounter';
import { StatsTracker } from './statsTracker';

export class StatusBarManager {
  private tokenItem: vscode.StatusBarItem;
  private savingsItem: vscode.StatusBarItem;
  private statsTracker: StatsTracker;

  constructor(context: vscode.ExtensionContext, statsTracker: StatsTracker) {
    this.statsTracker = statsTracker;

    // Token count item (left side)
    this.tokenItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100
    );
    this.tokenItem.command = 'tokenReducer.showTokenCount';
    this.tokenItem.tooltip = 'Click to show token count details';
    context.subscriptions.push(this.tokenItem);

    // Savings item (right side)
    this.savingsItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      99
    );
    this.savingsItem.command = 'tokenReducer.showDashboard';
    this.savingsItem.tooltip = 'Total tokens saved this session — click for dashboard';
    context.subscriptions.push(this.savingsItem);

    this.update();
  }

  update() {
    const config = vscode.workspace.getConfiguration('tokenReducer');
    if (!config.get<boolean>('showStatusBar', true)) {
      this.tokenItem.hide();
      this.savingsItem.hide();
      return;
    }

    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      this.tokenItem.hide();
      this.savingsItem.hide();
      return;
    }

    const selection = editor.selection;
    const text = editor.document.getText(selection.isEmpty ? undefined : selection);
    const tokens = TokenCounter.estimate(text);
    const label = selection.isEmpty ? '' : ' (sel)';

    // Token count display
    const icon = tokens > 8000 ? '$(warning)' : tokens > 4000 ? '$(info)' : '$(zap)';
    this.tokenItem.text = `${icon} ~${this.formatNumber(tokens)} tokens${label}`;
    this.tokenItem.backgroundColor =
      tokens > 8000
        ? new vscode.ThemeColor('statusBarItem.warningBackground')
        : undefined;
    this.tokenItem.show();

    // Session savings display
    const totalSaved = this.statsTracker.getTotalSaved();
    if (totalSaved > 0) {
      this.savingsItem.text = `$(arrow-down) ${this.formatNumber(totalSaved)} saved`;
      this.savingsItem.show();
    } else {
      this.savingsItem.hide();
    }
  }

  private formatNumber(n: number): string {
    if (n >= 1000) {
      return `${(n / 1000).toFixed(1)}k`;
    }
    return n.toString();
  }

  dispose() {
    this.tokenItem.dispose();
    this.savingsItem.dispose();
  }
}
