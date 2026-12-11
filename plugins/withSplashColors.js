const { withAndroidStyles } = require('expo/config-plugins');

/**
 * Adds one splash theme per app colour: the splash expo-splash-screen sets up,
 * on that colour's background. The names and colours are those of the
 * alternate launcher icons in app.json, so there is one list to keep.
 */
module.exports = function withSplashColors(config) {
  const icons = config.plugins.find(
    (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-alternate-app-icons',
  )[1];

  return withAndroidStyles(config, (config) => {
    const resources = config.modResults.resources;
    for (const { name, android } of icons) {
      const style = `Theme.App.SplashScreen.${name}`;
      resources.style = (resources.style ?? []).filter((entry) => entry.$.name !== style);
      resources.style.push({
        $: { name: style, parent: 'Theme.App.SplashScreen' },
        item: [{ $: { name: 'windowSplashScreenBackground' }, _: android.backgroundColor }],
      });
    }
    return config;
  });
};
