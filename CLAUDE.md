# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Chrome extension (Manifest V3) that summarizes YouTube videos using their transcript. The extension adds a browser action popup triggered on YouTube pages.

## Loading the Extension

Since there is no build step, load the extension directly:

1. Open `chrome://extensions/` in Chrome
2. Enable **Developer mode**
3. Click **Load unpacked** and select this directory

After any file change, click the reload icon on the extension card in `chrome://extensions/`.

## Architecture

- **`manifest.json`** — MV3 manifest; declares `activeTab` + `scripting` permissions and `https://www.youtube.com/*` host permission
- **`popup.html`** — Extension popup UI; loads `popup.js` as its script
- **`popup.js`** *(to be created)* — Handles the button click, injects `content.js` into the active YouTube tab, receives the transcript, passes it to `summarize.js`, and displays the result in `#output`
- **`content.js`** *(to be created)* — Injected into the YouTube page at runtime; fetches the transcript via YouTube's internal transcript API and returns it as plain text
- **`summarize.js`** *(to be created)* — Pure JS TF-IDF extractive summarization; no external dependencies; exports a single `summarize(transcript, numSentences)` function

The extension has no background service worker yet. All logic is expected to live in `popup.js` and optionally a separate content script injected at runtime via `chrome.scripting.executeScript`.

## Rules

- Never modify more than one file at a time unless explicitly asked
- Always explain what you're doing before doing it
- No external libraries — pure JS only
- Ask before creating new files
- Do not touch manifest.json, popup.html, or popup.js unless explicitly asked

## Architecture Notes

- summarize.js will handle all TF-IDF logic — keep it isolated
- content.js will handle transcript fetching from YouTube — keep it isolated
- popup.js wires everything together — implement this last

## Future Plans
- Claude API summarization will be added as a Pro/paid tier upgrade
- Free tier uses summarize.js (TF-IDF, runs locally, no cost)
- Pro tier will replace summarize.js call with a Claude API call in popup.js
- Do NOT add any API calls, fetch requests to external services, or API key handling unless explicitly asked
