const dotenv = require("dotenv");

dotenv.config();

const express = require("express");
const routes = require("./routes");
const player = require("./routes/player");
const share = require("./routes/share");

const sequelize = require("./config/sequelize");
const { HTTP_PORT, WEB_URL } = require("./config/secrets");
const { HttpError } = require("./errors");
const socket = require("./utils/socket");
const http = require("http");

const app = express();

app.use(express.json());
app.use(require("cors")());
app.use(express.urlencoded({ extended: true }));

app.use("/", routes);

app.use("/hls", express.static("/var/www/html/hls"));

app.use("/player", player);

if (WEB_URL) app.use("/share", share);

app.use((error, req, res, next) => {
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({
      message: error.message,
      ...(error.code && { code: error.code }),
    });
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
