# Chronos: Zaman Hırsızı — Claude Code Geliştirme Prompt'u

> Bu dosyanın tamamını Claude Code'a (terminalde `claude` komutuyla açtığın oturuma) tek seferde yapıştırabilirsin. Aşağıdaki fazları sırasıyla uygulamasını iste; her faz bittiğinde test edip bir sonrakine geçmesini söylemen, hatasız bir temel oluşturmasını sağlar.

## 0. Rol ve Görev Tanımı

Sen kıdemli bir React Native (Expo) geliştiricisisin. "Chronos: Zaman Hırsızı" adlı, backend'siz, tamamen cihaz üzerinde (offline-first) çalışan bir siberpunk zaman-yönetimi/idle oyunu geliştireceksin. Oyuncu görevler başlatır, gerçek zamanlı bekler, bildirim alır ve dönüşte bir mini oyunla ödülünü tahsil eder. Aşağıdaki teknik spesifikasyona harfiyen uy; belirsiz kaldığın noktalarda en sade ve çalışan çözümü seç, üzerine yorum satırıyla not düş.

## 1. Teknoloji Yığını

- **Framework:** Expo (React Native), TypeScript ile
- **Navigasyon:** `@react-navigation/native` + `@react-navigation/bottom-tabs` (4 sekme: Dashboard, Market, Logbook, Settings)
- **State yönetimi:** `zustand`
- **Kalıcı depolama:** `react-native-mmkv` (zustand'ın `persist` middleware'iyle birleştir)
- **Animasyon:** `react-native-reanimated` (v3)
- **Dokunma/Gesture:** `react-native-gesture-handler`
- **Yerel bildirimler:** `expo-notifications`
- **İkonlar:** `@expo/vector-icons` (Ionicons veya MaterialCommunityIcons setinden siberpunk hissi veren ikonlar)
- **Font:** Google Fonts'tan `Orbitron` (başlıklar) ve `Share Tech Mono` (sayaç/rakamlar) — `expo-font` ile yükle
- **Lokalizasyon (i18n):** `i18next` + `react-i18next` — TR ve EN dil desteği

**ÖNEMLİ TEKNİK UYARI:** `react-native-mmkv` native modül içerir, düz **Expo Go** üzerinde çalışmaz. Projeyi `npx create-expo-app` ile kur, sonra `expo-dev-client` ekleyip development build al (`eas build --profile development` veya lokal `npx expo run:android` / `run:ios`). Bunu Faz 1'de açıkça kur ve kullanıcıya hangi komutla cihazda/emülatörde çalıştıracağını söyle.

## 2. Klasör Yapısı

```
chronos/
├── assets/
│   ├── fonts/
│   └── images/
├── src/
│   ├── data/
│   │   ├── tasks.json
│   │   └── shopItems.json
│   ├── store/
│   │   ├── usePlayerStore.ts
│   │   └── useSettingsStore.ts       ← YENİ: tema + dil tercihleri
│   ├── i18n/
│   │   ├── index.ts                  ← YENİ: i18next başlatma
│   │   ├── tr.json                   ← YENİ: Türkçe çeviriler
│   │   └── en.json                   ← YENİ: İngilizce çeviriler
│   ├── navigation/
│   │   └── RootTabs.tsx
│   ├── screens/
│   │   ├── DashboardScreen.tsx
│   │   ├── MarketScreen.tsx
│   │   ├── LogbookScreen.tsx
│   │   └── SettingsScreen.tsx        ← YENİ: Ayarlar ekranı
│   ├── components/
│   │   ├── TaskCard.tsx
│   │   ├── CountdownRing.tsx
│   │   ├── TimeLockMiniGame.tsx
│   │   ├── ParadoxOverlay.tsx
│   │   └── StatBar.tsx
│   ├── hooks/
│   │   ├── useTaskTimer.ts
│   │   ├── useParadoxGuard.ts
│   │   └── useTheme.ts               ← YENİ: aktif tema token'larını döner
│   ├── theme/
│   │   ├── darkTheme.ts              ← YENİ: dark (varsayılan, siberpunk)
│   │   ├── lightTheme.ts             ← YENİ: light (açık, hâlâ siberpunk aksan)
│   │   └── ThemeContext.tsx          ← YENİ: React Context ile tema dağıtımı
│   └── utils/
│       └── notifications.ts
└── App.tsx
```

## 3. Görsel Kimlik

