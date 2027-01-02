# Individual project: Energy Tracker

## Description:

**Energy Tracker** is a full-stack web application and Telegram bot ecosystem for tracking power outage schedules across 22 grid regions and distribution operators in Ukraine (powered by an extensible multi-provider architecture). The platform provides a responsive interface for monitoring real-time electricity status, viewing hourly schedules for Today and Tomorrow, exporting full-resolution schedule tables to PNG, and receiving instant, spam-free Telegram notifications synchronized with the web app.

![Homepage](./img/readme/home-page.png)

## Features:

1. **Header, Multi-Region Switcher, Localization & Theme Management:**

- **Extensible Multi-Region Selector (`RegionSelector`):** instant switching across 22 connected Ukrainian regions with varying grid structures (e.g., `12` to `60+` queues across DTEK, Mykolaivoblenergo, and other regional operators), persisted in `LocalStorage` and synchronized with the Telegram bot.
- Instant trilingual switching (`EN`, `UA`, `RU`) that updates the web UI, date/time localization, and the user's preferred language in the Telegram bot.
- Smart theme engine with two custom toggles (`BaseToggle`):
  - **Auto by time:** automatically switches to light mode (`07:00–19:59` Kyiv time) and dark mode (`20:00–06:59` Kyiv time), locking the manual switch while active.
  - **Dark theme:** manual theme override when auto mode is disabled.
- Responsive mobile drawer/settings menu (`MobileSettingsMenu`) for compact screens.

![Header](./img/readme/header.png)

![Mobile-menu](./img/readme/mobile-menu.png)

![Select-region](./img/readme/select-region.png)

![Theme-menu](./img/readme/theme-menu.png)

2. **Status Bar, Grid Alert Banners & Today/Tomorrow Selector:**

- Live Kyiv clock with automatic locale formatting and schedule update timestamp.
- Fault-tolerant data status indicator (green badge for live data, amber warning badge with a manual refresh button `↻` if cached fallback data is displayed).
- Custom **Today / Tomorrow** dropdown selector (`StatusBar`): automatically activates when the regional grid operator publishes tomorrow's schedule, allowing seamless switching between days.
- **Grid Status Banners (`ScheduleAlertBanner`):** automatically surfaces color-coded alerts when regional operators introduce emergency outages (`mode === "emergency"`), lift scheduled restrictions (`mode === "no_outages"`), or attach official grid notices.

![Status-bar](./img/readme/status-bar.png)

![Status-banner-emergency](./img/readme/status-banner-emergency.png)

![Status-banner-no-outages](./img/readme/status-banner-no-outages.png)

3. **Adaptive Group Selector & Personal "My Group" Card:**

- Dynamic queue selection tailored to any active region (`12` to `60+` queues) with natural numeric sorting, saved locally in `LocalStorage`.
- **Smart Search & Collapsible Grid:** for large regions with dense queue grids (e.g., Kyiv with `60` queues), automatically provides instant queue filtering by number and a collapsible button (`Show all / Collapse`) while pinning the selected queue to the top.
- Dynamic reference link to the official portal of the selected region's distribution system operator for address-based queue lookup.
- **My Group Card:** displays the real-time power status badge (on Today's tab), exact merged outage intervals (e.g., `09:00–12:30`), and a responsive 24-hour timeline (compact 6×4 grid on mobile, full horizontal table on desktop).

![Select-group](./img/readme/select-group.png)

![My-group](./img/readme/my-group.png)

4. **All Groups Schedule Table, PNG Export, Mobile Pagination & Interactive Crosshair:**

- Comprehensive 24-hour matrix across all regional queues with adaptive layouts (transposed compact grid on mobile, sticky-column horizontal table on desktop).
- **One-Click PNG Schedule Export (`DownloadScheduleButton` & `exportSchedulePng`):** renders a crisp, high-DPI (`2x`) full-width desktop schedule card with rounded corners, theme adaptation (Light/Dark), header metadata, and legend using native HTML5 Canvas — with built-in **Web Share API** support on iOS and Android for instant saving to Photos or sharing in messengers.
- **Mobile Pagination Tabs:** when a region has more than `12` queues, automatically splits mobile columns into clean tabs of `12` queues (`1.1–12.1`, etc.) and auto-focuses the tab containing the user's selected queue.
- Automatic emerald highlight for the selected queue and current hour on Today's schedule (automatically cleared when viewing Tomorrow's schedule).
- **Interactive Crosshair Guide Lines:** clicking any cell highlights the corresponding row and column borders (`#059669`) along with axis headers for effortless reading; clicking again, clicking the corner cell, or clicking outside the table clears the selection.

