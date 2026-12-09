# AI-Orc — Multi-Agent AI Orchestrator Control Plane & Algorithm Visualizer

**AI-Orc**, birden fazla yapay zeka geliştirme ajanını (**Claude Opus**, **OpenAI Codex**, **Google Gemini / Antigravity**) tek bir deterministik kontrol düzleminde koordine etmek için geliştirilmiş, **rol–model bağımsız** bir orkestrasyon kontrol paneli ve görsel algoritma stüdyosudur.

> **Temel Tasarım İlkesi:** *Ajan değişebilir; ancak görev rolü, yazılabilir dosya sınırları (`writable_paths`) ve insan onay kapıları değişmez.*

---

## 1. Proje Ne Hakkında?

3D oyun geliştirme (Blender + Unity) ve çoklu geliştiricili yazılım süreçlerinde farklı yapay zeka ajanları farklı konularda güçlüdür (ör. karmaşık Blender/Unity sorunlarında Claude Opus, sistem planlama ve C# kodlamada Codex, araştırma ve görsel QA denetiminde Gemini). Ancak manuel kullanımda şu sorunlar ortaya çıkar:

- Claude Opus ve Codex 5 saatlik kullanım limitlerinin hızla tükenmesi,
- Ajanlar arasında manuel prompt, diff ve rapor aktarımı sırasında teknik detayların kaybolması,
- Ham sohbet geçmişi ve büyük tool çıktıları nedeniyle tek oturumda **150.000+ token** context şişmesi,
- İki geliştirici (Developer A & Developer B) paralel çalışırken aynı dosyanın ezilmesi,
- Otomatik kod testlerinin geçmesinin görsel/sanatsal kaliteyi garanti etmemesi.

**AI-Orc**, bu sorunları çözen 4 deterministik çekirdek algoritmayı gerçek zamanlı **Firebase (Authentication + Cloud Firestore)** senkronizasyonu ve etkileşimli bir **Algoritma Stüdyosu** ile birleştirir.

---

## 2. Çekirdek Algoritmalar ve Son Kullanıcıya Faydaları

Uygulama içindeki **Algoritma Stüdyosu (`Algorithm Studio`)** bölümü, her algoritmanın amacını, karar mantığını ve canlı simülasyonunu görsel olarak sunar:

| Algoritma | Dosya | Amaç & Mantık | Son Kullanıcıya Faydası |
| :--- | :--- | :--- | :--- |
| **1. Kota & Rol Duyarlı Model Router** | `src/engine/modelRouter.ts` | Görev rolü, karmaşıklık, Vision gereksinimi ve canlı kalan kotaya göre deterministik puanlama (`CapabilityFit + RoleAffinity + QuotaHealth + CostEfficiency + ComplexityBonus - LimitPenalty`) yapar. Kota `<= %5` veya eksik Vision varsa adayı eler; düşük/orta görevlerde Claude Opus'u korur. | Claude Opus 5 saatlik kota ömrünü 3x+ uzatır; limit dolduğunda rolü bozmadan otomatik yedek ajana devreder. |
| **2. Dosya Kilidi & Worktree Çakışma Koruması** | `src/engine/conflictGuard.ts` | Tüm yolları normalize eder, glob (`*`) ve üst/alt dizin kesişimlerini tarar. `main`/`master` dalı veya korunan belgeler (`PROJECT_STATUS.md`, `ART_DIRECTION.md`) için `HARD_BLOCK`; başka aktif görevle kesişen yollar için `CONFLICT_BLOCK` üretir ve izole `git worktree` komutu oluşturur. | Paralel çalışan geliştiriciler/ajanlar arasında sıfır merge çakışması ve korunan proje varlıkları. |
| **3. Context & Token Bütçe Motoru** | `src/engine/contextBudget.ts` | Ham bağlam aktarımı (tüm belgeler + tüm sohbet turları + ham log KB) ile AI-Orc Checkpoint aktarımı (özet durum + en fazla 2 rol `SKILL.md` + kompakt checkpoint JSON) arasındaki token farkını hesaplar. | Oturum başına **%75–%90** token tasarrufu ve daha az context compaction kaybı. |
| **4. 9 Adımlı Yaşam Döngüsü & Görsel QA Kapısı** | `src/engine/workflowMachine.ts` | Araştırma → Plan → İnsan Plan Onayı (Adım 3) → İngilizce Prompt → Uygulama → Otomatik Test & Rapor (Adım 6) → Bağımsız Denetim → Görsel QA Kapısı (Adım 8) → Nihai PR Onayı (Adım 9). Kota kesintisinde `CheckpointRecord` oluşturarak devri güvenceye alır. | Ajanın incelemediği görseli onaylamasını engeller; teknik test ile sanatsal kalite onayını ayırır. |

---

## 3. Kullanılan Temel Teknolojiler

- **Frontend:** React 19, TypeScript (strict mode), Vite 6
- **Kimlik Doğrulama & Veritabanı:** Firebase Authentication (Email/Şifre + Google Sign-In) & Cloud Firestore (gerçek zamanlı `onSnapshot` senkronizasyonu)
- **Test & Kalite:** Vitest (4 çekirdek algoritma için 10 birim testi), ESLint, Prettier
- **UI/UX:** Semantik HTML5, Responsive CSS Grid/Flexbox (Mobil / Tablet / Masaüstü), Koyu/Açık tema geçişi, **TR / EN** anlık dil geçişi, Lucide ikon seti
- **Deploy:** Vercel (`vercel.json` SPA routing yapılandırması ile)

---

## 4. Kurulum ve Yerel Çalıştırma

### Gereksinimler
- Node.js 20+ (LTS önerilir)
- npm

### Adımlar
```bash
git clone https://github.com/Erlik-1417/AI-Orc.git
cd AI-Orc
npm install
```

### Firebase Yapılandırması
Detaylı 5 dakikalık adım adım rehber için [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) dosyasına bakın.

```bash
cp .env.example .env.local
```
`.env.local` dosyasına Firebase Console üzerinden aldığınız `VITE_FIREBASE_*` değerlerini girin. *(Not: `.env.local` tanımlanmadan da uygulama sıfır konsol hatasıyla Yerel Demo Önizleme modunda tam etkileşimli olarak çalışır.)*

### Komutlar
```bash
npm run dev      # Geliştirme sunucusunu başlatır (http://localhost:5173)
npm test         # Çekirdek algoritma birim testlerini (Vitest) çalıştırır
npm run lint     # ESLint statik kod kontrolü
npm run format   # Prettier kod formatlama
npm run build    # TypeScript tip kontrolü + production Vite build
```

---

## 5. Vercel ile Canlı Yayınlama (Deploy)

1. Projeyi GitHub deposuna push edin.
2. [Vercel](https://vercel.com) panelinden **Add New Project** → GitHub reponuzu seçin.
3. **Framework Preset:** `Vite` (otomatik algılanır).
4. **Environment Variables** bölümüne `.env.example` içindeki 6 adet `VITE_FIREBASE_*` anahtarını ekleyin.
5. **Deploy** butonuna tıklayın (`vercel.json` SPA yönlendirmelerini otomatik yönetir).

**Canlı Demo Linki:** *(Vercel deploy sonrası buraya eklenecek)*

---

## 6. Mimari & Resmi CLI Uyumluluk Notu

AI-Orc, servis sağlayıcıların (Anthropic, OpenAI, Google) hizmet şartlarına (ToS) tam uyumludur:
- Tüketici abonelik OAuth token'larını proxy'lemez veya toplamaz.
- Her görev kartı için standart `task.json`, İngilizce ajan görev promptu (`prompt.md`) ve lokalde değiştirilmemiş resmi CLI'larla (`claude -p --output-format json`, `codex exec --json --output-schema`, `gemini -p --output-format json`) çalıştırılabilir `git worktree` komutlarını dışa aktarır.

---

## 7. Klasör Yapısı

```text
src/
├── components/      # Responsive ekranlar, modallar ve Algoritma Stüdyosu
├── data/            # Unity + Blender iki geliştiricili örnek stüdyo verisi
├── engine/          # Saf TypeScript 4 çekirdek algoritma + CLI exporter
│   └── __tests__/   # Vitest birim testleri
├── i18n/            # TR / EN çeviri sözlüğü ve Context sağlayıcı
├── services/        # Firebase Auth, Cloud Firestore ve lokal yedekleme
└── types/           # Standart görev, kota ve checkpoint veri şemaları
```
