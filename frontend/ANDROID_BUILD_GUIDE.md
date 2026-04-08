# NIDALUM — Guide de Compilation Android (APK / AAB)

## Pré-requis

1. **Android Studio** (dernière version) — [Télécharger](https://developer.android.com/studio)
2. **Java JDK 17+** — installé avec Android Studio
3. **Node.js 18+** et **yarn** — [Télécharger Node](https://nodejs.org/)

---

## Étape 1 : Télécharger le projet

Récupérez le code via **"Save to GitHub"** ou **"Download ZIP"** depuis Emergent.

```bash
cd nidalum-project/frontend
```

## Étape 2 : Configurer l'URL du backend

Éditez le fichier `frontend/.env` :

```
REACT_APP_BACKEND_URL=https://VOTRE-BACKEND-DEPLOYE.com
```

> **Important** : Remplacez par l'URL de votre backend déployé en production.
> L'app Android ne peut pas utiliser `localhost`.

## Étape 3 : Installer les dépendances et builder

```bash
# Installer les dépendances
yarn install

# Build de production
npx craco build

# Synchroniser avec Android
npx cap sync android
```

## Étape 4 : Ouvrir dans Android Studio

```bash
npx cap open android
```

Cela ouvre le dossier `android/` dans Android Studio.

## Étape 5 : Créer un Keystore (première fois uniquement)

Pour publier sur Google Play, vous avez besoin d'un keystore de signature :

```bash
keytool -genkey -v -keystore nidalum-release.keystore -alias nidalum -keyalg RSA -keysize 2048 -validity 10000
```

Répondez aux questions (nom, organisation, etc.).
**Gardez ce fichier et le mot de passe en sécurité !**

Puis créez un fichier `android/gradle.properties` et ajoutez :

```properties
NIDALUM_STORE_FILE=../nidalum-release.keystore
NIDALUM_STORE_PASSWORD=votre_mot_de_passe
NIDALUM_KEY_ALIAS=nidalum
NIDALUM_KEY_PASSWORD=votre_mot_de_passe
```

## Étape 6a : Générer l'APK (test sur téléphone)

Dans Android Studio :
1. Menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. Attendez la fin du build
3. Le fichier APK se trouve dans :
   `android/app/build/outputs/apk/debug/app-debug.apk`

Ou en ligne de commande :
```bash
cd android
./gradlew assembleDebug
```

**Transférez l'APK sur votre téléphone** et installez-le.

## Étape 6b : Générer l'AAB (Google Play Store)

Dans Android Studio :
1. Menu **Build → Generate Signed Bundle / APK**
2. Choisissez **Android App Bundle**
3. Sélectionnez votre keystore
4. Choisissez **release**
5. Le fichier AAB se trouve dans :
   `android/app/build/outputs/bundle/release/app-release.aab`

Ou en ligne de commande :
```bash
cd android
./gradlew bundleRelease
```

## Étape 7 : Publier sur Google Play

1. Allez sur [Google Play Console](https://play.google.com/console)
2. Créez une nouvelle application
3. Uploadez le fichier `.aab`
4. Remplissez les informations (description, captures d'écran, etc.)
5. Soumettez pour review

---

## Structure du projet Android

```
frontend/
├── android/                    ← Projet Android Studio
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml   ← Permissions
│   │   │   ├── assets/public/        ← Web app buildée
│   │   │   └── res/                  ← Icônes, couleurs, thème
│   │   └── build.gradle              ← Config signing
│   └── gradle.properties             ← Clés de signature
├── capacitor.config.json       ← Config Capacitor
├── public/
│   ├── manifest.json           ← PWA manifest
│   └── icon-*.png              ← Icônes app
└── build/                      ← Build de production
```

## Configuration

- **App ID** : `com.nidalum.app`
- **App Name** : NIDALUM
- **Min SDK** : 22 (Android 5.1+)
- **Target SDK** : 34 (Android 14)
- **Couleur thème** : #0A0A0F (neon dark)
- **Permissions** : Internet, Read Storage, Read Media Audio, Wake Lock

## Dépannage

### L'app affiche une page blanche
→ Vérifiez que `REACT_APP_BACKEND_URL` pointe vers un backend accessible

### Pas de son
→ Vérifiez les permissions audio dans les paramètres Android de l'app

### Erreur de build Gradle
→ Exécutez `cd android && ./gradlew clean` puis relancez le build
