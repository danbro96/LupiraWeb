import { createServer } from "node:http";

const port = Number(process.env.STUB_API_PORT ?? 5199);

const routes = {
  "/api/resume/me": {
    id: "00000000-0000-0000-0000-000000000001",
    fullName: "Stub Person",
    email: "stub@example.com",
    tagline: "Stub tagline",
    bio: "Stub bio.",
  },
};

createServer((req, res) => {
  const body = routes[new URL(req.url, "http://stub").pathname];
  res.writeHead(body ? 200 : 404, { "content-type": "application/json" });
  res.end(JSON.stringify(body ?? { title: "Not Found" }));
}).listen(port, () => console.log(`stub api on ${port}`));
