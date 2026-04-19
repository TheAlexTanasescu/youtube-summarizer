(async () => {
  console.log("preload.js running");
  try {
    const tracks =
      window.ytInitialPlayerResponse?.captions?.playerCaptionsTracklistRenderer
        ?.captionTracks;
    if (!tracks?.length) throw new Error("No caption tracks found");
    console.log("preload tracks:", tracks?.length);

    const url = tracks[0].baseUrl + "&fmt=json3";
    const resp = await fetch(url, { credentials: "include" });
    console.log("preload fetch:", resp.ok, resp.status);
    if (!resp.ok) throw new Error("Fetch failed: " + resp.status);

    const json = JSON.parse(await resp.text());
    window.__ytTranscript =
      json.events
        ?.filter((e) => e.segs)
        ?.flatMap((e) => e.segs.map((s) => s.utf8))
        ?.filter((s) => s && s.trim() !== "\n")
        ?.join(" ") ?? "";
    console.log("preload transcript length:", window.__ytTranscript?.length);
  } catch (err) {
    console.log("preload error:", err.message);
    window.__ytTranscript = null;
  }
})();
