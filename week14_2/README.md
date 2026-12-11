# Week 14_2 — Node.js Fundamentals

**Aayush Pandey · 202537201 · Computer Science · Gachon University**

## Included tasks
1. Simple Node.js HTTP server using the built-in `http` module, with `GET /`, `GET /time`, and `GET /data` routes, JSON responses, 404 handling, and 405 handling for unsupported methods.
2. Student grade calculator with input validation, three-score averages, A–F grade boundaries, class average, grade counts, and JSON output.
3. Practice exercises 1–4: synchronous/asynchronous file reading, CommonJS modules, directory listing with file sizes, and `.gitignore` verification.
4. Personal coursework page with a browser-based grade calculator and a route preview for static hosting.

## Run locally
From this directory, run `npm install` and `npm start`. The server defaults to port 3000. Copy `node-lab/.env.example` to `node-lab/.env` to set a different `PORT`.

Run `npm run grades`, `npm run exercise:read-file`, `npm run exercise:modules`, `npm run exercise:list-files`, and `npm run exercise:gitignore` to run the calculator and exercises.

GitHub Pages serves static files only, so the route preview is available on the hosted page; the real Node.js server must be run locally or on a Node.js host.
