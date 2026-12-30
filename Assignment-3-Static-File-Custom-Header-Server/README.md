# Assignment 3: Static File & Custom Header Server in Node.js

A Node.js HTTP server built using the built-in `http.createServer()` module that serves plain text, HTML, and JSON responses with proper status codes and custom headers.

## Routes
| Method | Route | Response |
| :--- | :--- | :--- |
| `GET` | `/` | `200 OK` — Plain text greeting |
| `GET` | `/about` | `200 OK` — HTML page with custom headers |
| `GET` | `/info` | `200 OK` — Server & request metadata in JSON |
| `ANY` | `/*` | `404 Not Found` — JSON error message |

## Run Locally
```bash
npm start
```
Server listens on `http://localhost:3000`.
