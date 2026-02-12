const { spawn } = require("child_process");

const execute = (scriptPath, args = []) => {
  try {
    const child = spawn(scriptPath, args, {
      detached: true,
      stdio: "ignore",
    });

    child.unref();

    return true;
  } catch (error) {
    console.error(`Failed to run script ${scriptPath}:`, error.message);

    return false;
  }
};

module.exports = execute;
