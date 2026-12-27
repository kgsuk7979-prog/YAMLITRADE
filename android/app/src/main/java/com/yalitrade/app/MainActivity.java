package com.yalitrade.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Initialize FirebaseApp fallback if google-services.json has not been added yet
        // so @capacitor-firebase/authentication never crashes on launch.
        if (FirebaseApp.getApps(this).isEmpty()) {
            FirebaseOptions options = new FirebaseOptions.Builder()
                .setProjectId("model-quest-54flp")
                .setApplicationId("1:275928912236:web:43774b6693e92667b9a349")
                .setApiKey("AIzaSyCjYkGjLBH4rUNAhndojkRpbH6ah6N-1mQ")
                .setGcmSenderId("275928912236")
                .setStorageBucket("model-quest-54flp.firebasestorage.app")
                .build();
            FirebaseApp.initializeApp(this, options);
        }
        super.onCreate(savedInstanceState);
    }
}
