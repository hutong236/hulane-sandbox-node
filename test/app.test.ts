import test from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp, createStore } from "../src/app.js";

async function withServer(run: (baseUrl: string) => Promise<void>): Promise<void> {
  const app = createApp(createStore());
  await new Promise<void>((resolve) => {
    app.listen(0, "127.0.0.1", resolve);
  });
  const { port } = app.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      app.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
}

test("GET /healthz reports ok", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/healthz`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  });
});

test("POST /api/items then GET /api/items round trip", async () => {
  await withServer(async (baseUrl) => {
    const created = await fetch(`${baseUrl}/api/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "第一件" }),
    });
    assert.equal(created.status, 201);
    assert.deepEqual(await created.json(), { id: 1, name: "第一件" });

    const listed = await fetch(`${baseUrl}/api/items`);
    assert.equal(listed.status, 200);
    assert.deepEqual(await listed.json(), { items: [{ id: 1, name: "第一件" }] });
  });
});

test("POST /api/items rejects a blank name", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "   " }),
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "name is required" });
  });
});

test("unknown routes return 404", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/nope`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: "not found" });
  });
});
