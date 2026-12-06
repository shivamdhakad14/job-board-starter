const list = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");

async function request(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

function jobText(job) {
  return `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
}

async function showSaved() {
  const jobs = await request("/api/saved");
  savedList.replaceChildren();
  if (!jobs.length) {
    const empty = document.createElement("li");
    empty.textContent = "No saved jobs yet.";
    savedList.append(empty);
  }
  for (const job of jobs) {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = jobText(job);
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", async () => {
      try {
        await request(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
        await showSaved();
        await showJobs(search.value);
      } catch (err) { alert(err.message); }
    });
    li.append(text, button);
    savedList.append(li);
  }
}

async function showJobs(query = "") {
  const jobs = await request(`/api/jobs?q=${encodeURIComponent(query)}`);
  const saved = await request("/api/saved");
  const savedIds = new Set(saved.map((job) => job.id));
  list.replaceChildren();
  for (const job of jobs) {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = jobText(job);
    const button = document.createElement("button");
    button.textContent = savedIds.has(job.id) ? "Saved" : "Save";
    button.disabled = savedIds.has(job.id);
    button.addEventListener("click", async () => {
      try {
        await request("/api/saved", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jobId: job.id }),
        });
        await showSaved();
        await showJobs(search.value);
      } catch (err) { alert(err.message); }
    });
    li.append(text, button);
    list.append(li);
  }
}

search.addEventListener("input", () => showJobs(search.value).catch((err) => alert(err.message)));
showSaved().catch((err) => alert(err.message));
showJobs().catch((err) => alert(err.message));
