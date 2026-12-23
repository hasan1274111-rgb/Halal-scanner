# App Teardown — Halal Scanner: Barcode & ECode (`com.easymt.halal.scanner.food.barcode.ecode`)

**Developer:** Easy MT  
**Package:** `com.easymt.halal.scanner.food.barcode.ecode`  
**Google Play Rating / Scale:** 4.5★ (1K reviews) · 100K+ downloads · Rated for 3+ *(from Play Store listing on crawl date)*  
**Crawl Date:** December 23, 2026 (`emulator-5554` Android 16 + physical `24069RA21C` Android 17 via Wireless Debugging)  
**Visual Assets:** [gallery.html](gallery.html) · [_contact_sheet.jpg](_contact_sheet.jpg) (`#01–#28`) · [_contact_sheet_part2.jpg](_contact_sheet_part2.jpg) (`#29–#50`) · [app_details.json](app_details.json) · [crawl_report.json](crawl_report.json)

---

## 1. Technical Profile & APK Specs

| Field | Value |
| :--- | :--- |
| **Framework** | **Flutter** (single `.MainActivity` shell with clean `content-desc` accessibility labels) |
| **Version** | `3.0.29` (`versionCode: 3029`) |
| **SDK Range** | `minSdk: 32` (Android 12L) · `targetSdk: 36` (Android 16) |
| **Installed Size** | **65.08 MB** across 4 split APKs (`base.apk`: 31.29 MB, `arm64_v8a`: 33.66 MB, `en`: 0.04 MB, `xxhdpi`: 0.10 MB) |
| **ABI Note** | Ships **ARM64-only** (`split_config.arm64_v8a.apk`, no `x86_64` split) — requires binary translation on x86_64 emulators |
| **Total Permissions** | **27** (camera for scanning, fine/coarse location for Prayer Times, notifications, exact alarms, audio, biometrics, billing) |
| **Home Widgets** | None detected |
| **Key Modules / Plugins** | `flutter_local_notifications`, `firebase_messaging`, `share_plus`, Google ML Kit (barcode/OCR), `androidx.work` |

### Detected Ad, Attribution, Scanning & Billing SDKs (6)
- **Ads:** Google AdMob / GMS Ads *(much lighter ad stack than multi-mediation apps — single network + native feed ads + clean `custom-close` interstitials)*
- **Scanning / AI:** Google ML Kit (on-device barcode / ingredient OCR)
- **Attribution & Analytics:** AppsFlyer, Firebase (Analytics / FCM Messaging)
- **Monetization:** Google Play Billing (plus Amazon IAP receiver present)
- **Background Jobs:** AndroidX WorkManager + ScheduledNotificationBootReceiver

---

## 2. Onboarding, Paywall & Monetization Funnel

1. **Splash Screen:** Minimal white/cream Flutter logo splash (`حلال Halal Scan`).
2. **Onboarding Slide 1 (`screen_01`):** *Know Before You Buy* — crisp lifestyle grocery photo, **"2 million+ Verified Products"** social-proof pill, top-right **Language picker (`English`)**, and single dark CTA **`Get Started`**.
3. **Hard-Style Delayed-Close Paywall (`screen_02` & `screen_41`):** *Never second-guess what's halal* — lifestyle photo with laurel wreaths, **`4.9 · Trusted by 1M+ Users`**, 3 benefits (*Unlimited scans*, *Ad-free shopping*, *Save your halal choices*). **Two distinct offer variants captured:**
   - *Onboarding Paywall (`screen_02`):* **Yearly Plan (`BDT 2,800.00` — Best Value)** vs. **Weekly Plan (`FREE` 3-day trial, then `BDT 290.00/wk`)**.
   - *In-App `Ad Free` Pill Paywall (`screen_41`):* **Yearly Intro Offer (`BDT 150.00` for 1 Month, then `BDT 2,800.00/yr` — pre-selected!)** vs. **Monthly Plan (`FREE`)** with CTA **`Go Premium`**.
   - Top-right `×` uses a **~5-second circular countdown ring** before becoming tappable.
   - **Smart review trigger:** Entering manual barcode lookup automatically invoked Google Play's native **`InAppReviewActivity`** right after the user engaged with the scanner.
