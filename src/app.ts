import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

export interface Item {
  id: number;
  name: string;
}

export interface Store {
  list(): Item[];
  add(name: string): Item | null;
}

export function createStore(): Store {
  const items: Item[] = [];
  let nextId = 1;
  return {
    list(): Item[] {
      return items.map((item) => ({ ...item }));
    },
    add(name: string): Item | null {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const item: Item = { id: nextId, name: trimmed };
      nextId += 1;
      items.push(item);
      return { ...item };
    },
  };
}

export function createApp(store: Store): Server {
  return createServer((request: IncomingMessage, response: ServerResponse) => {
    respond(request, response, store);
  });
}

function respond(request: IncomingMessage, response: ServerResponse, store: Store): void {
  const url = request.url ?? "/";
  if (request.method === "GET" && url === "/healthz") {
    writeJson(response, 200, { status: "ok" });
    return;
  }
  if (request.method === "GET" && url === "/api/items") {
    writeJson(response, 200, { items: store.list() });
    return;
  }
  if (request.method === "POST" && url === "/api/items") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk: string) => {
      body += chunk;
    });
    request.on("end", () => {
      let name = "";
      try {
        const parsed: unknown = JSON.parse(body);
        if (parsed !== null && typeof parsed === "object") {
          const candidate = (parsed as { name?: unknown }).name;
          if (typeof candidate === "string") name = candidate;
        }
      } catch {
        name = "";
      }
      const item = store.add(name);
      if (item === null) {
        writeJson(response, 400, { error: "name is required" });
        return;
      }
      writeJson(response, 201, item);
    });
    return;
  }
  writeJson(response, 404, { error: "not found" });
}

function writeJson(response: ServerResponse, status: number, payload: unknown): void {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}
