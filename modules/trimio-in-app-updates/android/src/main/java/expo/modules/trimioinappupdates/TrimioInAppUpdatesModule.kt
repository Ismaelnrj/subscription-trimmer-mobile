package expo.modules.trimioinappupdates

import android.os.Handler
import android.os.Looper
import android.widget.EditText
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ProcessLifecycleOwner
import com.google.android.play.core.appupdate.AppUpdateManager
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// Google Play In-App Updates (com.google.android.play:app-update), FLEXIBLE
// only. JavaScript reaches it as "TrimioInAppUpdates" through
// lib/in-app-update.ts, which treats a missing module as "not in this build"
// (build 43 and older share runtimeVersion 1.0.6 and do not have it).
//
// What the person sees: Play's own "Update available" dialog, once, when
// lib/in-app-update.ts decides to ask. After a yes, Play downloads in the
// background while Trimio stays usable, and the update is installed when the
// WHOLE APP leaves the screen. Play's documentation: completeUpdate() called
// while the app is in the background installs silently, without a full screen
// takeover. Nobody taps a second button.
//
// "Leaves the screen" is ProcessLifecycleOwner's ON_STOP, not an activity
// pause: Play's purchase sheet and Google's sign in sheet pause the activity
// without stopping it, and installing then would restart the app under a
// purchase. ON_STOP also waits out a rotation (it is debounced by androidx).
//
// Installing restarts the app, so it never happens while a text field holds the
// focus: somebody who left halfway through a form (to copy a price out of an
// email, say) would come back to an empty form. The next leave installs.
class TrimioInAppUpdatesModule : Module() {
  private val manager: AppUpdateManager by lazy {
    val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
    AppUpdateManagerFactory.create(context.applicationContext)
  }

  private val leaving = object : DefaultLifecycleObserver {
    override fun onStop(owner: LifecycleOwner) {
      installIfDownloaded()
    }
  }

  // A download that finishes while Trimio is already closed installs then,
  // rather than waiting for the next time it is opened and left.
  private val downloaded = InstallStateUpdatedListener { state ->
    if (state.installStatus() == InstallStatus.DOWNLOADED) installIfDownloaded()
  }

  private fun inBackground(): Boolean =
    !ProcessLifecycleOwner.get().lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)

  private fun typing(): Boolean = appContext.currentActivity?.currentFocus is EditText

  // Never throws: this runs on the main thread from a lifecycle callback, where
  // an exception would crash the app on its way to the background. Checked
  // again when Play answers, since the person may have come straight back.
  private fun installIfDownloaded() {
    try {
      if (!inBackground() || typing()) return
      manager.appUpdateInfo.addOnSuccessListener { info ->
        if (info.installStatus() == InstallStatus.DOWNLOADED && inBackground() && !typing()) {
          manager.completeUpdate()
        }
      }
    } catch (e: Exception) {
      // No React context or no Play: nothing to install.
    }
  }

  override fun definition() = ModuleDefinition {
    Name("TrimioInAppUpdates")

    // addObserver must run on the main thread.
    OnCreate {
      Handler(Looper.getMainLooper()).post {
        ProcessLifecycleOwner.get().lifecycle.addObserver(leaving)
        try {
          manager.registerListener(downloaded)
        } catch (e: Exception) {
          // No React context yet: the leave observer still installs.
        }
      }
    }

    OnDestroy {
      Handler(Looper.getMainLooper()).post {
        ProcessLifecycleOwner.get().lifecycle.removeObserver(leaving)
        try {
          manager.unregisterListener(downloaded)
        } catch (e: Exception) {
          // Never registered.
        }
      }
    }

    // Asks Play, shows nothing. availability: model.UpdateAvailability
    // (UPDATE_NOT_AVAILABLE 1, UPDATE_AVAILABLE 2, IN_PROGRESS 3);
    // installStatus: model.InstallStatus (DOWNLOADING 2, DOWNLOADED 11, ...);
    // stalenessDays is null until Play has known about the update for a day.
    AsyncFunction("info") { promise: Promise ->
      manager.appUpdateInfo
        .addOnSuccessListener { info ->
          promise.resolve(
            mapOf(
              "availability" to info.updateAvailability(),
              "installStatus" to info.installStatus(),
              "availableVersionCode" to info.availableVersionCode(),
              "stalenessDays" to info.clientVersionStalenessDays(),
              "flexibleAllowed" to info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)
            )
          )
        }
        .addOnFailureListener { e -> promise.reject("ERR_IN_APP_UPDATES", "Play update info failed", e) }
    }

    // Shows Play's dialog. Resolves with the Activity result code: -1 the
    // person said yes (the download has started), 0 they said no, 1 Play
    // failed (ActivityResult.RESULT_IN_APP_UPDATE_FAILED), 2 nothing to offer.
    // A fresh AppUpdateInfo every time: Play accepts each one for one flow.
    AsyncFunction("startFlexible") { promise: Promise ->
      val activity = appContext.currentActivity
      if (activity == null) {
        promise.reject("ERR_IN_APP_UPDATES_NO_ACTIVITY", "No foreground activity for Play's dialog", null)
      } else {
        manager.appUpdateInfo
          .addOnSuccessListener { info ->
            if (info.updateAvailability() != UpdateAvailability.UPDATE_AVAILABLE ||
              !info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)
            ) {
              promise.resolve(2)
            } else {
              manager.startUpdateFlow(info, activity, AppUpdateOptions.defaultOptions(AppUpdateType.FLEXIBLE))
                .addOnSuccessListener { code -> promise.resolve(code) }
                .addOnFailureListener { e -> promise.reject("ERR_IN_APP_UPDATES", "Play update flow failed", e) }
            }
          }
          .addOnFailureListener { e -> promise.reject("ERR_IN_APP_UPDATES", "Play update info failed", e) }
      }
    }
  }
}