![All-groups](./img/readme/all-groups.png)

5. **Telegram Bot, Smart Subscription State, Admin Tools & Cloud Sync:**

- Multi-group subscription selector with instant search and collapsible list for large regions, allowing users to track multiple locations (e.g., home and office) simultaneously.
- **Smart Subscribe / Unsubscribe Button (`TelegramNotifications`):** automatically compares the user's currently selected region and queues against their active `Firestore` subscription (`isCurrentSelectionSubscribed`), switching the action button to a rose **Unsubscribe from updates** state when settings match.
- Passwordless two-way linking via a unique browser `linkToken` stored in `LocalStorage` and synced with `Cloud Firestore` (`/api/subscription`).
- **Scalable Diff-Based Broadcasting (`/api/cron/broadcast`):** compares schedule signatures (`lastSentSignature`) per region and subscribed queues for both Today and Tomorrow, sending alerts in parallel batches (`Promise.allSettled`) with `Firestore` batch writes only when actual changes occur and respecting quiet hours (`00:00–08:00` Kyiv time).
- **Message Length Protection & Keyboard Pagination:** automatically paginates inline group keyboards (`18` buttons per page with `◀️ / ▶️` controls) for large regions and splits/summarizes messages exceeding Telegram's `4096`-character limit.
- Interactive Telegram bot commands (`/webhook`):
  - `/status` — current schedule summary for Today (and Tomorrow, if published).
  - `/region` — compact 2-column regional switcher synced back to the website.
  - `/groups` — paginated multi-select inline keyboard with live checkmarks (`✔️`), clear button, and text input support (e.g., `4.1 4.2`).
  - `/lang` — inline language switcher (`Українська`, `English`, `Русский`) synced back to the website.
  - `/stop` — pause notifications at any time with a one-tap resume button.
- **Lightweight Admin Commands (`telegramAdmin`):** environment-restricted (`TELEGRAM_ADMIN_IDS`) commands `/admin`, `/users` (subscriber stats and per-region/group lists), and `/send` (broadcasts by `all`, `<region>`, `<region> <group>`, or direct `chatId`).

![Telegram-block](./img/readme/telegram-block.png)

![Telegram-bot](./img/readme/telegram-bot.png)

## Color Coding:

- **Hourly Power Status (`ScheduleCell` & `ScheduleLegend`):**
  - Gold / Yellow (`#C9A227`) — power is on (`yes`)
  - Dark Slate (`#1E293B`) — no power for the full hour (`no`)
  - Left Half Dark / Right Half Gold — no power for the first 30 minutes (`first`)
  - Left Half Gold / Right Half Dark — no power for the second 30 minutes (`second`)
  - Diagonal Grey Hatch with Solid Border — schedule inactive during emergency outages or unrestricted periods (`inactive`)
- **Table & Status Indicators:**
  - Emerald — active hour, selected queue, live data status, and interactive crosshair guide lines
  - Amber — stale cached data fallback and error retry button
  - Rose — emergency outages banner, active unsubscribe action button, or inactive toggle state

## Implementation Stages:

1. **UI/UX Design:**

- Designing a clean, high-contrast card layout with full Light and Dark theme support (`Tailwind CSS`).
- Building responsive data tables tailored for both mobile viewports (with 12-column pagination and zero horizontal scroll) and wide desktop monitors.
- Creating reusable interactive controls (`BaseToggle`, `RegionSelector`, `DownloadScheduleButton`, custom Today/Tomorrow dropdown, interactive crosshair table).

2. **Frontend & Server Development:**

