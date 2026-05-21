/**
 * TokenCompressor - Core compression engine
 * Reduces token usage while preserving code semantics and functionality
 */

export type CompressionLevel = 'light' | 'medium' | 'aggressive';

export interface CompressionResult {
  compressed: string;
  originalLength: number;
  compressedLength: number;
  removedComments: number;
  removedBlankLines: number;
  techniques: string[];
}

export class TokenCompressor {
  private level: CompressionLevel;
  private language: string;

  constructor(level: CompressionLevel = 'medium', language: string = 'plaintext') {
    this.level = level;
    this.language = language;
  }

  compress(text: string): CompressionResult {
    const original = text;
    let result = text;
    const techniques: string[] = [];
    let removedComments = 0;
    let removedBlankLines = 0;

    // Step 1: Always normalize line endings
    result = result.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    // Step 2: Light compression (always applied)
    const beforeBlank = result.split('\n').length;
    result = this.removeExcessiveBlankLines(result);
    removedBlankLines = beforeBlank - result.split('\n').length;
    if (removedBlankLines > 0) {
      techniques.push(`Removed ${removedBlankLines} blank lines`);
    }

    result = this.trimTrailingWhitespace(result);
    techniques.push('Trimmed trailing whitespace');

    // Step 3: Medium compression
    if (this.level === 'medium' || this.level === 'aggressive') {
      const beforeComments = result.length;
      result = this.removeComments(result);
      const commentCharsRemoved = beforeComments - result.length;
      if (commentCharsRemoved > 0) {
        removedComments = commentCharsRemoved;
        techniques.push('Removed inline/block comments');
      }

      result = this.normalizeWhitespace(result);
      techniques.push('Normalized whitespace');

      result = this.removeImportDuplicates(result);
      techniques.push('Deduplicated imports');

      result = this.compressStringLiterals(result);
      techniques.push('Compressed string literals');
    }

    // Step 4: Aggressive compression
    if (this.level === 'aggressive') {
      result = this.shortenVariableNames(result);
      techniques.push('Shortened variable names');

      result = this.removeTypeAnnotations(result);
      techniques.push('Removed type annotations');

      result = this.collapseSimpleFunctions(result);
      techniques.push('Collapsed simple functions');

      result = this.removeConsoleStatements(result);
      techniques.push('Removed console statements');
    }

    // Final cleanup
    result = result.trim();

    return {
      compressed: result,
      originalLength: original.length,
      compressedLength: result.length,
      removedComments,
      removedBlankLines,
      techniques,
    };
  }

  private removeExcessiveBlankLines(text: string): string {
    // Replace 3+ consecutive blank lines with 1 blank line
    return text.replace(/\n{3,}/g, '\n\n');
  }

  private trimTrailingWhitespace(text: string): string {
    return text
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n');
  }

  private removeComments(text: string): string {
    const lang = this.language.toLowerCase();

    // Preserve doc comments if configured (JSDoc, Python docstrings)
    const preserveDoc = true; // Could be config-driven

    if (['javascript', 'typescript', 'javascriptreact', 'typescriptreact', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'swift', 'kotlin'].includes(lang)) {
      return this.removeCStyleComments(text, preserveDoc);
    }

    if (['python'].includes(lang)) {
      return this.removePythonComments(text, preserveDoc);
    }

    if (['html', 'xml'].includes(lang)) {
      return this.removeHtmlComments(text);
    }

    if (['css', 'scss', 'less'].includes(lang)) {
      return this.removeCssComments(text);
    }

    // Default: try C-style
    return this.removeCStyleComments(text, preserveDoc);
  }

  private removeCStyleComments(text: string, preserveDoc: boolean): string {
    let result = '';
    let i = 0;
    let inString = false;
    let stringChar = '';
    let inTemplateLiteral = false;

    while (i < text.length) {
      const char = text[i];
      const next = text[i + 1];

      // Handle template literals
      if (char === '`' && !inString) {
        inTemplateLiteral = !inTemplateLiteral;
        result += char;
        i++;
        continue;
      }

      if (inTemplateLiteral) {
        result += char;
        i++;
        continue;
      }

      // Handle strings
      if ((char === '"' || char === "'") && !inString) {
        inString = true;
        stringChar = char;
        result += char;
        i++;
        continue;
      }

      if (inString) {
        if (char === '\\') {
          result += char + (text[i + 1] || '');
          i += 2;
          continue;
        }
        if (char === stringChar) {
          inString = false;
        }
        result += char;
        i++;
        continue;
      }

      // Block comment
      if (char === '/' && next === '*') {
        const isDoc = text[i + 2] === '*';
        const commentStart = i;
        i += 2;
        let comment = '/*';

        while (i < text.length) {
          if (text[i] === '*' && text[i + 1] === '/') {
            comment += '*/';
            i += 2;
            break;
          }
          comment += text[i];
          i++;
        }

        if (preserveDoc && isDoc) {
          result += comment;
        }
        // else skip the comment
        continue;
      }

      // Line comment
      if (char === '/' && next === '/') {
        while (i < text.length && text[i] !== '\n') {
          i++;
        }
        continue;
      }

      result += char;
      i++;
    }

    return result;
  }

