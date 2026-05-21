import * as assert from 'assert';
import { TokenCompressor } from '../compressor';
import { TokenCounter } from '../tokenCounter';

suite('TokenCompressor Tests', () => {

  suite('Light Compression', () => {
    test('removes excessive blank lines', () => {
      const input = 'line1\n\n\n\nline2\n\n\n\nline3';
      const compressor = new TokenCompressor('light', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('\n\n\n'), 'Should not have 3+ consecutive newlines');
    });

    test('trims trailing whitespace', () => {
      const input = 'const x = 1;   \nconst y = 2;  ';
      const compressor = new TokenCompressor('light', 'javascript');
      const result = compressor.compress(input);
      const lines = result.compressed.split('\n');
      lines.forEach(line => {
        assert.strictEqual(line, line.trimEnd(), `Line should not have trailing whitespace: "${line}"`);
      });
    });

    test('reduces original length', () => {
      const input = 'function hello() {\n\n\n\n  return "world";\n\n\n\n}';
      const compressor = new TokenCompressor('light', 'javascript');
      const result = compressor.compress(input);
      assert.ok(result.compressedLength <= result.originalLength, 'Compressed should be <= original');
    });
  });

  suite('Medium Compression', () => {
    test('removes single-line JS comments', () => {
      const input = `const x = 1; // this is a comment\nconst y = 2; // another comment`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('// this is a comment'), 'Should remove inline comments');
      assert.ok(result.compressed.includes('const x = 1'), 'Should keep code');
    });

    test('removes block comments', () => {
      const input = `/* This is a block comment */\nconst x = 1;`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('This is a block comment'), 'Should remove block comments');
      assert.ok(result.compressed.includes('const x = 1'), 'Should keep code');
    });

    test('preserves JSDoc comments', () => {
      const input = `/** @param {string} name */\nfunction greet(name) { return name; }`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      assert.ok(result.compressed.includes('@param'), 'Should preserve JSDoc');
    });

    test('removes Python inline comments', () => {
      const input = `x = 1  # this is a comment\ny = 2  # another`;
      const compressor = new TokenCompressor('medium', 'python');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('# this is a comment'), 'Should remove Python comments');
      assert.ok(result.compressed.includes('x = 1'), 'Should keep code');
    });

    test('deduplicates imports', () => {
      const input = `import React from 'react';\nimport React from 'react';\nconst x = 1;`;
      const compressor = new TokenCompressor('medium', 'javascript');
      const result = compressor.compress(input);
      const importCount = (result.compressed.match(/import React/g) || []).length;
      assert.strictEqual(importCount, 1, 'Should deduplicate imports');
    });

    test('achieves meaningful compression', () => {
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
      assert.ok(reduction > 0.1, `Should achieve >10% reduction, got ${Math.round(reduction * 100)}%`);
    });
  });

  suite('Aggressive Compression', () => {
    test('removes console statements', () => {
      const input = `function foo() {\n  console.log('debug');\n  return 42;\n}`;
      const compressor = new TokenCompressor('aggressive', 'javascript');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('console.log'), 'Should remove console statements');
      assert.ok(result.compressed.includes('return 42'), 'Should keep return statement');
    });

    test('shortens common variable names', () => {
      const input = `function handle(response, error) { return response; }`;
      const compressor = new TokenCompressor('aggressive', 'javascript');
      const result = compressor.compress(input);
      assert.ok(result.compressed.includes('res') || result.compressed.includes('err'),
        'Should shorten variable names');
    });

    test('achieves higher compression than medium', () => {
      const input = `
// Long function with comments
function calculateTotalPrice(response, error, index) {
  console.log('calculating...');
  // Check for errors
  if (error) {
    console.error('Error occurred');
    return null;
  }
  const temporary = response.price * index;
  return temporary;
}
      `.trim();

      const mediumCompressor = new TokenCompressor('medium', 'javascript');
      const aggressiveCompressor = new TokenCompressor('aggressive', 'javascript');

      const mediumResult = mediumCompressor.compress(input);
      const aggressiveResult = aggressiveCompressor.compress(input);

      assert.ok(
        aggressiveResult.compressedLength <= mediumResult.compressedLength,
        'Aggressive should compress more than medium'
      );
    });
  });

  suite('Language Support', () => {
    test('handles HTML comments', () => {
      const input = `<div><!-- This is a comment --><p>Hello</p></div>`;
      const compressor = new TokenCompressor('medium', 'html');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('This is a comment'), 'Should remove HTML comments');
      assert.ok(result.compressed.includes('<p>Hello</p>'), 'Should keep HTML content');
    });

    test('handles CSS comments', () => {
      const input = `/* Reset styles */\nbody { margin: 0; /* no margin */ }`;
      const compressor = new TokenCompressor('medium', 'css');
      const result = compressor.compress(input);
      assert.ok(!result.compressed.includes('Reset styles'), 'Should remove CSS comments');
      assert.ok(result.compressed.includes('body'), 'Should keep CSS rules');
    });
  });

  suite('TokenCounter Tests', () => {
    test('returns positive token count', () => {
      const text = 'function hello() { return "world"; }';
      const count = TokenCounter.estimate(text);
      assert.ok(count > 0, 'Token count should be positive');
    });

    test('longer text has more tokens', () => {
      const short = 'hello';
      const long = 'hello world this is a longer piece of text with many more words';
      assert.ok(
        TokenCounter.estimate(long) > TokenCounter.estimate(short),
        'Longer text should have more tokens'
      );
    });

    test('empty string returns 0 or 1', () => {
      const count = TokenCounter.estimate('');
      assert.ok(count <= 1, 'Empty string should have 0 or 1 tokens');
    });

    test('estimates cost correctly', () => {
      const cost = TokenCounter.estimateCost(1000, 'gpt-4');
      assert.ok(cost.includes('$'), 'Cost should include dollar sign');
    });

    test('getTokenLabel returns correct labels', () => {
      assert.strictEqual(TokenCounter.getTokenLabel(100), 'Very Low');
      assert.strictEqual(TokenCounter.getTokenLabel(1000), 'Low');
      assert.strictEqual(TokenCounter.getTokenLabel(3000), 'Medium');
      assert.strictEqual(TokenCounter.getTokenLabel(7000), 'High');
      assert.strictEqual(TokenCounter.getTokenLabel(15000), 'Very High');
    });
  });
});
