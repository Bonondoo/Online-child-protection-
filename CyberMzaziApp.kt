package com.cybermzazi

import android.app.Application
import dagger.hilt.android.HiltAndroidApp
import timber.log.Timber

/**
 * CyberMzazi Application class
 * Initializes app-wide dependencies and logging
 */
@HiltAndroidApp
class CyberMzaziApp : Application() {

    override fun onCreate() {
        super.onCreate()
        
        // Initialize logging
        if (BuildConfig.DEBUG) {
            Timber.plant(Timber.DebugTree())
        }
        
        Timber.i("CyberMzazi app initialized")
    }
}
