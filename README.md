# Individual project: Energy Tracker

## Description:

**Energy Tracker** is a full-stack web application and Telegram bot ecosystem for tracking power outage schedules across four major DTEK grid regions in Ukraine (**Odesa & Odesa region**, **Kyiv**, **Kyiv region**, and **Dnipropetrovsk region**) [0.1.10]. The platform provides a responsive interface for monitoring real-time electricity status, viewing hourly schedules for Today and Tomorrow, and receiving instant, spam-free Telegram notifications synchronized with the web app [0.1.10].

![Homepage](./img/readme/home-page.png)

## Features:

1. **Header, Multi-Region Switcher, Localization & Theme Management:**

- **Multi-Region DTEK Selector (`RegionSelector`):** instant switching between **Odesa & Region** (`12` queues), **Kyiv** (`60` queues), **Kyiv Region** (`12` queues), and **Dnipropetrovsk Region** (`18` queues), persisted in `LocalStorage` and synchronized with the Telegram bot.
- Instant trilingual switching (`EN`, `UA`, `RU`) that updates the web UI, date/time localization, and the user's preferred language in the Telegram bot [0.1.10].
- Smart theme engine with two custom toggles (`BaseToggle`) [0.1.10]:
  - **Auto by time:** automatically switches to light mode (`07:00–19:59` Kyiv time) and dark mode (`20:00–06:59` Kyiv time), locking the manual switch while active [0.1.10].
  - **Dark theme:** manual theme override when auto mode is disabled [0.1.10].
- Responsive mobile drawer/settings menu (`MobileSettingsMenu`) for compact screens [0.1.10].

![Header](./img/readme/header.png)

![Mobile-menu](./img/readme/mobile-menu.png)

![Select-region](./img/readme/select-region.png)

![Theme-menu](./img/readme/theme-menu.png)

2. **Status Bar, Grid Alert Banners & Today/Tomorrow Selector:**

- Live Kyiv clock with automatic locale formatting and DTEK data update timestamp [0.1.10].
- Fault-tolerant data status indicator (green badge for live data, amber warning badge with a manual refresh button `↻` if cached fallback data is displayed) [0.1.10].
- Custom **Today / Tomorrow** dropdown selector (`StatusBar`): automatically activates when DTEK publishes tomorrow's schedule, allowing seamless switching between days [0.1.10].
- **Grid Status Banners (`ScheduleStatusBanner`):** automatically surfaces color-coded alerts when DTEK introduces emergency outages (`mode === "emergency"`), lifts scheduled restrictions (`mode === "no_outages"`), or attaches official grid notices.

![Status-bar](./img/readme/status-bar.png)

![Status-banner-emergency](./img/readme/status-banner-emergency.png)

3. **Adaptive Group Selector & Personal "My Group" Card:**

- Dynamic queue selection tailored to the active region (`12` to `60+` queues) with natural numeric sorting, saved locally in `LocalStorage` [0.1.10].
- **Smart Search & Collapsible Grid:** for large regions like Kyiv (`60` queues), automatically provides instant queue filtering by number and a collapsible button (`Show all / Collapse`) while pinning the selected queue to the top.
- Direct reference link to the official regional DTEK portal for address-based queue lookup [0.1.10].
- **My Group Card:** displays the real-time power status badge (on Today's tab), exact merged outage intervals (e.g., `09:00–12:30`), and a responsive 24-hour timeline (compact 6×4 grid on mobile, full horizontal table on desktop) [0.1.10].

![Select-group](./img/readme/select-group.png)

![My-group](./img/readme/my-group.png)

4. **All Groups Schedule Table, Mobile Pagination & Interactive Crosshair:**

- Comprehensive 24-hour matrix across all regional queues with adaptive layouts (transposed compact grid on mobile, sticky-column horizontal table on desktop) [0.1.10].
- **Mobile Pagination Tabs:** when a region has more than `12` queues (such as Dnipropetrovsk or Kyiv), automatically splits mobile columns into clean tabs of `12` queues (`1.1–12.1`, etc.) and auto-focuses the tab containing the user's selected queue.
- Automatic emerald highlight for the selected queue and current hour on Today's schedule (automatically cleared when viewing Tomorrow's schedule) [0.1.10].
- **Interactive Crosshair Guide Lines:** clicking any cell highlights the corresponding row and column borders (`#059669`) along with axis headers for effortless reading; clicking again, clicking the corner cell, or clicking outside the table clears the selection [0.1.10].

![All-groups](./img/readme/all-groups.png)

5. **Telegram Bot & Two-Way Cloud Synchronization:**

- Multi-group subscription selector with instant search and collapsible list for large regions, allowing users to track multiple locations (e.g., home and office) simultaneously [0.1.10].
- Passwordless two-way linking via a unique browser `linkToken` stored in `LocalStorage` and synced with `Cloud Firestore` (`/api/subscription`) [0.1.10].
- Smart diff-based broadcasting (`/api/cron/broadcast`): compares schedule signatures (`lastSentSignature`) per region and subscribed queues for both Today and Tomorrow, sending alerts only when actual changes occur and respecting quiet hours (`00:00–08:00` Kyiv time) [0.1.10].
- **Message Length Protection & Keyboard Pagination:** automatically paginates inline group keyboards (`18` buttons per page with `◀️ / ▶️` controls) for large regions and splits/summarizes messages exceeding Telegram's `4096`-character limit.
- Interactive Telegram bot commands (`/webhook`) [0.1.10]:
  - `/status` — current schedule summary for Today (and Tomorrow, if published) [0.1.10].
  - `/region` — interactive regional DTEK switcher synced back to the website.
  - `/groups` — paginated multi-select inline keyboard with live checkmarks (`✅`), clear button, and text input support (e.g., `4.1 4.2`) [0.1.10].
  - `/lang` — inline language switcher (`Українська`, `English`, `Русский`) synced back to the website [0.1.10].
  - `/stop` — pause notifications at any time with a one-tap resume button [0.1.10].

