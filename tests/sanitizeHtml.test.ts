import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { JSDOM } from 'jsdom';

describe('sanitizeProductHtml', () => {
  let sanitizeProductHtml: typeof import('../src/lib/sanitizeHtml.ts').sanitizeProductHtml;

  before(async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    Object.defineProperty(globalThis, 'window', { value: dom.window, configurable: true });
    Object.defineProperty(globalThis, 'document', { value: dom.window.document, configurable: true });
    ({ sanitizeProductHtml } = await import('../src/lib/sanitizeHtml.ts'));
  });

  it('keeps normal product formatting', () => {
    const clean = sanitizeProductHtml('<p>Hand-forged <strong>artifact</strong></p><ul><li>One</li></ul>');
    assert.match(clean, /<p>/);
    assert.match(clean, /<strong>artifact<\/strong>/);
    assert.match(clean, /<li>One<\/li>/);
  });

  it('strips script tags and event handlers', () => {
    const clean = sanitizeProductHtml('<p onclick="alert(1)">Safe</p><script>alert(2)</script><img src=x onerror="alert(3)">');
    assert.equal(clean.includes('<script>'), false);
    assert.equal(clean.includes('onclick'), false);
    assert.equal(clean.includes('onerror'), false);
    assert.match(clean, /Safe/);
  });

  it('uses the fallback copy when the description is empty', () => {
    assert.equal(
      sanitizeProductHtml(''),
      'No data stream available for this artifact.',
    );
  });
});