  private removePythonComments(text: string, preserveDoc: boolean): string {
    const lines = text.split('\n');
    const result: string[] = [];
    let inDocstring = false;
    let docstringChar = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Handle triple-quoted docstrings
      if (!inDocstring) {
        if (trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
          docstringChar = trimmed.startsWith('"""') ? '"""' : "'''";
          if (preserveDoc) {
            result.push(line);
          }
          // Check if it closes on same line
          const rest = trimmed.slice(3);
          if (rest.includes(docstringChar)) {
            continue; // Single-line docstring
          }
          inDocstring = true;
          continue;
        }
      } else {
        if (line.includes(docstringChar)) {
          inDocstring = false;
          if (preserveDoc) {
            result.push(line);
          }
          continue;
        }
        if (preserveDoc) {
          result.push(line);
        }
        continue;
      }

      // Remove inline # comments (but not inside strings)
      const commentIdx = this.findPythonCommentIndex(line);
      if (commentIdx >= 0) {
        const withoutComment = line.slice(0, commentIdx).trimEnd();
        if (withoutComment) {
          result.push(withoutComment);
        }
      } else {
        result.push(line);
      }
    }

    return result.join('\n');
  }

  private findPythonCommentIndex(line: string): number {
    let inStr = false;
    let strChar = '';
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (!inStr && (c === '"' || c === "'")) {
        inStr = true;
        strChar = c;
      } else if (inStr && c === strChar && line[i - 1] !== '\\') {
        inStr = false;
      } else if (!inStr && c === '#') {
        return i;
      }
    }
    return -1;
  }

  private removeHtmlComments(text: string): string {
    return text.replace(/<!--[\s\S]*?-->/g, '');
  }

  private removeCssComments(text: string): string {
    return text.replace(/\/\*[\s\S]*?\*\//g, '');
  }

  private normalizeWhitespace(text: string): string {
    return text
      .split('\n')
      .map(line => {
        // Preserve indentation but normalize internal spaces
        const indent = line.match(/^(\s*)/)?.[1] || '';
        const content = line.trim().replace(/\s{2,}/g, ' ');
        return indent + content;
      })
      .join('\n');
  }

  private removeImportDuplicates(text: string): string {
    const lines = text.split('\n');
    const seen = new Set<string>();
    const result: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      const isImport =
        trimmed.startsWith('import ') ||
        trimmed.startsWith('from ') ||
        trimmed.startsWith('require(') ||
        trimmed.startsWith('const ') && trimmed.includes('require(');

      if (isImport) {
        if (!seen.has(trimmed)) {
          seen.add(trimmed);
          result.push(line);
        }
      } else {
        result.push(line);
      }
    }

    return result.join('\n');
  }

  private compressStringLiterals(text: string): string {
    // Shorten very long string literals that are likely test data or placeholders
    return text.replace(/"([^"]{80,})"/g, (match, content) => {
      if (content.includes('\\n') || content.includes('http')) {
        return match; // Keep URLs and multiline strings
      }
      return `"${content.slice(0, 40)}..."`;
    });
  }

  private shortenVariableNames(text: string): string {
    // Only shorten obvious temp variables in aggressive mode
    const replacements: [RegExp, string][] = [
      [/\bindex\b/g, 'idx'],
      [/\btemporary\b/g, 'tmp'],
      [/\bparameter\b/g, 'param'],
      [/\bresponse\b/g, 'res'],
      [/\brequest\b/g, 'req'],
      [/\berror\b/g, 'err'],
      [/\bcallback\b/g, 'cb'],
      [/\biterator\b/g, 'iter'],
      [/\baccumulator\b/g, 'acc'],
    ];

    let result = text;
    for (const [pattern, replacement] of replacements) {
      result = result.replace(pattern, replacement);
    }
    return result;
  }

  private removeTypeAnnotations(text: string): string {
    const lang = this.language.toLowerCase();
    if (!['typescript', 'typescriptreact'].includes(lang)) {
      return text;
    }

    // Remove simple type annotations like `: string`, `: number`, `: boolean`
    return text
      .replace(/:\s*(string|number|boolean|void|any|never|undefined|null)\b/g, '')
      .replace(/<(string|number|boolean|any)>/g, '');
  }

  private collapseSimpleFunctions(text: string): string {
    // Collapse single-return arrow functions to one line
    return text.replace(
      /\(\s*\)\s*=>\s*\{\s*\n\s*return\s+([^;]+);\s*\n\s*\}/g,
      '() => $1'
    );
  }

  private removeConsoleStatements(text: string): string {
    return text
      .split('\n')
      .filter(line => !line.trim().startsWith('console.'))
      .join('\n');
  }
}
