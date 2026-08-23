import { createApp } from "./app";

// A single bad request (e.g. BooksApi unreachable) can otherwise surface as an unhandled
// promise rejection deep inside the runtime's async request handling, which crashes the
// whole process by default — taking down every other in-flight request with it.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection in chat-proxy request handling:", reason);
});

const port = Number(process.env.PORT ?? 3001);

createApp().listen(port, () => {
  console.log(`chat-proxy listening on http://localhost:${port}`);
});