![Telegram-block](./img/readme/telegram-block.png)

![Telegram-bot](./img/readme/telegram-bot.png)

## Color Coding:

- **Hourly Power Status (`ScheduleCell` & `ScheduleLegend`):**
  - Amber (`#F59E0B`) — power is on (`yes`) [0.1.10]
  - Dark Slate (`#1E293B`) — no power for the full hour (`no`) [0.1.10]
  - Left Half Dark / Right Half Amber — no power for the first 30 minutes (`first`) [0.1.10]
  - Left Half Amber / Right Half Dark — no power for the second 30 minutes (`second`) [0.1.10]
  - Diagonal Grey Hatch with Solid Border — schedule inactive during emergency outages or unrestricted periods (`inactive`)
- **Table & Status Indicators:**
  - Emerald — active hour, selected queue, live data status, and interactive crosshair guide lines [0.1.10]
  - Amber — stale cached data fallback or power-on indicator [0.1.10]
  - Rose — emergency outages banner or inactive toggle state [0.1.10]

## Implementation Stages:

1. **UI/UX Design:**

- Designing a clean, high-contrast card layout with full Light and Dark theme support (`Tailwind CSS`) [0.1.10].
- Building responsive data tables tailored for both mobile viewports (with 12-column pagination and zero horizontal scroll) and wide desktop monitors [0.1.10].
- Creating reusable interactive controls (`BaseToggle`, `RegionSelector`, custom Today/Tomorrow dropdown, interactive crosshair table) [0.1.10].

2. **Frontend & Server Development:**

- Building full-stack architecture on `Nuxt 4` (`Vue 3` Composition API & `Nitro` server routes) [0.1.10].
- Implementing resilient multi-region DTEK schedule parsing (`dtekSchedule.ts`) with natural queue sorting and server-side caching (`schedule.get.ts`) for Today and Tomorrow [0.1.10].
- Integrating `Firebase Admin SDK` (`Cloud Firestore`) for multi-region subscriber management, language sync, and signature-based change detection [0.1.10].
- Developing the `Telegram Bot API` webhook with paginated keyboards, message chunking protection, and a scheduled cron broadcaster with quiet hours support [0.1.10].

3. **Testing:**

- Testing responsive table layouts, mobile pagination, queue search, theme scheduling, and `LocalStorage` persistence across desktop and mobile browsers [0.1.10].
- Verifying two-way synchronization between web controls and Telegram inline keyboards (`/region`, `/groups`, `/lang`) [0.1.10].
- Validating cron deduplication signatures, quiet hours logic, and Telegram message length safeguards [0.1.10].

4. **Deployment & Maintenance:**

- Deploying to `Vercel` with automated periodic checks via `cron-job.org` [0.1.10].
- Continuous updates for multi-region grid handling, emergency mode visualization, and user experience refinements [0.1.10].

## Benefits of Use:

- Unified coverage across four major DTEK regions (**Odesa & Region**, **Kyiv**, **Kyiv Region**, **Dnipropetrovsk Region**) with automatic adaptation to any number of queues.
- Instant visibility of current power status and exact outage intervals without digging through raw tables [0.1.10].
- Support for both Today and Tomorrow schedules as soon as DTEK publishes updates [0.1.10].
- Zero-spam Telegram alerts triggered strictly on schedule changes or new-day updates, respecting night quiet hours (`00:00–08:00`) [0.1.10].
- Seamless two-way synchronization between the website and Telegram bot without registration or passwords [0.1.10].
- Full trilingual interface (`EN` / `UA` / `RU`) and automatic day/night theme switching [0.1.10].
- Interactive crosshair guide lines and mobile pagination for fast reading of dense 24-hour schedules on any screen size [0.1.10].

## Technologies Used:

1. **Programming Languages:**

- `TypeScript` [0.1.10]
- `JavaScript` [0.1.10]

2. **Frameworks & Libraries:**

- `Nuxt 4` (Full-stack framework & `Nitro` server engine) [0.1.10]
- `Vue.js 3` (Composition API, `useState`) [0.1.10]
- `Tailwind CSS` (Class-based dark mode & responsive utilities) [0.1.10]

3. **Database & Storage:**

- `Firebase Admin SDK` (`Cloud Firestore`) [0.1.10]
- `LocalStorage` (Client-side preferences, active region, selected queue, and `linkToken`) [0.1.10]

4. **API Integrations:**

- `Telegram Bot API` (Webhooks, paginated inline keyboards, message markup editing) [0.1.10]
- `DTEK Outage Data Feeds` (Multi-region JSON/schedule parsing with fallback caching) [0.1.10]

5. **Security & Automation:**

- `HTTPS` [0.1.10]
- Token-authorized Cron endpoint (`CRON_SECRET` / Bearer header) [0.1.10]
- `cron-job.org` (Scheduled background checks) [0.1.10]

6. **Adaptability:**

- `CSS Grid` & `Flexbox` [0.1.10]
- Dual-layout responsive tables (`xl` breakpoint adaptation with mobile tab pagination) [0.1.10]
- Custom theme-aware UI components [0.1.10]

---

Energy Tracker provides a reliable, fast, and user-friendly way to stay informed about electricity schedules across DTEK regions [0.1.10]. Combining an adaptive web dashboard with an intelligent, two-way synchronized Telegram bot ensures effortless tracking across all devices [0.1.10].
