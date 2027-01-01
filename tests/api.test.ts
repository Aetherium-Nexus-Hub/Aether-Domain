import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApiApp } from '../server.ts';

describe('API routes', () => {
  let server: Server;
  let baseUrl: string;
  const originalKey = process.env.SQUARESPACE_API_KEY;

  before(async () => {
    delete process.env.SQUARESPACE_API_KEY;
    const app = createApiApp();
    server = await new Promise<Server>((resolve) => {
      const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
    });
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    if (originalKey === undefined) {
      delete process.env.SQUARESPACE_API_KEY;
    } else {
      process.env.SQUARESPACE_API_KEY = originalKey;
    }
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it('returns health status', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      status: 'ok',
      domain: 'Aether-Domain Anchored',
    });
  });

  it('returns 500 when the Squarespace products key is missing', async () => {
    const response = await fetch(`${baseUrl}/api/squarespace/products`);
    const body = await response.json();
    assert.equal(response.status, 500);
    assert.equal(body.success, false);
    assert.match(body.message, /SQUARESPACE_API_KEY not found/);
  });

  it('returns 500 when the Squarespace sync key is missing', async () => {
    const response = await fetch(`${baseUrl}/api/squarespace/sync`, { method: 'POST' });
    const body = await response.json();
    assert.equal(response.status, 500);
    assert.equal(body.success, false);
    assert.match(body.message, /SQUARESPACE_API_KEY not found/);
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), {
      success: false,
      message: 'Not found',
    });
  });
});
