# Firebase Kurulum Rehberi (AI-Orc — 5 Dakika)

Bu rehber, **AI-Orc** uygulamasını kendi **Firebase Authentication** ve **Cloud Firestore** projenize bağlamanız için adım adım hazırlanmıştır.

---

## Adım 1: Yeni Firebase Projesi Oluşturun
1. [Firebase Console](https://console.firebase.google.com/) adresine gidin ve Google hesabınızla giriş yapın.
2. **Add project (Proje ekle)** butonuna tıklayın.
3. Proje adı olarak örneğin `ai-orc-studio` yazın.
4. Google Analytics isteğe bağlıdır (kapatabilirsiniz) → **Create project** tıklayın.

---

## Adım 2: Web Uygulaması Ekleyin ve Config Bilgilerini Alın
1. Proje ana sayfasında **`</>` (Web)** ikonuna tıklayın.
2. Uygulama takma adı olarak `ai-orc-web` yazın → **Register app** tıklayın.
3. Ekranda çıkan `firebaseConfig` nesnesindeki şu 6 değeri kopyalayın:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

---

## Adım 3: Authentication (Kimlik Doğrulama) Aktif Edin
1. Sol menüden **Build → Authentication** → **Get started** tıklayın.
2. **Sign-in method** sekmesinde şu iki sağlayıcıyı etkinleştirin:
   - **Email/Password** → Enable → Save
   - **Google** → Enable → Support email seçin → Save
3. *(Vercel Deploy Sonrası)* **Settings → Authorized domains** kısmına Vercel alan adınızı (ör. `ai-orc.vercel.app`) ekleyin.

---

## Adım 4: Cloud Firestore Veritabanı Oluşturun
1. Sol menüden **Build → Firestore Database** → **Create database** tıklayın.
2. Bölge olarak size en yakın Avrupa bölgesini (ör. `eur3` veya `europe-west1`) seçin.
3. **Start in production mode** seçip oluşturun.
4. **Rules** sekmesine geçip proje kökündeki `firestore.rules` içeriğini yapıştırın ve **Publish** tıklayın:

```text
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /workspace/{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

---

## Adım 5: Ortam Değişkenlerini (`.env.local` & Vercel) Tanımlayın

### Yerel Geliştirme İçin:
Proje kökünde `.env.local` dosyası oluşturun (`.env.example` dosyasından kopyalayabilirsiniz):

```env
VITE_FIREBASE_API_KEY=buraya_api_key
VITE_FIREBASE_AUTH_DOMAIN=projeniz.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=projeniz
VITE_FIREBASE_STORAGE_BUCKET=projeniz.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

> **Güvenlik:** `.env.local` dosyası `.gitignore` içindedir; asla Git deposuna gönderilmez.

### Vercel Deploy İçin:
Vercel proje ayarlarında **Settings → Environment Variables** ekranına aynı 6 `VITE_FIREBASE_*` değişkenini ekleyin ve yeniden deploy edin. Uygulama açıldığında sol altta yeşil **Firestore Senkron** durumunu göreceksiniz!
