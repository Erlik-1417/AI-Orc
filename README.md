# AI-Orc — Multi-Agent AI Orchestrator

Birden fazla yapay zeka geliştirme ajanını (Claude Opus, Codex, Gemini) rol ve yetki sınırlarını koruyarak koordine eden web tabanlı orkestrasyon kontrol paneli ve görsel algoritma stüdyosu.

## Proje Hakkında

Farklı AI ajanlarını paralel görevlerde kullanırken karşılaşılan 4 temel problemi çözmek için geliştirildi:
- Kullanım kotası (5 saatlik / günlük pencere) dolduğunda görevin bağlam ve yetki kaybı olmadan yedek ajana devredilmesi
- Paralel çalışan geliştiricilerin aynı dosyalara eşzamanlı yazmasını ve `main` dalına doğrudan müdahaleyi engelleyen dosya kilidi ve Git worktree kontrolü
- Ham sohbet geçmişi yerine rol bazlı `SKILL.md` ve kompakt checkpoint yapısıyla context/token tüketiminin azaltılması
- Teknik otomatik testler ile görsel/sanatsal kalite onayını (Visual QA) birbirinden ayıran 9 adımlı görev yaşam döngüsü

## Çekirdek Algoritmalar (`src/engine/`)

1. **Kota & Rol Duyarlı Model Router (`modelRouter.ts`):** Görev rolü, karmaşıklık, Vision ihtiyacı ve kalan kotaya göre deterministik skor hesaplar. Düşük/orta karmaşıklıktaki görevlerde Claude Opus kotasını korur, limit dolduğunda rolü değiştirmeden yedek modele yönlendirir.
2. **Dosya Kilidi & Worktree Çakışma Koruması (`conflictGuard.ts`):** Glob ve dizin önek kesişimlerini denetler; `main` dalı veya korunan belgeler için sert engel, eşzamanlı görev çakışmaları için blok uyarısı ve izole `git worktree` komutu üretir.
3. **Context & Token Bütçe Motoru (`contextBudget.ts`):** Ham bağlam aktarımı ile checkpoint tabanlı aktarım arasındaki token ve oturum ömrü farkını hesaplar.
4. **9 Adımlı Yaşam Döngüsü & Handoff Motoru (`workflowMachine.ts`):** Plan onayı, otomatik test, görsel kanıt incelemesi ve nihai PR kapılarını yönetir; kota kesintisinde `CheckpointRecord` oluşturur.

Uygulama içindeki **Algoritma Stüdyosu** sekmesi, her algoritmanın amacını, karar mantığını, son kullanıcıya sağladığı faydaları ve canlı simülasyonlarını görsel olarak sunar.

## Teknolojiler

- React 19, TypeScript, Vite 6
- Firebase Authentication (Email/Şifre + Google Sign-In)
- Cloud Firestore (gerçek zamanlı senkronizasyon)
- Vitest, ESLint, Prettier
- Responsive CSS (Mobil / Tablet / Masaüstü), Koyu/Açık tema, TR/EN dil desteği
- Vercel

## Kurulum

```bash
git clone https://github.com/Erlik-1417/AI-Orc.git
cd AI-Orc
npm install
```

Firebase ortam değişkenleri için `.env.example` dosyasını `.env.local` olarak kopyalayıp değerleri doldurun. Ayrıntılı kurulum adımları `FIREBASE_SETUP.txt` dosyasında yer alır.

```bash
npm run dev
npm test
npm run lint
npm run build
```

## Canlı Yayın

- **GitHub:** https://github.com/Erlik-1417/AI-Orc
- **Canlı Demo (Vercel):** *(Deploy sonrası eklenecek)*
