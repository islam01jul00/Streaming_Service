const { Router } = require("express");
const { WEB_URL } = require("../config/secrets");
const { HttpError } = require("../errors");
const { streams } = require("../services");

const router = Router();

const UNTITLED = "بث بلا اسم";
// What a stream is stored with when created without a name
const DEFAULT_NAME = "Untitled Stream";

const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

const setMeta = (html, property, content) =>
  html.replace(
    new RegExp(`(<meta\\s+property="${property}"\\s+content=")[^"]*`),
    (_, start) => start + escapeHtml(content),
  );

const fetchPage = async () => {
  const response = await fetch(`${WEB_URL}/index.html`).catch(() => null);
  if (!response?.ok) throw new HttpError(502, "The web app is unavailable.");
  return response.text();
};

const findName = async (id) => {
  try {
    const { name } = await streams.getStreamById(id);
    return !name || name === DEFAULT_NAME ? UNTITLED : name;
  } catch (error) {
    if (error.statusCode === 404) return null;
    throw error;
  }
};

/**
 * The web app's page with the stream's name in it, for the link previews of
 * chat apps, which don't run scripts. The web server should send /share/ here.
 */
router.get("/:id", async (req, res) => {
  const [page, name] = await Promise.all([
    fetchPage(),
    findName(req.params.id),
  ]);

  // The app itself says that there is no such stream
  if (name === null) return res.status(404).type("html").send(page);

  const titled = page.replace(
    /<title>[^<]*/,
    () => `<title>${escapeHtml(name)}`,
  );
  const html = Object.entries({
    "og:title": name,
    "og:description": "شاهد البث على أثير",
    "og:image": `${WEB_URL}/preview.png`,
  }).reduce((result, entry) => setMeta(result, ...entry), titled);

  res.type("html").send(html);
});

module.exports = router;
