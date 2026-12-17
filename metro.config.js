const fs = require("node:fs");
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const resolveDefault = config.resolver.resolveRequest;
const assets = path.join(__dirname, "assets") + path.sep;
const missingRecording = path.join(__dirname, "audio", "missing-recording.js");

config.resolver.resolveRequest = (context, name, platform) => {
  if (name.startsWith(".") && /\.(mp3|wav)$/i.test(name)) {
    const target = path.resolve(path.dirname(context.originModulePath), name);
    if (target.startsWith(assets) && !fs.existsSync(target)) {
      return { type: "sourceFile", filePath: missingRecording };
    }
  }
  return (resolveDefault ?? context.resolveRequest)(context, name, platform);
};

module.exports = config;
