import { createApp, createStore } from "./app.js";

const port = Number(process.env.PORT ?? 4111);
const host = process.env.HOST ?? "127.0.0.1";
const app = createApp(createStore());
app.listen(port, host);
