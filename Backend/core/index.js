const dotenv = require("dotenv");

dotenv.config();

const express = require("express");
const routes = require("./routes");

const sequelize = require("./config/sequelize");
const { HTTP_PORT } = require("./config/secrets");
const { HttpError } = require("./errors");
const socket = require("./utils/socket");
const http = require("http");

const app = express();

app.use(express.json());
app.use(require("cors")());
app.use(express.urlencoded({ extended: true }));

app.use("/", routes);

app.use("/hls", express.static("/var/www/html/hls"));

app.get("/player/:key", (req, res) => {
  const { key } = req.params;

  // The key is written into the page below, so only accept the characters
  // that generated keys use.
  if (!/^[a-z0-9]+$/i.test(key)) {
    return res.status(404).json({ message: "Stream not found." });
  }

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>100 Aliens | Playback</title>
      <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
      <style>
        body {
          margin: 0;
          padding: 0;
          background-color: #020617;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #f8fafc;
        }
        .container {
          width: 100%;
          max-width: 1200px;
          padding: 20px;
          box-sizing: border-box;
        }
        .video-wrapper {
          position: relative;
          padding-top: 56.25%; /* 16:9 Aspect Ratio */
          background: #000;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        #video {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          outline: none;
        }
        h1 {
          font-size: 1.5rem;
          margin-bottom: 1.5rem;
          text-align: center;
          font-weight: 700;
          letter-spacing: -0.025em;
          background: linear-gradient(to right, #60a5fa, #a855f7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 9999px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-left: 10px;
        }
        .status-dot {
          width: 6px;
          height: 6px;
          background: #ef4444;
          border-radius: 50%;
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>
          Stream: ${key.substring(0, 8)}...
          <span class="status-badge"><span class="status-dot"></span>LIVE</span>
        </h1>
        <div class="video-wrapper">
          <video id="video" controls autoplay muted playsinline></video>
        </div>
      </div>
      <script>
        const video = document.getElementById('video');
        const key = "${key}";
        const streamUrl = '/hls/' + key + '/master.m3u8';

        if (Hls.isSupported()) {
          const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
          });
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            video.play().catch(e => console.log("Autoplay blocked"));
          });
          // The playlists appear a few seconds after the stream goes live
          hls.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal && data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              setTimeout(() => hls.loadSource(streamUrl), 2000);
            }
          });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = streamUrl;
          video.addEventListener('loadedmetadata', () => {
            video.play().catch(e => console.log("Autoplay blocked"));
          });
        } else {
          alert('Your browser does not support HLS playback.');
        }
      </script>
    </body>
    </html>
  `);
});

app.use((error, req, res, next) => {
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  console.error(error);

  res.status(500).json({ message: "An unexpected error has occurred." });
});

const start = async () => {
  try {
    await sequelize.sync({ alter: true });

    const server = http.createServer(app);
    socket.init(server);

    server.listen(HTTP_PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${HTTP_PORT}`);
    });
  } catch (e) {
    console.error(e);

    process.exit(1);
  }
};

start();