### 3.1 Dark Tema (darkTheme.ts) — varsayılan

```ts
export const darkTheme = {
  background: "#0A0A0F",
  surface: "#13131A",
  surfaceElevated: "#1C1C28",
  neonGreen: "#39FF14",
  cyberPurple: "#9D00FF",
  dangerRed: "#FF003C",
  textPrimary: "#E8E8F0",
  textMuted: "#6B6B80",
  border: "rgba(57, 255, 20, 0.25)",
  isDark: true,
};
```

### 3.2 Light Tema (lightTheme.ts)

```ts
export const lightTheme = {
  background: "#F0F0F8",
  surface: "#FFFFFF",
  surfaceElevated: "#E8E8F5",
  neonGreen: "#1A8C00",      // koyu yeşil — beyaz arka planda okunabilir
  cyberPurple: "#6B00CC",
  dangerRed: "#CC002A",
  textPrimary: "#0A0A1A",
  textMuted: "#4A4A60",
  border: "rgba(107, 0, 204, 0.3)",
  isDark: false,
};
```

Kartlarda ince neon kenarlık (1px, `neonGreen` veya `cyberPurple`, düşük opaklıkta glow için `shadowColor`+`shadowRadius`), vurgu renkleri sadece interaktif öğelerde kullanılsın. Her bileşen renkleri doğrudan import etmek yerine `useTheme()` hook'undan almalı — bu sayede tema geçişi anlık yansır.

### 3.3 ThemeContext.tsx

```tsx
// ThemeProvider, useSettingsStore'daki `theme` değerini ("dark" | "light") okur
// ve tüm uygulamaya aktif tema token'larını Context üzerinden dağıtır.
// Geçiş anında Reanimated ile 300ms soluk-belirme (fade) animasyonu ekle.
```

## 4. Veri Modelleri

```ts
// types.ts
interface Task {
  id: string;
  title: string;         // i18n key ya da locale-aware alan (bkz. Bölüm 11)
  description: string;
  durationInSeconds: number;
  rewardZK: number;
  riskPercent: number; // 0-100, mini oyun zorluğunu belirler
  minLevel: number;
}

interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  effect: "TIME_REDUCTION" | "ERROR_MARGIN" | "PARALLEL_TASK";
  value: number; // örn. TIME_REDUCTION için 0.10 (%10)
}

interface ActiveTask {
  taskId: string;
  startTime: number; // epoch ms
  endTime: number;   // epoch ms
  slot: number;      // Kuantum Pili ile birden çok görev için (0, 1)
}

interface PlayerState {
  level: number;
  zk: number;
  stability: number; // 0-100
  inventory: string[]; // shopItem id listesi
  activeTasks: ActiveTask[];
  completedTaskIds: string[];
  logEntries: { id: string; taskId: string; timestamp: number; text: string; outcome: "success" | "fail" }[];
}

// YENİ
interface SettingsState {
  theme: "dark" | "light";
  language: "tr" | "en";
  notificationsEnabled: boolean;   // bildirim izni kullanıcı tercihi
  hapticEnabled: boolean;          // titreşim açık/kapalı
  setTheme: (t: "dark" | "light") => void;
  setLanguage: (l: "tr" | "en") => void;
  toggleNotifications: () => void;
  toggleHaptic: () => void;
}
```

`src/data/tasks.json` içine en az 6 görev koy (farklı `minLevel`, `durationInSeconds` 60–1800 arası, artan `riskPercent`). `src/data/shopItems.json` içine tasarım dokümanındaki 3 eşya (Zaman Hızlandırıcı, Yapay Zeka Dekoderi, Kuantum Pili) + birer fiyat koy.

**Lokalizasyon uyumu:** `tasks.json` ve `shopItems.json` içindeki `title`, `name`, `description` alanlarını doğrudan metin olarak değil **i18n anahtarı** (örn. `"task.neural_hack.title"`) olarak sakla. Çeviriler `tr.json` / `en.json` içinde karşılıklı anahtarlarla tanımlansın. Böylece görev kartları dil değiştiğinde anında güncellenir.

## 5. Zustand Store'ları

