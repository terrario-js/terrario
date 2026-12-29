import assert from 'assert';
import * as T from '../src/index.js';

describe('token() with RegExp flags (issue #24)', () => {
  test('m flag does not let a string token match on a later line', () => {
    const result = T.seq([T.token(/b/m), T.token('\nb')]).parse('a\nb');
    assert.ok(!result.success);
    assert.strictEqual(result.index, 0);
  });

  test('g flag does not carry lastIndex across many() repetitions', () => {
    const result = T.token(/a/g).many().parse('aaaa');
    assert.ok(result.success);
    assert.deepStrictEqual(result.value, ['a', 'a', 'a', 'a']);
    assert.strictEqual(result.index, 4);
  });

  test('y flag does not carry lastIndex across many() repetitions', () => {
    const result = T.token(/a/y).many().parse('aaa');
    assert.ok(result.success);
    assert.deepStrictEqual(result.value, ['a', 'a', 'a']);
    assert.strictEqual(result.index, 3);
  });

  test('g flag does not carry lastIndex across separate parse() calls', () => {
    const num = T.token(/\d+/g);
    for (const input of ['12', '34', '56']) {
      const result = num.parse(input);
      assert.ok(result.success);
      assert.strictEqual(result.value, input);
      assert.strictEqual(result.index, 2);
    }
  });

  test('m flag does not let a token-stream token match a later line', () => {
    const result = T.tokenParsers.token(/b/m).parse(['a\nb\nc']);
    assert.ok(!result.success);
    assert.strictEqual(result.index, 0);
  });

  test('m flag does not let a token-stream token match a prefix line', () => {
    const result = T.tokenParsers.token(/b/m).parse(['b\nc']);
    assert.ok(!result.success);
  });

  test('g flag does not carry lastIndex across token-stream repetitions', () => {
    const result = T.tokenParsers.token(/a/g).many().parse(['a', 'a', 'a']);
    assert.ok(result.success);
    assert.deepStrictEqual(result.value, ['a', 'a', 'a']);
    assert.strictEqual(result.index, 3);
  });

  test('token-stream regex token still has to match the whole token', () => {
    assert.ok(!T.tokenParsers.token(/a/).parse(['ab']).success);
    assert.ok(!T.tokenParsers.token(/b/).parse(['ab']).success);
    assert.ok(T.tokenParsers.token(/ab/).parse(['ab']).success);
  });

  test('the pattern itself is not modified', () => {
    const pattern = /a/g;
    T.token(pattern).many().parse('aaa');
    assert.strictEqual(pattern.lastIndex, 0);
    assert.strictEqual(pattern.flags, 'g');
  });
});
