<script setup lang="ts">
const { t } = useSettings();
</script>

<template>
  <header
    class="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
    <div
      class="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3.5">
      <div class="flex items-center gap-3">
        <img
          src="/logo_energy_tracker.png"
          alt="EnergyTracker"
          class="h-10 w-10 object-contain" />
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

      <!-- Десктоп -->
      <div class="hidden md:flex items-center gap-2.5">
        <RegionSelector />
        <LanguageSwitcher />
        <ThemePopover />
      </div>

      <!-- Мобильный: компактный выбор региона (ОД/КВ/КО/ДП) слева от шестерёнки -->
      <div class="flex items-center gap-2 md:hidden">
        <RegionSelector compact />
        <MobileSettingsMenu />
      </div>
    </div>
  </header>
</template>
