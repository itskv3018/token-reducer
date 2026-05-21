/**
 * Standalone tests — run with: npx mocha out/test/standalone.test.js
 * These test the core compression logic without needing VS Code
 */

import * as assert from 'assert';
import { TokenCompressor } from '../compressor';
import { TokenCounter } from '../tokenCounter';

describe('TokenCompressor', () => {

  describe('Light Compression', () => {
    it('removes excessive blank lines', () => {
      const input = 'line1\n\n\n\nline2\n\n\n\nline3';
      const compressor = new TokenCompressor('light', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('\n\n\n'), 'Should not have 3+ consecutive newlines');
    });

    it('trims trailing whitespace', () => {
      const input = 'const x = 1;   \nconst y = 2;  ';
      const compressor = new TokenCompressor('light', 'javascript');
      const result = compressor.compress(input);
      const lines = result.compressed.split('\n');
      lines.forEach(line => {
        assert.strictEqual(line, line.trimEnd(), `Line should not have trailing whitespace: "${line}"`);
      });
    });

    it('reduces original length', () => {
      const input = 'function hello() {\n\n\n\n  return "world";\n\n\n\n}';
      const compressor = new TokenCompressor('light', 'javascript');
      const result = compressor.compress(input);
      assert.ok(result.compressedLength <= result.originalLength);
    });
  });

  describe('Medium Compression', () => {
    it('removes single-line JS comments', () => {
      const input = `const x = 1; // this is a comment\nconst y = 2; // another comment`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('// this is a comment'));
      assert.ok(result.compressed.includes('const x = 1'));
    });

    it('removes block comments', () => {
      const input = `/* This is a block comment */\nconst x = 1;`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('This is a block comment'));
      assert.ok(result.compressed.includes('const x = 1'));
    });

    it('preserves JSDoc comments', () => {
      const input = `/** @param {string} name */\nfunction greet(name) { return name; }`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      assert.ok(result.compressed.includes('@param'));
    });

    it('removes Python inline comments', () => {
      const input = `x = 1  # this is a comment\ny = 2  # another`;
      const compressor = new TokenCompressor('medium', 'python');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('# this is a comment'));
      assert.ok(result.compressed.includes('x = 1'));
    });

    it('deduplicates imports', () => {
      const input = `import React from 'react';\nimport React from 'react';\nconst x = 1;`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      const importCount = (result.compressed.match(/import React/g) || []).length;
      assert.strictEqual(importCount, 1);
    });

    it('achieves meaningful compression on commented code', () => {
      const input = `
// This function calculates the sum
// of two numbers and returns the result
function calculateSum(firstNumber, secondNumber) {
  // Add the numbers together
  const result = firstNumber + secondNumber; // store result

  // Return the final result
  return result;
}
      `.trim();

      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      const reduction = (result.originalLength - result.compressedLength) / result.originalLength;
      assert.ok(reduction > 0.1, `Expected >10% reduction, got ${Math.round(reduction * 100)}%`);
    });
  });

  describe('Aggressive Compression', () => {
    it('removes console statements', () => {
      const input = `function foo() {\n  console.log('debug');\n  return 42;\n}`;
      const compressor = new TokenCompressor('aggressive', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('console.log'));
      assert.ok(result.compressed.includes('return 42'));
    });

    it('shortens common variable names', () => {
      const input = `function handle(response, error) { return response; }`;
      const compressor = new TokenCompressor('aggressive', 'javascript');
      const result = compressor.compress(input);
      assert.ok(result.compressed.includes('res') || result.compressed.includes('err'));
    });

    it('compresses more than medium', () => {
      const input = `
function calculateTotalPrice(response, error, index) {
  console.log('calculating...');
  if (error) { console.error('Error'); return null; }
  const temporary = response.price * index;
  return temporary;
}
      `.trim();

      const medium = new TokenCompressor('medium', 'javascript').compress(input);
      const aggressive = new TokenCompressor('aggressive', 'javascript').compress(input);
      assert.ok(aggressive.compressedLength <= medium.compressedLength);
    });
  });

  describe('Language Support', () => {
    it('handles HTML comments', () => {
      const input = `<div><!-- This is a comment --><p>Hello</p></div>`;
      const compressor = new TokenCompressor('medium', 'html');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('This is a comment'));
      assert.ok(result.compressed.includes('<p>Hello</p>'));
    });

    it('handles CSS comments', () => {
      const input = `/* Reset styles */\nbody { margin: 0; /* no margin */ }`;
      const compressor = new TokenCompressor('medium', 'css');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('Reset styles'));
      assert.ok(result.compressed.includes('body'));
    });
  });
});

describe('TokenCounter', () => {
  it('returns positive token count', () => {
    const count = TokenCounter.estimate('function hello() { return "world"; }');
    assert.ok(count > 0);
  });

  it('longer text has more tokens', () => {
    const short = TokenCounter.estimate('hello');
    const long = TokenCounter.estimate('hello world this is a longer piece of text with many more words and sentences');
    assert.ok(long > short);
  });

  it('empty string returns 0 or 1', () => {
    assert.ok(TokenCounter.estimate('') <= 1);
  });

  it('estimates cost with dollar sign', () => {
    const cost = TokenCounter.estimateCost(1000, 'gpt-4');
    assert.ok(cost.includes('$'));
  });

  it('returns correct token labels', () => {
    assert.strictEqual(TokenCounter.getTokenLabel(100), 'Very Low');
    assert.strictEqual(TokenCounter.getTokenLabel(1000), 'Low');
    assert.strictEqual(TokenCounter.getTokenLabel(3000), 'Medium');
    assert.strictEqual(TokenCounter.getTokenLabel(7000), 'High');
    assert.strictEqual(TokenCounter.getTokenLabel(15000), 'Very High');
  });
});
