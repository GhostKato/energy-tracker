# Individual project: Energy Tracker

## Description:

**Energy Tracker** is a web application and Telegram bot ecosystem for tracking power outage schedules (Odesa region, DTEK). The platform provides a clean interface for monitoring real-time electricity status, viewing hourly schedules for today and tomorrow, and receiving instant, spam-free Telegram notifications synchronized with the web app.

![Homepage](./img/readme/home-page.png)

## Features:

1. **Header, Localization & Theme Management:**

- Instant language switching (`EN`, `UA`, `RU`) that updates both the web UI, date/time localization, and the user's preferred language in the Telegram bot.
- Smart theme engine with two custom toggles (`BaseToggle`):
  - **Auto by time:** automatically switches to light mode (`07:00–19:59` Kyiv time) and dark mode (`20:00–06:59` Kyiv time), locking the manual switch while active.
  - **Dark theme:** manual theme override when auto mode is disabled.
- Responsive mobile settings menu (`MobileSettingsMenu`) for compact screens.

![Header](./img/readme/header.png)

![Theme-menu](./img/readme/theme-menu.png)

2. **Status Bar & Today/Tomorrow Selector:**

- Live Kyiv clock with automatic locale formatting and DTEK data update timestamp.
- Fault-tolerant data status indicator (green badge for live data, amber warning badge with a manual refresh button `↻` if cached fallback data is displayed).
- Custom **Today / Tomorrow** dropdown selector (`StatusBar`): automatically activates when DTEK publishes tomorrow's schedule, allowing seamless switching between days.

![Status-bar](./img/readme/status-bar.png)

3. **Group Selector & Personal "My Group" Card:**

- Quick selection of any of the 12 DTEK queues (`1.1`–`6.2`) for personalized page display, saved locally in `LocalStorage`.
- Direct reference link to the official DTEK Odesa Grids portal for address-based queue lookup.
- **My Group Card:** displays the real-time power status badge (on Today's tab), exact merged outage intervals (e.g., `09:00–12:30`), and a responsive 24-hour timeline (compact 6×4 grid on mobile, full horizontal table on desktop).

![My-group](./img/readme/my-group.png)

4. **All Groups Schedule Table & Interactive Crosshair:**

- Comprehensive 24-hour matrix across all 12 queues (`1.1`–`6.2`) with adaptive layouts (transposed compact grid on mobile, sticky-column horizontal table on desktop).
- Automatic emerald highlight for the selected queue and current hour on Today's schedule (automatically cleared when viewing Tomorrow's schedule).
- **Interactive Crosshair Guide Lines:** clicking any cell highlights the corresponding row and column borders (`#059669`) along with axis headers for effortless reading; clicking again, clicking the corner cell, or clicking outside the table clears the selection.

![All-groups](./img/readme/all-groups.png)

5. **Telegram Bot & Two-Way Cloud Synchronization:**

- Multi-group subscription selector (`1.1`–`6.2`) allowing users to track multiple locations (e.g., home and office) simultaneously.
- Passwordless two-way linking via a unique browser `linkToken` stored in `LocalStorage` and synced with `Cloud Firestore` (`/api/subscription`).
- Smart diff-based broadcasting (`/api/cron/broadcast`): compares schedule signatures (`lastSentSignature`) for both Today and Tomorrow and sends alerts only when actual changes occur, with built-in quiet hours (`00:00–08:00` Kyiv time).
- Interactive Telegram bot commands (`/webhook`):
  - `/status` — current schedule summary for Today (and Tomorrow, if published).
  - `/groups` — interactive multi-select inline keyboard (`1.1`–`6.2`) with live checkmarks (`✅`), clear button, and instant confirmation.
  - `/lang` — inline language switcher (`English`, `Українська`, `Русский`) synced back to the website.
  - `/stop` — pause notifications at any time.

![Telegram-block](./img/readme/telegram-block.png)