4. **Founder Letter Second-Chance Soft-Upsell (`screen_03`):** Immediately after tapping `×` on the paywall, a warm letter card appears: *"Assalamu alaikum, We built Halal Scanner so nobody has to squint at ingredient lists in the aisle... — The Halal Scanner team"* with **`Support us`** / **`Not today`**.
5. **Account Creation Prompt (`screen_04`):** *Create Account for more Benefits* (skippable via **`Skip`**; offers `Create Account` / `Login`).
6. **In-App Monetization & Retention Loops:**
   - Top-right **`Ad Free`** video/pro pill on Home, Tools, and Me.
   - Bright yellow **`Special Offer — Just for you — Claim OFFER`** banner placed on Home, Me, and **inside Product Detail pages** (A/B variant observed on physical phone `Me` tab: `"Halal Scanner — From Choice to Clarity — 3 Day Free Trial"`).
   - Inline Google AdMob native ads in Home feed (plus dismissible **`4.9+ Average Rating`** social-proof card).
   - **Account login gates** (Google SSO / Email modal sheets) triggered on **Favorites**, **My Lists**, **My Suggested Products**, **Scan History**, **Reports**, and **Notification Preferences**.

---

## 3. Complete Feature Map

### Bottom Navigation Bar (4 Tabs + Center Floating Scan FAB)
1. **Home (`screen_05` – `screen_09`)** — Search products bar + quick-try chips (`Nestle KitKat`, `Hershey's Bar`, `Malt-O-Meal`), Favorites heart shortcut, **Scan Product** 3-way launcher (`Barcode`, `Ingredients`, `Type barcode`), Special Offer banner, **Trending Products** (`See All` with live scan counts & Halal/Haram badges), inline native ad, **Ingredients / E-Codes** preview (`E231`, `E233`, `E950`, `E260`), and `4.9+` rating card.
2. **Tools — Islamic Tools Hub (`screen_18` – `screen_20`)** — Hero prayer countdown (`6h 01m`, Sunrise/Sunset, Hijri date, city selector **`Set your city`** modal) + 6 Islamic utility tiles: **Prayer Times**, **Qibla** *(excluded from emulator crawl)*, **Tasbih**, **Islamic Calendar**, **Allah Names**, **Dua**.
3. **Center Floating Scan Button (`screen_10` – `screen_12`)** — Fullscreen camera scanner with top toggle (**Barcode** | **Ingredients**), flashlight icon, gallery image picker, and bottom **`Enter barcode manually`** bottom sheet.
4. **My Lists (`screen_21` – `screen_22`)** — Custom halal shopping/product lists (empty state CTA **`Create New List`** → login gate).
5. **Me — Profile & Settings (`screen_24` – `screen_26`)** — *Sign in to sync* banner, Special Offer banner, **Your Activity** (*Favorites*, *My Suggested Products*, *Scan History*, *Reports*), **Settings** (*Language*, *Notification Preferences*, *Change Password*).

### Product & Additive Intelligence (`screen_13` – `screen_17`)
- **Product Detail (Halal & Haram):** Large product photo, status badge (**Halal Suitable** green / **Haram** red), scan count, **Overview** | **Ingredients (N)** tabs, Barcode, Category, Manufactured In, Sold In countries, Last Review Date, **Why This Rating?** (*Not accurate?* feedback link), and **Halal Alternatives** carousel (e.g., *Cream Crackers* for LU Prince, *Toblerone* for Pringles — note: questionable real-world alternative recommendation algorithm!).
- **Ingredient / E-Code Detail (`screen_17`):** Code badge (`E231`), chemical name (`2-hydroxybiphenyl`), Halal verdict chip, detailed multi-paragraph health/usage **Description**, and **Uses** list (*Preservative*).

---

## 4. Key UX & Competitive Insights (vs. *Islamic Habit Tracker*)

| Dimension | Halal Scanner (`Easy MT`) | Islamic Habit Tracker (`Mortys Games`) |
| :--- | :--- | :--- |
| **Visual Cohesion** | **Excellent** — unified warm cream/brown/green palette across every single screen | Mixed — 3 unrelated themes across modules |
| **App Size** | **65.08 MB** (Flutter) | 126.72 MB (native split) |
| **Ad Experience** | **Much cleaner** — AdMob only, instant `custom-close` interstitials, subtle native cards | Very aggressive — 6 ad SDKs, AppLovin MAX 10–30s unclosable test ads |
| **Paywall Polish** | **Best-in-class** — delayed `×` countdown ring + warm `"Assalamu alaikum"` Founder Letter second-chance dialog | Standard 3-tier paywall + cyan Rate modal |
| **Weaknesses / Opportunities** | - **Social-proof mismatch** (paywall claims **`4.9 · Trusted by 1M+ Users`**, Play Store shows **`4.5★ · 100K+`**)<br>- **Login wall friction** on local utilities (*Favorites*, *History*, *Lists*)<br>- **Minor data & copy quirks** (*E231* synthetic pesticide marked Halal; *Toblerone* suggested as Pringles alternative; typo **`"Milk Protien"`** in LU Prince ingredients `screen_35`)<br>- **ARM64-only APK** (no `x86_64` build) | Heavy ads, offline crashes (Pixabay wallpapers), copy typos |

