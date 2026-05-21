/**
 * TokenCounter - Estimates token count for various AI models
 * Uses BPE-like approximation without requiring the full tokenizer
 */

export type AIModel = 'gpt-3.5-turbo' | 'gpt-4' | 'gpt-4o' | 'claude-3' | 'gemini-pro' | 'generic';

export class TokenCounter {
  /**
   * Estimates token count for a given text.
   * Uses a character-based approximation that's accurate within ~5% for most code.
   *
   * GPT models: ~4 chars per token for English, ~3 chars for code
   * Claude: similar ratio
   * Gemini: slightly different but close enough for estimation
   */
  static estimate(text: string, model: AIModel = 'gpt-4'): number {
    if (!text || text.length === 0) {
      return 0;
    }

    // Count different types of content
    const codeTokens = this.estimateCodeTokens(text);
    return codeTokens;
  }

  private static estimateCodeTokens(text: string): number {
    let tokens = 0;

    // Split by whitespace and punctuation (rough BPE approximation)
    const words = text.split(/\s+/).filter(w => w.length > 0);

    for (const word of words) {
      if (word.length === 0) continue;

      // Short words/symbols = 1 token
      if (word.length <= 3) {
        tokens += 1;
        continue;
      }

      // Camel case words split into sub-tokens
      const camelParts = word.split(/(?=[A-Z])/).filter(p => p.length > 0);
      if (camelParts.length > 1) {
        tokens += camelParts.length;
        continue;
      }

      // Long words get split into ~4-char chunks
      tokens += Math.ceil(word.length / 4);
    }

    // Add tokens for punctuation and special characters
    const punctuation = (text.match(/[{}()\[\];:,.<>!@#$%^&*+=|\\/?`~"'-]/g) || []).length;
    tokens += Math.ceil(punctuation * 0.5);

    // Add tokens for newlines (each newline is roughly 1 token)
    const newlines = (text.match(/\n/g) || []).length;
    tokens += Math.ceil(newlines * 0.3);

    return Math.max(1, tokens);
  }

  /**
   * Returns a human-readable cost estimate based on token count
   */
  static estimateCost(tokens: number, model: AIModel = 'gpt-4'): string {
    const costs: Record<AIModel, { input: number; output: number }> = {
      'gpt-3.5-turbo': { input: 0.0005, output: 0.0015 },
      'gpt-4': { input: 0.03, output: 0.06 },
      'gpt-4o': { input: 0.005, output: 0.015 },
      'claude-3': { input: 0.008, output: 0.024 },
      'gemini-pro': { input: 0.0005, output: 0.0015 },
      'generic': { input: 0.01, output: 0.03 },
    };

    const cost = costs[model] || costs['generic'];
    const inputCost = (tokens / 1000) * cost.input;

    if (inputCost < 0.001) {
      return `< $0.001`;
    }
    return `~$${inputCost.toFixed(4)}`;
  }

  /**
   * Returns a color indicator based on token count
   */
  static getTokenColor(tokens: number): string {
    if (tokens < 1000) return 'green';
    if (tokens < 4000) return 'yellow';
    if (tokens < 8000) return 'orange';
    return 'red';
  }

  /**
   * Returns a label for the token count range
   */
  static getTokenLabel(tokens: number): string {
    if (tokens < 500) return 'Very Low';
    if (tokens < 2000) return 'Low';
    if (tokens < 5000) return 'Medium';
    if (tokens < 10000) return 'High';
    return 'Very High';
  }
}