![Telegram-bot](./img/readme/telegram-bot.png)

## Color Coding:

- **Hourly Power Status:**
  - Light / White — power is on (`yes`)
  - Dark Slate — no power for the full hour (`no`)
  - Left Half Dark / Right Half Light — no power for the first 30 minutes (`first`)
  - Left Half Light / Right Half Dark — no power for the second 30 minutes (`second`)
- **Table & Status Indicators:**
  - Emerald — active hour, selected queue, live data status, and interactive crosshair guide lines
  - Amber — stale cached data fallback or 30-minute partial outage status
  - Rose — emergency outages banner or inactive toggle state

## Implementation Stages:

1. **UI/UX Design:**

- Designing a clean, high-contrast card layout with full Light and Dark theme support (`Tailwind CSS`).
- Building responsive data tables tailored for both mobile viewports (without horizontal scroll) and wide desktop monitors.
- Creating reusable interactive controls (`BaseToggle`, custom Today/Tomorrow dropdown, interactive crosshair table).

2. **Frontend & Server Development:**

- Building full-stack architecture on `Nuxt 4` (`Vue 3` Composition API & `Nitro` server routes).
- Implementing resilient DTEK schedule parsing (`dtekSchedule.ts`) with server-side caching (`schedule.get.ts`) for Today and Tomorrow.
- Integrating `Firebase Admin SDK` (`Cloud Firestore`) for subscriber management, language sync, and signature-based change detection.
- Developing the `Telegram Bot API` webhook and scheduled cron broadcaster with quiet hours support.

3. **Testing:**

- Testing responsive table layouts, theme scheduling, and `LocalStorage` persistence across desktop and mobile browsers.
- Verifying two-way synchronization between web controls and Telegram inline keyboards (`/groups`, `/lang`).
- Validating cron deduplication signatures and quiet hours logic.

4. **Deployment & Maintenance:**

- Deploying to `Vercel` with automated periodic checks via `cron-job.org`.
- Continuous updates for multi-day schedule handling and user experience refinements.

## Benefits of Use:

- Instant visibility of current power status and exact outage intervals without digging through raw tables.
- Support for both Today and Tomorrow schedules as soon as DTEK publishes updates.
- Zero-spam Telegram alerts triggered strictly on schedule changes or new-day updates, respecting night quiet hours (`00:00–08:00`).
- Seamless two-way synchronization between the website and Telegram bot without registration or passwords.
- Full trilingual interface (`EN` / `UA` / `RU`) and automatic day/night theme switching.
- Interactive crosshair guide lines for fast reading of dense 24-hour schedules on any screen size.

## Technologies Used:

1. **Programming Languages:**

- `TypeScript`
- `JavaScript`

2. **Frameworks & Libraries:**

- `Nuxt 4` (Full-stack framework & `Nitro` server engine)
- `Vue.js 3` (Composition API, `useState`)
- `Tailwind CSS` (Class-based dark mode & responsive utilities)

3. **Database & Storage:**

- `Firebase Admin SDK` (`Cloud Firestore`)
- `LocalStorage` (Client-side preferences, selected queue, and `linkToken`)

4. **API Integrations:**

- `Telegram Bot API` (Webhooks, inline keyboards, message markup editing)
- `DTEK Outage Data Feed` (Automated JSON/schedule parsing with fallback caching)

5. **Security & Automation:**

- `HTTPS`
- Token-authorized Cron endpoint (`CRON_SECRET` / Bearer header)
- `cron-job.org` (Scheduled background checks)

6. **Adaptability:**

- `CSS Grid` & `Flexbox`
- Dual-layout responsive tables (`lg` breakpoint adaptation)
- Custom theme-aware UI components

---

Energy Tracker provides a reliable, fast, and user-friendly way to stay informed about electricity schedules. Combining a responsive web dashboard with an intelligent, two-way synchronized Telegram bot ensures effortless tracking across all devices.