---

## 5. Complete Verified Screen Inventory (50 Screens)

| # | Screen | Category | Navigation Path | File |
| :--- | :--- | :--- | :--- | :--- |
| 01 | Onboarding — Know Before You Buy | Funnel | first launch | [screen_01.png](screen_01.png) |
| 02 | Paywall — Yearly & Weekly Trial | Funnel | Get Started | [screen_02.png](screen_02.png) |
| 03 | Founder Letter Soft-Upsell Dialog | Funnel | Paywall → close (`×`) | [screen_03.png](screen_03.png) |
| 04 | Create Account Prompt | Funnel | Not today | [screen_04.png](screen_04.png) |
| 05 | Home — Main Dashboard | Home & Discovery | Skip / Home tab | [screen_05.png](screen_05.png) |
| 06 | Home — Scrolled (E-Codes & 4.9+ Rating) | Home & Discovery | Home → scroll | [screen_06.png](screen_06.png) |
| 07 | Search Products & Quick Chips | Home & Discovery | Home → Search | [screen_07.png](screen_07.png) |
| 08 | Trending Products — Full List (Top) | Home & Discovery | Home → See All | [screen_08.png](screen_08.png) |
| 09 | Trending Products — Full List (Scrolled) | Home & Discovery | Trending → scroll | [screen_09.png](screen_09.png) |
| 10 | Scanner — Barcode Mode | Scanners | Center Scan FAB | [screen_10.png](screen_10.png) |
| 11 | Scanner — Ingredients Mode | Scanners | Home → Ingredients | [screen_11.png](screen_11.png) |
| 12 | Manual Barcode Entry Modal | Scanners | Home → Type barcode | [screen_12.png](screen_12.png) |
| 13 | Product Detail — Halal (LU Prince) | Products & E-Codes | Home → LU Prince | [screen_13.png](screen_13.png) |
| 14 | Product Detail — Halal Breakdown & Alts | Products & E-Codes | LU Prince → scroll | [screen_14.png](screen_14.png) |
| 15 | Product Detail — Haram (Pringles) | Products & E-Codes | Home → Pringles | [screen_15.png](screen_15.png) |
| 16 | Product Detail — Haram Breakdown & Alts | Products & E-Codes | Pringles → scroll | [screen_16.png](screen_16.png) |
| 17 | Ingredient / E-Code Detail (E231) | Products & E-Codes | Home → E231 | [screen_17.png](screen_17.png) |
| 18 | Islamic Tools Hub | Islamic Tools | Bottom nav: Tools | [screen_18.png](screen_18.png) |
| 19 | Prayer Times — Full Schedule | Islamic Tools | Tools → Prayer Times | [screen_19.png](screen_19.png) |
| 20 | Set Your City Modal | Islamic Tools | Tools → City pill | [screen_20.png](screen_20.png) |
| 21 | My Lists — Empty State | Lists & Account | Bottom nav: My Lists | [screen_21.png](screen_21.png) |
| 22 | My Lists — Login Gate | Lists & Account | My Lists → Create New List | [screen_22.png](screen_22.png) |
| 23 | Favorites — Login Gate | Lists & Account | Home → Heart icon | [screen_23.png](screen_23.png) |
| 24 | Me — Profile & Settings | Lists & Account | Bottom nav: Me | [screen_24.png](screen_24.png) |
| 25 | Change Language Selector | Lists & Account | Me → Language | [screen_25.png](screen_25.png) |
| 26 | Scan History — Login Gate | Lists & Account | Me → Scan History | [screen_26.png](screen_26.png) |
| 27 | E-Codes Catalog (Halal & Mushbooh) | Products & E-Codes | Home → Ingredients See All | [screen_27.png](screen_27.png) |
| 28 | Tasbih Counter | Islamic Tools | Tools → Tasbih | [screen_28.png](screen_28.png) |
| 29 | Islamic Calendar (Dual Hijri) | Islamic Tools | Tools → Islamic Calendar | [screen_29.png](screen_29.png) |
| 30 | 99 Names of Allah (Audio Grid) | Islamic Tools | Tools → Allah Names | [screen_30.png](screen_30.png) |
| 31 | Duas Hub (Daily Life & Azkar) | Islamic Tools | Tools → Dua | [screen_31.png](screen_31.png) |
| 32 | Dua Detail — For Thanking Allah | Islamic Tools | Dua → Dua of the Day | [screen_32.png](screen_32.png) |
| 33 | Pringles — Ingredients Tab (Caseinate Haram) | Products & E-Codes | Pringles → Ingredients (29) | [screen_33.png](screen_33.png) |
| 34 | Pringles — Ingredients Scrolled (Mushbooh) | Products & E-Codes | Pringles Ingredients → scroll | [screen_34.png](screen_34.png) |
| 35 | LU Prince — Ingredients Tab (17 Items) | Products & E-Codes | LU Prince → Ingredients (17) | [screen_35.png](screen_35.png) |
| 36 | Search — Live Results (Nestle KitKat) | Home & Discovery | Search → Nestle KitKat | [screen_36.png](screen_36.png) |
| 37 | Prayer Settings (Calc Method & Asr) | Islamic Tools | Prayer Times → `...` | [screen_37.png](screen_37.png) |
| 38 | Islamic Calendar — Hijri Date Adjustment | Islamic Tools | Calendar → `...` | [screen_38.png](screen_38.png) |
| 39 | Dua Category List (With Audio Players) | Islamic Tools | Duas → category | [screen_39.png](screen_39.png) |
| 40 | Me Tab — Intro Trial Banner Variant | Lists & Account | Me tab (phone A/B variant) | [screen_40.png](screen_40.png) |
| 41 | Ad Free Paywall (BDT 150/1st mo → Yearly) | Funnel | Home → Ad Free pill | [screen_41.png](screen_41.png) |
| 42 | Ingredient Detail — Haram (Caseinate) | Products & E-Codes | Pringles → Ingredients → Caseinate | [screen_42.png](screen_42.png) |
| 43 | Product Detail — More Menu (`...`) | Products & E-Codes | Pringles → top-right `...` | [screen_43.png](screen_43.png) |
| 44 | Report Issue — Login Gate Modal | Products & E-Codes | Pringles Overview → Not accurate? | [screen_44.png](screen_44.png) |
| 45 | Search — Filter Sheet (Category/Brand/Country) | Home & Discovery | Search KitKat → Filters | [screen_45.png](screen_45.png) |
| 46 | Prayer Settings — Calculation Method Picker | Islamic Tools | Prayer Settings → Calculation method | [screen_46.png](screen_46.png) |
| 47 | Prayer Settings — Adjust Prayer Times | Islamic Tools | Prayer Settings → Adjust Prayer Times | [screen_47.png](screen_47.png) |
| 48 | Islamic Calendar — Hijri Date Adjustment Modal | Islamic Tools | Calendar Settings → Hijri Date Adjustment | [screen_48.png](screen_48.png) |
| 49 | 99 Names of Allah — Detail (`#1` Ar-Rahman) | Islamic Tools | Allah Names → Ar-Rahman | [screen_49.png](screen_49.png) |
| 50 | Duas — Saved Duas (Empty State) | Islamic Tools | Dua → top-right Bookmark | [screen_50.png](screen_50.png) |

