# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Saved jobs

Jobs can be saved from the list and removed from the Saved jobs section. The API
uses `POST /api/saved` with `{ "jobId": "..." }`, `GET /api/saved`, and
`DELETE /api/saved/:jobId`. Saved job IDs are stored in `saved-jobs.json`, so
they remain after a server or page restart.

Run with Node 20 or newer using `npm start`, then open
`http://localhost:3000`. Run the tests with `npm test`.

I store job IDs instead of copying full job records. This keeps saved data small
and means the list always shows the current job details from `jobs.json`. Next,
I would add a small status message for save/remove errors instead of a browser
alert.

Codex helped draft the API, page changes, and tests. I reviewed the implementation
and adjusted the tests to use temporary files, so they leave app data untouched.
