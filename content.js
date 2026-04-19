// Injected via chrome.scripting.executeScript — no imports, no exports.
// Results are sent back to popup.js via chrome.runtime.sendMessage.
(async () => {
  try {
    // 1. Video ID from current URL
    const videoId = new URL(window.location.href).searchParams.get("v");
    if (!videoId) throw new Error("Not a YouTube video page");

    // 2. Read ytInitialPlayerResponse directly from the page global
    const tracks =
      window.ytInitialPlayerResponse?.captions?.playerCaptionsTracklistRenderer
        ?.captionTracks;
    if (!tracks?.length) throw new Error("No captions available for this video");

    // 3. Fetch the first caption track — returns XML
    const resp = await fetch(tracks[0].baseUrl);
    if (!resp.ok) throw new Error(`Failed to fetch transcript: ${resp.status}`);
    const xml = await resp.text();

    // 4. Parse XML and join all <text> element content
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    const transcript = [...doc.querySelectorAll("text")]
      .map((el) => el.textContent)
      .filter(Boolean)
      .join(" ");

    if (!transcript) throw new Error("Transcript is empty or unavailable");
    chrome.runtime.sendMessage({ type: "TRANSCRIPT", transcript });
  } catch (err) {
    chrome.runtime.sendMessage({ type: "ERROR", message: err.message });
  }
})();
