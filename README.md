# Research Grant Assistant Demo

Static demo for a seminar project: an AI assistant for early-career researchers applying for research grants.

## What This Demo Shows

- Researcher profile input
- Mock semantic grant recommendation
- Mock eligibility check from structured grant data
- RAG-style Q&A with citations and no-answer behavior
- Proposal review checklist
- Demo evaluation view for RAG-only vs Hybrid
- Admin-like grant data table

## Run Locally

Open `index.html` directly in a browser, or serve the folder with any static server.

```bash
python -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## Notes

This is a front-end prototype with mock data. It does not connect to a real LLM, vector database, or university grant database yet.
