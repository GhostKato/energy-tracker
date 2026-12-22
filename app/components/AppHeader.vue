<script setup lang="ts">
const { t } = useSettings();
</script>

<template>
  <header
    class="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
    <div
      class="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4">
      <div class="flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-950 shadow-sm">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
          </svg>
        </div>
        <div>
          <h1
            class="text-lg font-extrabold leading-tight text-slate-900 dark:text-white">
            EnergyTracker
          </h1>
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">
            {{ t.headerSubtitle }}
          </p>
        </div>
      </div>

      <!-- Десктоп: отдельно пилюля языков и кнопка темы -->
      <div class="hidden md:flex items-center gap-2.5">
        <LanguageSwitcher />
        <ThemePopover />
      </div>

      <!-- Мобильный: компактная кнопка-шестерёнка с выпадающим меню -->
      <div class="md:hidden">
        <MobileSettingsMenu />
      </div>
    </div>
  </header>
</template>
