import { summarize } from "./summarize.js";

const btn = document.getElementById("summarizeBtn");
const output = document.getElementById("output");

btn.addEventListener("click", async () => {
  btn.disabled = true;

  try {
    // Verify the active tab is a YouTube watch page
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (
      !tab?.url ||
      !new URL(tab.url).pathname.startsWith("/watch") ||
      !tab.url.includes("youtube.com")
    ) {
      output.textContent = "Open a YouTube video and try again.";
      return;
    }

    output.textContent = "Fetching transcript...";

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: "MAIN",
      func: () => window.__ytTranscript,
    });
    const transcript = results?.[0]?.result;

    //output.textContent = "Summarizing...";
    const summary = summarize(transcript);

    output.textContent = summary;
  } catch (err) {
    output.textContent = `Error: ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});
