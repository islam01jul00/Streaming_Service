const { hooks } = require("../services");

const onPublish = async (req, res) => {
  const { name: streamKey } = req.body;

  await hooks.onPublish(streamKey);

  res.sendStatus(200);
};

const onPublishDone = async (req, res) => {
  const { name: streamKey } = req.body;

  await hooks.onPublishDone(streamKey);

  res.sendStatus(200);
};

module.exports = {
  onPublish,
  onPublishDone,
};
