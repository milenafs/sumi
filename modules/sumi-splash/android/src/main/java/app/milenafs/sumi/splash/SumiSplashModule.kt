package app.milenafs.sumi.splash

import android.content.res.Resources
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Chooses the splash screen of the next launches. Android draws it before any
 * of the app runs, so it has to be told in advance, which only Android 13 and
 * newer allow. Older versions keep the default splash.
 */
class SumiSplashModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SumiSplash")

    // `name` is a colour declared in app.json; null goes back to the default.
    Function("setTheme") { name: String? ->
      val activity = appContext.currentActivity
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && activity != null) {
        // The styles are written by plugins/withSplashColors.js.
        val theme = if (name == null) {
          Resources.ID_NULL
        } else {
          activity.resources.getIdentifier(
            "Theme.App.SplashScreen.$name",
            "style",
            activity.packageName
          )
        }
        activity.runOnUiThread { activity.splashScreen.setSplashScreenTheme(theme) }
      }
    }
  }
}
