const { Router } = require("express");

const router = Router();

const TEXT = {
  ar: {
    title: "أثير",
    waiting: "في انتظار الصورة",
    unsupported: "متصفحك لا يدعم تشغيل هذا الفيديو",
    play: "تشغيل",
    pause: "إيقاف مؤقت",
    unmute: "تشغيل الصوت",
    mute: "كتم الصوت",
    fullscreen: "ملء الشاشة",
  },
  en: {
    title: "Atheer",
    waiting: "Waiting for the picture",
    unsupported: "Your browser can't play this video",
    play: "Play",
    pause: "Pause",
    unmute: "Turn sound on",
    mute: "Mute",
    fullscreen: "Full screen",
  },
};

// From Lucide, the same icons the web app uses
const icon = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  play: icon(
    '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  ),
  pause: icon(
    '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
  ),
  muted: icon(
    '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="m22 9-6 6M16 9l6 6"/>',
  ),
  sound: icon(
    '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6M19.364 18.364a9 9 0 0 0 0-12.728"/>',
  ),
  fullscreen: icon(
    '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  ),
};

/**
 * Just the video, for opening on its own or embedding elsewhere. The key is
 * written into the page, so only call this with a validated one.
 */
const renderPlayer = (key, language) => {
  const text = TEXT[language];

  return `<!DOCTYPE html>
<html lang="${language}" dir="${language === "ar" ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${text.title}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/noto-sans-arabic@5/wdth.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/sofia-sans@5/wght.css">
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1"></script>
  <style>
    :root { --ground: #1b1525; --ink: #f4effa; --course: #c79bf5; }
    html, body { height: 100%; margin: 0; }
    body, button {
      font: 600 1.0625rem/1.6 "Sofia Sans Variable", "Noto Sans Arabic Variable", sans-serif;
    }
    body { background: var(--ground); color: var(--ink); }
    video { display: block; width: 100%; height: 100%; object-fit: contain; }
    [hidden] { display: none !important; }
    #message {
      position: fixed;
      inset: 0;
      display: grid;
      place-content: center;
      padding: 1.5rem;
      text-align: center;
      background: var(--ground);
      color: var(--course);
      font-size: 1.5rem;
      font-weight: 700;
    }
    #controls {
      position: fixed;
      inset: auto 0 0;
      display: flex;
      gap: 0.25rem;
      padding: 0.375rem 0.75rem;
      background: rgb(27 21 37 / 0.85);
      transition: opacity 200ms;
    }
    @media (pointer: fine) {
      .watching:not(:hover, :focus-within) #controls { opacity: 0; }
    }
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      min-width: 2.75rem;
      min-height: 2.75rem;
      padding: 0 0.75rem;
      border: 0;
      border-radius: 8px;
      background: none;
      color: #fff;
      cursor: pointer;
    }
    button:hover { background: rgb(255 255 255 / 0.2); }
    button:focus-visible { outline: 3px solid #fff; outline-offset: -3px; }
    #fullscreen { margin-inline-start: auto; }
    svg { width: 1.25rem; height: 1.25rem; }
  </style>
</head>
<body>
  <video id="video" autoplay muted playsinline></video>
  <div id="controls" hidden>
    <button id="play" type="button"></button>
    <button id="sound" type="button"></button>
    <button id="fullscreen" type="button" aria-label="${text.fullscreen}">${ICONS.fullscreen}</button>
  </div>
  <div id="message" role="status">${text.waiting}</div>
  <script>
    const TEXT = ${JSON.stringify(text)};
    const ICONS = ${JSON.stringify(ICONS)};
    const STREAM_URL = "/hls/${key}/master.m3u8";
    const RETRY_DELAY_MS = 2000;

    const [video, message, controls, playButton, soundButton, fullscreenButton] =
      ["video", "message", "controls", "play", "sound", "fullscreen"].map(
        (id) => document.getElementById(id),
      );

    const update = () => {
      playButton.innerHTML = video.paused ? ICONS.play : ICONS.pause;
      playButton.setAttribute("aria-label", video.paused ? TEXT.play : TEXT.pause);
      soundButton.innerHTML =
        (video.muted ? ICONS.muted : ICONS.sound) +
        (video.muted ? TEXT.unmute : TEXT.mute);
      document.body.classList.toggle("watching", !video.paused && !video.muted);
    };
    const togglePlay = () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    };

    ["play", "pause", "volumechange"].forEach((name) =>
      video.addEventListener(name, update),
    );
    video.addEventListener("loadeddata", () => {
      message.hidden = true;
      controls.hidden = false;
      update();
    });
    video.addEventListener("click", togglePlay);
    playButton.addEventListener("click", togglePlay);
    soundButton.addEventListener("click", () => { video.muted = !video.muted; });
    fullscreenButton.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.body.requestFullscreen) document.body.requestFullscreen();
      // iPhones can only show the video element itself in full screen
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });

    if (window.Hls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hls.loadSource(STREAM_URL);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => {}); });
      // The playlists appear a few seconds after the stream goes live
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal && data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          setTimeout(() => hls.loadSource(STREAM_URL), RETRY_DELAY_MS);
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.addEventListener("error", () => {
        setTimeout(() => { video.src = STREAM_URL; }, RETRY_DELAY_MS);
      });
      video.src = STREAM_URL;
    } else {
      message.textContent = TEXT.unsupported;
    }
  </script>
</body>
</html>`;
};

router.get("/:key", (req, res) => {
  const { key } = req.params;

  // Only accept the characters that generated keys use
  if (!/^[a-z0-9]+$/i.test(key)) {
    return res.status(404).json({ message: "Stream not found." });
  }

  res.send(renderPlayer(key, req.query.lang === "en" ? "en" : "ar"));
});

module.exports = router;
