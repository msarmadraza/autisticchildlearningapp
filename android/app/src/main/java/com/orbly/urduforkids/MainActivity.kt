package com.orbly.urduforkids

import android.content.pm.ActivityInfo
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle

import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

import expo.modules.ReactActivityDelegateWrapper

class MainActivity : ReactActivity() {
  private var preferLandscapeOnPhone: Boolean? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    // Set the theme to AppTheme BEFORE onCreate to support
    // coloring the background, status bar, and navigation bar.
    // This is required for expo-splash-screen.
    setTheme(R.style.AppTheme);
    enterImmersiveMode()
    super.onCreate(null)
    enterImmersiveMode()
  }

  /** Shared by native lifecycle fallbacks and the app-root JavaScript request. */
  fun enterImmersiveMode() {
    WindowCompat.setDecorFitsSystemWindows(window, false)
    WindowCompat.getInsetsController(window, window.decorView).apply {
      // Edge swipes can temporarily reveal Android's Back/Home/Recent controls.
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
      hide(WindowInsetsCompat.Type.systemBars())
    }
  }

  override fun onResume() {
    super.onResume()
    window.decorView.post { enterImmersiveMode() }
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) enterImmersiveMode()
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    applyCompactOrientation(newConfig)
    window.decorView.post { enterImmersiveMode() }
  }

  /** Keep familiar full-screen phone behavior without locking adaptive windows. */
  fun setPreferredCompactOrientation(landscape: Boolean) {
    preferLandscapeOnPhone = landscape
    applyCompactOrientation(resources.configuration)
  }

  private fun applyCompactOrientation(
    config: Configuration,
    multiWindow: Boolean = isInMultiWindowMode,
  ) {
    val landscape = preferLandscapeOnPhone ?: return
    val smallestWidth = config.smallestScreenWidthDp
    val orientation = when {
      multiWindow || smallestWidth <= 0 || smallestWidth >= 600 ->
        ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
      landscape -> ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
      else -> ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
    }
    if (requestedOrientation != orientation) requestedOrientation = orientation
  }

  override fun onMultiWindowModeChanged(inMultiWindowMode: Boolean, newConfig: Configuration) {
    super.onMultiWindowModeChanged(inMultiWindowMode, newConfig)
    applyCompactOrientation(newConfig, inMultiWindowMode)
  }

  @Suppress("DEPRECATION", "OVERRIDE_DEPRECATION")
  override fun onMultiWindowModeChanged(inMultiWindowMode: Boolean) {
    super.onMultiWindowModeChanged(inMultiWindowMode)
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      applyCompactOrientation(resources.configuration, inMultiWindowMode)
    }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "main"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
          this,
          BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
          object : DefaultReactActivityDelegate(
              this,
              mainComponentName,
              fabricEnabled
          ){})
  }

  /**
    * Align the back button behavior with Android S
    * where moving root activities to background instead of finishing activities.
    * @see <a href="https://developer.android.com/reference/android/app/Activity#onBackPressed()">onBackPressed</a>
    */
  override fun invokeDefaultOnBackPressed() {
      if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
          if (!moveTaskToBack(false)) {
              // For non-root activities, use the default implementation to finish them.
              super.invokeDefaultOnBackPressed()
          }
          return
      }

      // Use the default back button implementation on Android S
      // because it's doing more than [Activity.moveTaskToBack] in fact.
      super.invokeDefaultOnBackPressed()
  }
}