- Building full-stack architecture on `Nuxt 4` (`Vue 3` Composition API & `Nitro` server routes).
- Implementing a zero-dependency HTML5 Canvas PNG exporter (`exportSchedulePng.ts`) with Web Share API integration for mobile devices.
- Implementing a modular multi-provider schedule engine (`outageDataUa.ts`, `yasnoApi.ts`, `oeOutageData.ts`, `uaPowerOutagesMonitor.ts`) with feature-flag region toggling (`enabled`), natural queue sorting, and per-region server-side caching (`schedule.get.ts`) for Today and Tomorrow.
- Integrating `Firebase Admin SDK` (`Cloud Firestore`) for multi-region subscriber management, language sync, and signature-based change detection.
- Developing a modular `Telegram Bot API` webhook (`telegramCommands.ts`, `telegramCallbacks.ts`, `telegramKeyboards.ts`, `telegramAdmin.ts`) with paginated keyboards, message chunking protection, admin broadcasts, and a parallelized cron broadcaster with quiet hours support.

3. **Testing:**

- Testing responsive table layouts, mobile pagination, queue search, PNG canvas export across desktop and mobile browsers (iOS Safari / Android Chrome), theme scheduling, and `LocalStorage` persistence.
- Verifying two-way synchronization between web controls and Telegram inline keyboards (`/region`, `/groups`, `/lang`).
- Validating cron deduplication signatures, parallel batch writes, quiet hours logic, admin broadcast filters, and Telegram message length safeguards.

4. **Deployment & Maintenance:**

- Deploying to `Vercel` with automated periodic checks via `cron-job.org`.
- Modular region onboarding via standalone configuration modules (`shared/utils/regions/`), allowing rapid expansion to additional Ukrainian oblasts without modifying core UI or bot logic.

## Benefits of Use:

- Unified coverage across 22 Ukrainian regions and grid operators with automatic adaptation to any number of queues and easy expansion to new oblasts.
- Instant visibility of current power status and exact outage intervals without digging through raw tables.
- One-click export of clean, full-width schedule images for sharing in family or neighborhood chats on any device.
- Support for both Today and Tomorrow schedules as soon as regional operators publish updates.
- Zero-spam Telegram alerts triggered strictly on schedule changes or new-day updates, respecting night quiet hours (`00:00–08:00`).
- Seamless two-way synchronization between the website and Telegram bot without registration or passwords.
- Full trilingual interface (`EN` / `UA` / `RU`) and automatic day/night theme switching.
- Interactive crosshair guide lines and mobile pagination for fast reading of dense 24-hour schedules on any screen size.

## Technologies Used:

1. **Programming Languages:**

- `TypeScript`
- `JavaScript`

2. **Frameworks & Libraries:**

- `Nuxt 4` (Full-stack framework & `Nitro` server engine)
- `Vue.js 3` (Composition API, `useState`)
- `Tailwind CSS` (Class-based dark mode & responsive utilities)

3. **Database & Storage:**

- `Firebase Admin SDK` (`Cloud Firestore` with batch writes)
- `LocalStorage` (Client-side preferences, active region, selected queue, and `linkToken`)

4. **API Integrations & Browser APIs:**

- `Telegram Bot API` (Webhooks, paginated inline keyboards, message markup editing)
- `Multi-Provider Outage Data Feeds` (`outage-data-ua`, `YASNO API`, `OE_OUTAGE_DATA`, `UA-power-outages-monitor` with per-region fallback caching)
- `HTML5 Canvas API & Web Share API` (Client-side high-DPI PNG schedule generation and native mobile sharing)

5. **Security & Automation:**

- `HTTPS`
- Token-authorized Cron endpoint (`CRON_SECRET` / Bearer header) & ID-restricted admin commands (`TELEGRAM_ADMIN_IDS`)
- `cron-job.org` (Scheduled background checks)

6. **Adaptability:**

- `CSS Grid` & `Flexbox`
- Dual-layout responsive tables (`xl` breakpoint adaptation with mobile tab pagination)
- Custom theme-aware UI components

---

Energy Tracker provides a reliable, fast, and user-friendly way to stay informed about electricity schedules across Ukraine. Combining an adaptive web dashboard with an intelligent, two-way synchronized Telegram bot ensures effortless tracking across all devices.