### Additional Micro-Feature Findings (Final Sweep)
- **Ingredient Detail (Haram):** `Caseinate` shows a red tinted icon badge, concise reason (*"Derived from milk, can be animal-based."*), and usage list (*"protein supplement in foods"*).
- **Product Overflow Menu & Reporting:** Top-right `...` exposes `Share Product`, `Add to Halal Lists`, and `Report Product`. Reporting an inaccurate rating requires login (`Continue with Google` / `Use email instead`).
- **Search Filtering:** Bottom sheet supports filtering by **Category**, **Brand name**, and **Country of Origin** with a reset icon and `Apply Filter` CTA.
- **Prayer & Calendar Customization:** Includes searchable calculation method picker (defaulting to *Automatic / Muslim World League*), per-prayer minute offset steppers (`Fajr` through `Isha`), and manual Hijri date adjustment (`-2` to `+2` days).
- **99 Names of Allah & Saved Duas:** Each Name opens a full card with Arabic calligraphy, audio player, Quran/Hadith mentions, `Previous`/`Next` navigation, and Share; Duas includes a dedicated *Saved Duas* bookmark screen with search.

### Intentionally Skipped / Account-Gated Only
- **Qibla Compass:** Intentionally excluded per earlier request (and gated behind a paywall prompt during the prior run; final sweep reached the 4-minute cap right before retrying it).
- **Live Camera Scan Result:** Requires pointing a physical camera at a real product barcode or label.
- **Account-Only Views:** *Favorites*, *My Lists*, *Scan History*, *My Suggested Products*, *Reports*, *Notification Preferences*, and *Change Password* require signing in with Google/Email (all login gate modals are already captured).
- **Minor Popups Not Opened:** *Tasbih* preset dropdown / edit-target dialog / `...` menu, Home top-left 4-dot icon (gated behind paywall), and *Mushbooh `E472A`* detail card (every core screen, status verdict `Halal`/`Mushbooh`/`Haram`/`Unknown`, and module is covered!).
