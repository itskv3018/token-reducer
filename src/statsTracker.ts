import * as vscode from 'vscode';

export interface CompressionRecord {
  timestamp: number;
  originalTokens: number;
  compressedTokens: number;
  savedTokens: number;
}

export class StatsTracker {
  private context: vscode.ExtensionContext;
  private sessionRecords: CompressionRecord[] = [];

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  recordCompression(originalTokens: number, compressedTokens: number) {
    const saved = originalTokens - compressedTokens;
    const record: CompressionRecord = {
      timestamp: Date.now(),
      originalTokens,
      compressedTokens,
      savedTokens: saved,
    };

    this.sessionRecords.push(record);

    // Persist to global state
    const allRecords = this.getAllRecords();
    allRecords.push(record);

    // Keep only last 1000 records
    const trimmed = allRecords.slice(-1000);
    this.context.globalState.update('tokenReducer.records', trimmed);
  }

  getTotalSaved(): number {
    return this.sessionRecords.reduce((sum, r) => sum + r.savedTokens, 0);
  }

  getSessionStats() {
    const total = this.sessionRecords.length;
    const totalOriginal = this.sessionRecords.reduce((s, r) => s + r.originalTokens, 0);
    const totalCompressed = this.sessionRecords.reduce((s, r) => s + r.compressedTokens, 0);
    const totalSaved = this.getTotalSaved();
    const avgReduction = totalOriginal > 0
      ? Math.round((totalSaved / totalOriginal) * 100)
      : 0;

    return { total, totalOriginal, totalCompressed, totalSaved, avgReduction };
  }

  getAllTimeStats() {
    const records = this.getAllRecords();
    const totalOriginal = records.reduce((s, r) => s + r.originalTokens, 0);
    const totalSaved = records.reduce((s, r) => s + r.savedTokens, 0);
    const avgReduction = totalOriginal > 0
      ? Math.round((totalSaved / totalOriginal) * 100)
      : 0;

    return {
      totalCompressions: records.length,
      totalOriginal,
      totalSaved,
      avgReduction,
    };
  }

  getRecentRecords(limit = 10): CompressionRecord[] {
    return this.getAllRecords().slice(-limit).reverse();
  }

  private getAllRecords(): CompressionRecord[] {
    return this.context.globalState.get<CompressionRecord[]>('tokenReducer.records', []);
  }

  clearHistory() {
    this.context.globalState.update('tokenReducer.records', []);
    this.sessionRecords = [];
  }
}
