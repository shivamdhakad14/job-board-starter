// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";
import { readSaved, addSaved, removeSaved } from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) throw Object.assign(new Error("Request body too large"), { status: 413 });
  }
  try { return JSON.parse(raw); }
  catch { throw Object.assign(new Error("Request body must be valid JSON"), { status: 400 }); }
}

export function createApp({ savedPath = new URL("./saved-jobs.json", import.meta.url) } = {}) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }
      if (url.pathname === "/api/saved" && req.method === "GET") {
        const [ids, jobs] = await Promise.all([readSaved(savedPath), loadJobs()]);
        return sendJson(res, 200, ids.map((id) => findJob(jobs, id)).filter(Boolean));
      }
      if (url.pathname === "/api/saved" && req.method === "POST") {
        const body = await readJson(req);
        if (typeof body?.jobId !== "string" || !body.jobId.trim()) return sendJson(res, 400, { error: "jobId is required" });
        const jobs = await loadJobs();
        if (!findJob(jobs, body.jobId)) return sendJson(res, 404, { error: `Unknown job id: ${body.jobId}` });
        const ids = await addSaved(savedPath, body.jobId);
        return sendJson(res, 200, ids.map((id) => findJob(jobs, id)).filter(Boolean));
      }
      const deleteMatch = url.pathname.match(/^\/api\/saved\/([^/]+)$/);
      if (req.method === "DELETE" && deleteMatch) {
        const jobId = decodeURIComponent(deleteMatch[1]);
        const updated = await removeSaved(savedPath, jobId);
        return sendJson(res, 200, updated.map((id) => id));
      }
      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/app.js")) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const body = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
        return res.end(body);
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      console.error(err);
      sendJson(res, err.status ?? 500, { error: err.status ? err.message : "Something went wrong" });
    }
  });
}

// Started directly (npm start), not imported by a test.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => console.log(`Job board on http://localhost:${PORT}`));
}
