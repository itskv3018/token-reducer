import * as vscode from 'vscode';
import { TokenCompressor } from './compressor';
import { TokenCounter } from './tokenCounter';
import { StatusBarManager } from './statusBar';
import { DashboardPanel } from './dashboard';
import { StatsTracker } from './statsTracker';

let statusBarManager: StatusBarManager;
let statsTracker: StatsTracker;

export function activate(context: vscode.ExtensionContext) {
  console.log('Token Reducer is now active!');

  // Initialize core services
  statsTracker = new StatsTracker(context);
  statusBarManager = new StatusBarManager(context, statsTracker);

  // Register all commands
  const commands = [
    vscode.commands.registerCommand('tokenReducer.compressSelection', () =>
      handleCompressSelection(context)
    ),
    vscode.commands.registerCommand('tokenReducer.compressFile', () =>
      handleCompressFile(context)
    ),
    vscode.commands.registerCommand('tokenReducer.copyCompressed', () =>
      handleCopyCompressed(context)
    ),
    vscode.commands.registerCommand('tokenReducer.showTokenCount', () =>
      handleShowTokenCount()
    ),
    vscode.commands.registerCommand('tokenReducer.openSettings', () =>
      vscode.commands.executeCommand('workbench.action.openSettings', 'tokenReducer')
    ),
    vscode.commands.registerCommand('tokenReducer.showDashboard', () =>
      DashboardPanel.createOrShow(context.extensionUri, statsTracker)
    ),
  ];

  commands.forEach(cmd => context.subscriptions.push(cmd));

  // Update status bar on editor change
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(() => statusBarManager.update()),
    vscode.window.onDidChangeTextEditorSelection(() => statusBarManager.update()),
    vscode.workspace.onDidChangeTextDocument(() => statusBarManager.update())
  );

  // Initial status bar update
  statusBarManager.update();

  vscode.window.showInformationMessage(
    '⚡ Token Reducer activated! Use Ctrl+Alt+T to compress selection.',
    'Open Dashboard'
  ).then(selection => {
    if (selection === 'Open Dashboard') {
      DashboardPanel.createOrShow(context.extensionUri, statsTracker);
    }
  });
}

async function handleCompressSelection(context: vscode.ExtensionContext) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor found.');
    return;
  }

  const selection = editor.selection;
  const text = editor.document.getText(selection.isEmpty ? undefined : selection);

  if (!text.trim()) {
    vscode.window.showWarningMessage('No text to compress.');
    return;
  }

  const config = vscode.workspace.getConfiguration('tokenReducer');
  const level = config.get<string>('compressionLevel', 'medium');
  const language = editor.document.languageId;

  const compressor = new TokenCompressor(level as any, language);
  const result = compressor.compress(text);

  const originalTokens = TokenCounter.estimate(text);
  const compressedTokens = TokenCounter.estimate(result.compressed);
  const savings = originalTokens - compressedTokens;
  const savingsPct = Math.round((savings / originalTokens) * 100);

  // Show result in a new editor tab
  const doc = await vscode.workspace.openTextDocument({
    content: result.compressed,
    language: language,
  });

  await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);

  // Track stats
  statsTracker.recordCompression(originalTokens, compressedTokens);

  if (config.get<boolean>('showSavingsNotification', true)) {
    vscode.window.showInformationMessage(
      `⚡ Compressed! ${originalTokens} → ${compressedTokens} tokens (saved ${savings} tokens, ${savingsPct}% reduction)`,
      'Copy to Clipboard'
    ).then(async (action) => {
      if (action === 'Copy to Clipboard') {
        await vscode.env.clipboard.writeText(result.compressed);
        vscode.window.showInformationMessage('Compressed code copied to clipboard!');
      }
    });
  }
}

async function handleCompressFile(context: vscode.ExtensionContext) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor found.');
    return;
  }

  const text = editor.document.getText();
  const config = vscode.workspace.getConfiguration('tokenReducer');
  const level = config.get<string>('compressionLevel', 'medium');
  const language = editor.document.languageId;

  const compressor = new TokenCompressor(level as any, language);
  const result = compressor.compress(text);

  const originalTokens = TokenCounter.estimate(text);
  const compressedTokens = TokenCounter.estimate(result.compressed);
  const savings = originalTokens - compressedTokens;
  const savingsPct = Math.round((savings / originalTokens) * 100);

  const doc = await vscode.workspace.openTextDocument({
    content: result.compressed,
    language: language,
  });

  await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
  statsTracker.recordCompression(originalTokens, compressedTokens);

  vscode.window.showInformationMessage(
    `⚡ File compressed! ${originalTokens} → ${compressedTokens} tokens (${savingsPct}% reduction)`
  );
}

async function handleCopyCompressed(context: vscode.ExtensionContext) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor found.');
    return;
  }

  const selection = editor.selection;
  const text = editor.document.getText(selection.isEmpty ? undefined : selection);

  if (!text.trim()) {
    vscode.window.showWarningMessage('No text selected.');
    return;
  }

  const config = vscode.workspace.getConfiguration('tokenReducer');
  const level = config.get<string>('compressionLevel', 'medium');
  const language = editor.document.languageId;

  const compressor = new TokenCompressor(level as any, language);
  const result = compressor.compress(text);

  await vscode.env.clipboard.writeText(result.compressed);

  const originalTokens = TokenCounter.estimate(text);
  const compressedTokens = TokenCounter.estimate(result.compressed);
  const savings = originalTokens - compressedTokens;

  statsTracker.recordCompression(originalTokens, compressedTokens);

  vscode.window.showInformationMessage(
    `📋 Compressed code copied! Saved ${savings} tokens (${Math.round((savings / originalTokens) * 100)}% reduction)`
  );
}

function handleShowTokenCount() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor found.');
    return;
  }

  const selection = editor.selection;
  const text = editor.document.getText(selection.isEmpty ? undefined : selection);
  const tokens = TokenCounter.estimate(text);
  const label = selection.isEmpty ? 'entire file' : 'selection';

  vscode.window.showInformationMessage(
    `🔢 Token count for ${label}: ~${tokens.toLocaleString()} tokens`
  );
}

export function deactivate() {
  statusBarManager?.dispose();
}
