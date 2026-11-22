package com.orbly.urduforkids

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

/** A small native request API; MainActivity owns the actual window policy. */
@ReactModule(name = ImmersiveSystemUIModule.NAME)
class ImmersiveSystemUIModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  @ReactMethod
  fun setPreferredCompactOrientation(landscape: Boolean, promise: Promise) {
    try {
      val scheduled = UiThreadUtil.runOnUiThread {
        val activity = reactApplicationContext.currentActivity as? MainActivity
        if (activity == null || activity.isFinishing || activity.isDestroyed) {
          promise.reject("E_ACTIVITY_UNAVAILABLE", "The app's main Android activity is not available.")
        } else {
          try {
            activity.setPreferredCompactOrientation(landscape)
            promise.resolve(null)
          } catch (error: Exception) {
            promise.reject("E_ORIENTATION", "Unable to apply the Android orientation preference.", error)
          }
        }
      }
      if (!scheduled) {
        promise.reject("E_ORIENTATION", "Unable to schedule the Android orientation request.")
      }
    } catch (error: Exception) {
      promise.reject("E_ORIENTATION", "Unable to schedule the Android orientation request.", error)
    }
  }

  @ReactMethod
  fun hideSystemBars(promise: Promise) {
    try {
      val scheduled = UiThreadUtil.runOnUiThread {
        val activity = reactApplicationContext.currentActivity
        when {
          activity == null ->
            promise.reject("E_NO_ACTIVITY", "No Android activity is attached to the app.")
          activity.isFinishing || activity.isDestroyed ->
            promise.reject("E_ACTIVITY_DESTROYED", "The Android activity is finishing or destroyed.")
          activity !is MainActivity ->
            promise.reject("E_ACTIVITY_UNAVAILABLE", "The app's main Android activity is not available.")
          else -> {
            try {
              activity.enterImmersiveMode()
              promise.resolve(null)
            } catch (error: Exception) {
              promise.reject("E_SYSTEM_UI", "Unable to hide Android system bars.", error)
            }
          }
        }
      }
      if (!scheduled) {
        promise.reject("E_SYSTEM_UI", "Unable to schedule the Android system-bar request.")
      }
    } catch (error: Exception) {
      promise.reject("E_SYSTEM_UI", "Unable to schedule the Android system-bar request.", error)
    }
  }

  companion object {
    const val NAME = "OrblySystemUI"
  }
}

/** BaseReactPackage works with the installed RN 0.81 native-module interop. */
class OrblySystemUIPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
    if (name == ImmersiveSystemUIModule.NAME) ImmersiveSystemUIModule(reactContext) else null

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider =
    ReactModuleInfoProvider {
      mapOf(
        ImmersiveSystemUIModule.NAME to ReactModuleInfo(
          ImmersiveSystemUIModule.NAME,
          ImmersiveSystemUIModule::class.java.name,
          false,
          false,
          false,
          false
        )
      )
    }
}
