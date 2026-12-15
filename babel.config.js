module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo adds the worklets plugin (Reanimated 4) by itself since
    // SDK 54; naming it here as well registered it twice.
    presets: [['babel-preset-expo', { unstable_transformImportMeta: true }]],
  };
};
