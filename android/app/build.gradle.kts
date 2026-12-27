plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
    namespace = "id.fantasurvival.app"
    compileSdk = 35
    defaultConfig { applicationId = "id.fantasurvival.app"; minSdk = 26; targetSdk = 35; versionCode = 15; versionName = "1.5.0" }
    signingConfigs { create("stable") {
        val ks = System.getenv("FANTASURVIVAL_KEYSTORE_PATH")
        if (ks != null) { storeFile = file(ks); storePassword = System.getenv("FANTASURVIVAL_KEYSTORE_PASSWORD"); keyAlias = "fantasurvival"; keyPassword = System.getenv("FANTASURVIVAL_KEYSTORE_PASSWORD"); storeType = "PKCS12" }
    } }
    buildTypes { release { isMinifyEnabled = false; signingConfig = signingConfigs.getByName("stable") } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    aaptOptions { noCompress += listOf("glb", "ogg", "png", "woff2") }
}
dependencies { implementation("androidx.webkit:webkit:1.12.1"); implementation("androidx.core:core-ktx:1.15.0") }