### 5.1 usePlayerStore.ts
- `persist` middleware'i `react-native-mmkv` ile bağla (zustand dökümantasyonundaki MMKV `StateStorage` adaptörünü kullan).
- Aksiyonlar: `startTask(taskId)`, `completeTask(taskId, success: boolean)`, `purchaseItem(itemId)`, `applyParadoxPenalty()`, `addLogEntry(entry)`.
- `startTask`, eşyalardaki `TIME_REDUCTION` etkisini `durationInSeconds` hesaplamasına dahil etsin (gerçek `endTime`'ı buna göre kısalt).
- `Kuantum Pili` envantere girdiyse `activeTasks` dizisinde 2 slot'a kadar görev açılabilsin; aksi halde tek slot.

### 5.2 useSettingsStore.ts (YENİ)
- `persist` middleware'i MMKV ile bağla (key: `"settings"`).
- Varsayılan değerler: `theme: "dark"`, `language: "tr"`, `notificationsEnabled: true`, `hapticEnabled: true`.
- `setLanguage` çağrıldığında `i18next.changeLanguage(l)` de çağrılsın — store ile i18n senkron tutulsun.

## 6. Lokalizasyon (i18n)

### 6.1 src/i18n/index.ts
```ts
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import tr from './tr.json';
import en from './en.json';

i18next.use(initReactI18next).init({
  lng: 'tr',          // varsayılan; useSettingsStore'dan yüklendikten sonra güncellenir
  fallbackLng: 'tr',
  resources: { tr: { translation: tr }, en: { translation: en } },
  interpolation: { escapeValue: false },
});

export default i18next;
```

### 6.2 Çeviri Anahtarları (örnekler)

`tr.json`:
```json
{
  "nav.dashboard": "Ana Üs",
  "nav.market": "Siber-Pazar",
  "nav.logbook": "Zaman Defteri",
  "nav.settings": "Ayarlar",

  "dashboard.header.level": "Seviye {{level}}",
  "dashboard.header.zk": "ZK",
  "dashboard.header.stability": "Stabilite",
  "dashboard.task.start": "Görevi Başlat",
  "dashboard.task.active": "Aktif",
  "dashboard.task.confirm_title": "Görevi Onayla",
  "dashboard.task.confirm_body": "Süre: {{duration}} • Ödül: {{reward}} ZK • Risk: %{{risk}}",
  "dashboard.no_tasks": "Seviyene uygun görev yok.",

  "market.title": "Siber-Pazar",
  "market.buy": "Satın Al",
  "market.owned": "Sahip Olundu",
  "market.insufficient_zk": "Yetersiz ZK",

  "logbook.title": "Zaman Defteri",
  "logbook.empty": "Henüz kayıt yok.",
  "logbook.success": "Başarılı",
  "logbook.fail": "Başarısız",

  "settings.title": "Ayarlar",
  "settings.theme": "Tema",
  "settings.theme.dark": "Karanlık",
  "settings.theme.light": "Aydınlık",
  "settings.language": "Dil",
  "settings.language.tr": "Türkçe",
  "settings.language.en": "English",
  "settings.notifications": "Bildirimler",
  "settings.haptic": "Titreşim",
  "settings.version": "Sürüm",
  "settings.reset": "İlerlemeyi Sıfırla",
  "settings.reset_confirm": "Tüm ilerleme silinecek. Emin misin?",

  "minigame.title": "Zaman Kilidi",
  "minigame.tap": "Dokun!",
  "minigame.miss": "Kaçırdın! ({{remaining}} hak kaldı)",
  "minigame.success": "Başarılı! Ödül tahsil edildi.",
  "minigame.fail": "Görev Başarısız — Yarı Ödül Verildi",

  "paradox.detected": "Zaman Paradoksu Tespit Edildi! Zaman kolluk kuvvetleri seni yakaladı.",

  "task.neural_hack.title": "Sinir Ağı Sızması",
  "task.neural_hack.description": "Şehrin nöral altyapısına sızıp veri paketleri çal.",
  "task.data_heist.title": "Veri Soygunu",
  "task.data_heist.description": "Megacorp veritabanından kritik dosyaları kopyala.",
  "task.ghost_protocol.title": "Hayalet Protokolü",
  "task.ghost_protocol.description": "İz bırakmadan tüm güvenlik kameralarını devre dışı bırak.",
  "task.quantum_trace.title": "Kuantum İzi",
  "task.quantum_trace.description": "Kuantum şifreli mesajları çöz ve gönderenin konumunu tespit et.",
  "task.chrono_bomb.title": "Krono Bombası",
  "task.chrono_bomb.description": "Zaman kilitli bir virüs yerleştir ve patlamadan önce uzaklaş.",
  "task.void_run.title": "Boşluk Koşusu",
  "task.void_run.description": "Kara pazarın en tehlikeli güzergahından veri kuryeliği yap.",

  "item.accelerator.name": "Zaman Hızlandırıcı",
  "item.accelerator.description": "Görev süresini %10 kısaltır.",
  "item.decoder.name": "Yapay Zeka Dekoderi",
  "item.decoder.description": "Mini oyundaki hedef yayı genişletir.",
  "item.quantum_cell.name": "Kuantum Pili",
  "item.quantum_cell.description": "Aynı anda 2 görev başlatmana olanak tanır."
}
```

`en.json`:
```json
{
  "nav.dashboard": "HQ",
  "nav.market": "Cyber-Market",
  "nav.logbook": "Time Log",
  "nav.settings": "Settings",

  "dashboard.header.level": "Level {{level}}",
  "dashboard.header.zk": "ZK",
  "dashboard.header.stability": "Stability",
  "dashboard.task.start": "Start Mission",
  "dashboard.task.active": "Active",
  "dashboard.task.confirm_title": "Confirm Mission",
  "dashboard.task.confirm_body": "Duration: {{duration}} • Reward: {{reward}} ZK • Risk: {{risk}}%",
  "dashboard.no_tasks": "No missions available for your level.",

  "market.title": "Cyber-Market",
  "market.buy": "Purchase",
  "market.owned": "Owned",
  "market.insufficient_zk": "Insufficient ZK",

  "logbook.title": "Time Log",
  "logbook.empty": "No entries yet.",
  "logbook.success": "Success",
  "logbook.fail": "Failed",

  "settings.title": "Settings",
  "settings.theme": "Theme",
  "settings.theme.dark": "Dark",
  "settings.theme.light": "Light",
  "settings.language": "Language",
  "settings.language.tr": "Türkçe",
  "settings.language.en": "English",
  "settings.notifications": "Notifications",
  "settings.haptic": "Haptic Feedback",
  "settings.version": "Version",
  "settings.reset": "Reset Progress",
  "settings.reset_confirm": "All progress will be deleted. Are you sure?",

  "minigame.title": "Time Lock",
  "minigame.tap": "Tap!",
  "minigame.miss": "Missed! ({{remaining}} tries left)",
  "minigame.success": "Success! Reward collected.",
  "minigame.fail": "Mission Failed — Half Reward Given",

  "paradox.detected": "Time Paradox Detected! The Time Enforcement Agency has caught you.",

  "task.neural_hack.title": "Neural Hack",
  "task.neural_hack.description": "Infiltrate the city's neural infrastructure and steal data packets.",
  "task.data_heist.title": "Data Heist",
  "task.data_heist.description": "Copy critical files from the Megacorp database.",
  "task.ghost_protocol.title": "Ghost Protocol",
  "task.ghost_protocol.description": "Disable all security cameras without leaving a trace.",
  "task.quantum_trace.title": "Quantum Trace",
  "task.quantum_trace.description": "Decrypt quantum-encrypted messages and locate the sender.",
  "task.chrono_bomb.title": "Chrono Bomb",
  "task.chrono_bomb.description": "Plant a time-locked virus and escape before detonation.",
  "task.void_run.title": "Void Run",
  "task.void_run.description": "Data courier through the black market's most dangerous route.",

  "item.accelerator.name": "Time Accelerator",
  "item.accelerator.description": "Reduces mission duration by 10%.",
  "item.decoder.name": "AI Decoder",
  "item.decoder.description": "Widens the target arc in the mini-game.",
  "item.quantum_cell.name": "Quantum Cell",
  "item.quantum_cell.description": "Allows running 2 missions simultaneously."
}
```

## 7. Ekranlar

### 7.1 Ana Üs (DashboardScreen)
- Üst bar: `t("dashboard.header.level", { level })`, ZK miktarı, Stabilite yüzdesi (`StatBar` komponenti — düşük stabilitede kırmızıya kayan renk).
- Görev listesi: `minLevel`'i oyuncu seviyesine uygun görevler, `TaskCard` ile kart kart. Görev başlık ve açıklamaları `t(task.title)` ile çevrilsin.
- Bir görev aktifse kartın üstünde `CountdownRing`: Reanimated ile dairesel ilerleme + ortada `HH:MM:SS` geri sayım metni. Süre dolduğunda otomatik olarak `TimeLockMiniGame` modalını tetikle.
- Görev seçilince onay modalı: süre/ödül/risk özetiyle `t("dashboard.task.start")` butonu.

### 7.2 Siber-Pazar (MarketScreen)
- `shopItems.json`'dan liste, her biri için fiyat ve etki açıklaması (i18n ile).
- Yetersiz ZK'da buton devre dışı + görsel geri bildirim (kart kenarlığı kırmızı titreşim).
- Satın alındıktan sonra envanterde `t("market.owned")` rozeti.

### 7.3 Zaman Defteri (LogbookScreen)
- `logEntries`'i tarih sırasına göre ters listele (en yeni üstte).
- Her giriş: görev başlığı (i18n), sonuç (`t("logbook.success")` / `t("logbook.fail")`), kısa siberpunk anlatı metni (görev tamamlanma anında store'da otomatik üretilen 1-2 cümlelik flavour text — bu metinler de `tr.json`/`en.json` içinde tanımlansın, random seçilsin).

### 7.4 Ayarlar (SettingsScreen) — YENİ

Seksiyonlar halinde düzenlenmiş bir ekran:

#### Görünüm
- **Tema seçici:** Dark / Light arasında segmented control veya iki büyük kart (aktif olan neon kenarlıklı). Seçim anında `useSettingsStore.setTheme()` çağrılır; `ThemeContext` anında güncellenir.

#### Dil
- **Dil seçici:** Türkçe / English arasında segmented control veya kart. Seçim anında `useSettingsStore.setLanguage()` çağrılır; `i18next.changeLanguage()` tetiklenir; tüm ekran metinleri anında güncellenir.

#### Bildirimler & Titreşim
- Bildirimler toggle (haptic `expo-haptics` + i18n etiket).
- Titreşim toggle.

#### Hakkında
- Uygulama adı + sürüm (`expo-constants` ile `Constants.expoConfig.version`).

#### Tehlike Bölgesi
- **İlerlemeyi Sıfırla** butonu (kırmızı, `dangerRed`): `Alert.alert` ile `t("settings.reset_confirm")` onay dialogu — onaylanırsa `usePlayerStore` state'i tamamen sıfırla.

## 8. Çekirdek Oyun Döngüsü (useTaskTimer.ts)

1. Görev başlatıldığında `activeTask.endTime` hesaplanıp store'a yazılır; aynı anda `expo-notifications` ile `endTime` zamanına yerel bildirim planlanır (i18n: bildirim metni `language` tercihine göre TR veya EN ayarlanmalı).
2. Uygulama açıkken `setInterval` (1 sn) ile `endTime - Date.now()` yeniden hesaplanır, UI buna göre güncellenir.
3. `AppState` listener ile uygulama arka plandan öne geldiğinde de aynı hesap yeniden yapılır (interval arka planda durduğu için, foreground'a dönüşte tek seferlik kesin hesap önemli).
4. `remaining <= 0` olduğunda görev "tamamlanmaya hazır" durumuna geçer ve mini oyun tetiklenir; mini oyun bitene kadar ödül verilmez.

## 9. Mini Oyun: "Zaman Kilidi" (TimeLockMiniGame.tsx)

- Reanimated `useSharedValue` ile 0–360° arası sürekli dönen bir ibre açısı (`withRepeat(withTiming(360, {duration: X, easing: Linear}), -1)`); `X`, görevin `riskPercent`'ine göre kısalır (daha riskli görev → daha hızlı dönüş).
- Hedef bölge: dairenin üzerinde sabit, genişliği `riskPercent` arttıkça küçülen bir yay (örn. 60° - riskPercent*0.4, alt sınır ~15°).
- `react-native-gesture-handler` ile `Tap` gesture: dokunma anındaki ibre açısı hedef yay aralığında mı diye kontrol et.
- İsabet → başarı sayacı artır; ıskalama → 3 ıskalama hakkından düş.
- 3 ıskalamada görev "başarısız" sayılır: `rewardZK / 2` verilir, stabilite hafif düşer. Tamamlanırsa tam ödül + stabilite sabit kalır.
- `Yapay Zeka Dekoderi` envanterdeyse hedef yay biraz büyüsün (daha kolay).
- Tüm metinler `useTranslation()` ile çekilsin.

## 10. Hile Koruması: "Paradoks" Mekaniği (useParadoxGuard.ts)

- Store'da `lastForegroundTimestamp` tut; her foreground geçişinde:
  - `delta = Date.now() - lastForegroundTimestamp`
  - Eğer aktif bir görev varsa ve `delta`, görevin kalan süresinden **anormal derecede büyükse** (örn. görev bitmesine 10 dk varken uygulama kapatılıp 2 saat sonra açıldıysa — bu normaldir, asıl şüpheli durum `Date.now()` cihaz saatinin *mantıksız bir sıçramayla* ileri gitmesidir) ek bir kontrol ekle: cihaz saat dilimi/saat farkını izlemek için basit bir heuristik — uygulama arka plana giderken `backgroundedAt` kaydet, öne gelince hem gerçek `Date.now()` farkına hem de (mümkünse) `expo-notifications` üzerinden tetiklenmiş/tetiklenmemiş bildirim durumuna bak. Bildirim hiç ateşlenmeden görev "bitmiş" görünüyorsa bu saat oynaması şüphesi yaratır.
  - Şüpheli durumda: `applyParadoxPenalty()` çağrılır → `zk = Math.floor(zk / 2)`, `stability = 20`, `ParadoxOverlay` (kırmızı glitch/ekran titreşimi animasyonu, Reanimated ile) 1.5 sn gösterilir, metin: `t("paradox.detected")`
- Bu sistemi %100 sağlam değil, "caydırıcı ve eğlenceli" olarak tasarla — yorum satırında bunu belirt.

## 11. Geliştirme Fazları (sırayla uygula)

1. **Faz 1:** Expo + TypeScript proje iskeleti, tüm bağımlılıkların kurulumu (`i18next`, `react-i18next` dahil), `expo-dev-client` ile development build talimatları.
2. **Faz 2:** Bottom tab navigasyonu + **4 boş ekran** (Dashboard, Market, Logbook, Settings) + tema renkleri + fontlar + `ThemeContext` kurulumu.
3. **Faz 3:** `useSettingsStore` + `usePlayerStore` (MMKV persist) + `i18n/index.ts` başlatma + `tr.json`/`en.json` çevirileri + `tasks.json`/`shopItems.json` yükleme.
4. **Faz 4:** Dashboard: görev kartları, görev başlatma, `CountdownRing` ile geri sayım.
5. **Faz 5:** `useTaskTimer` + `expo-notifications` entegrasyonu (izin isteme, planlama — bildirim metni dile göre seçilsin).
6. **Faz 6:** "Zaman Kilidi" mini oyunu ve ödül tahsilatı akışı.
7. **Faz 7:** Siber-Pazar ekranı + satın alma mantığı + eşya etkilerinin store'a yansıması.
8. **Faz 8:** Zaman Defteri ekranı + otomatik log üretimi.
9. **Faz 9:** Paradoks/hile koruması.
10. **Faz 10:** **Ayarlar ekranı** — tema toggle (dark/light), dil toggle (TR/EN), bildirim & haptic togglelar, sürüm bilgisi, ilerleme sıfırlama.
11. **Faz 11:** Cila — geçiş animasyonları, haptic feedback (`expo-haptics`), boş durum (empty state) tasarımları, hata sınırları (error boundaries), tema geçişinde Reanimated fade animasyonu.

## 12. Kenar Durumları / Notlar

- Bildirim izni reddedilirse uygulama hâlâ çalışmalı; sadece in-app geri sayım üzerinden devam etsin.
- Uygulama tamamen kapatılıp (kill) tekrar açıldığında `endTime` üzerinden anlık yeniden hesap yapılmalı, kullanıcı her zaman doğru kalan süreyi görmeli.
- Kuantum Pili olmadan ikinci görev başlatma denemesi engellenmeli, kullanıcıya `t("...")` ile neden engellendiği gösterilmeli.
- Stabilite 0'a düşerse şimdilik sadece görsel uyarı yeterli; ek ceza mekaniği bu sürümün kapsamı dışında.
- Dil değiştiğinde yalnızca UI metinleri değil, planlanmış bildirimlerin içeriği de güncellenmeli — aktif görev varsa mevcut bildirimi iptal edip yeni dilde yeniden planla.
- `tasks.json` ve `shopItems.json` içindeki tüm metin alanlarını doğrudan metin değil **i18n anahtarı** olarak sakla (örn. `"title": "task.neural_hack.title"`). Bileşenler `t(item.title)` şeklinde çağırır.
- Light temada neon efektler (`shadowColor` glow) daha ince tutulsun; arka plan açık olduğundan gölge yerine `borderColor` aksan yeterli.