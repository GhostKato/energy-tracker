<script setup lang="ts">
const { t, autoTheme, isDark, setAutoTheme, setManualDark } = useSettings();
</script>

<template>
  <div class="space-y-3">
    <p
      class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
      {{ t.themeTitle }}
    </p>

    <!-- Тумблер 1: Авто по времени -->
    <div class="flex items-center justify-between gap-4">
      <div>
        <div class="text-sm font-bold text-slate-900 dark:text-slate-100">
          {{ t.autoThemeLabel }}
        </div>
        <div class="text-xs text-slate-500 dark:text-slate-400">
          {{ t.autoThemeHint }}
        </div>
      </div>

      <BaseToggle :model-value="autoTheme" @update:model-value="setAutoTheme" />
    </div>

    <div class="border-t border-slate-100 dark:border-slate-800" />

    <!-- Тумблер 2: Ночная тема -->
    <div class="flex items-center justify-between gap-4">
      <div>
        <div class="text-sm font-bold text-slate-900 dark:text-slate-100">
          {{ t.nightThemeLabel }}
        </div>
        <div class="text-xs text-slate-500 dark:text-slate-400">
          {{ autoTheme ? t.nightThemeHintLocked : t.nightThemeHintManual }}
        </div>
      </div>

      <BaseToggle
        :model-value="isDark"
        :disabled="autoTheme"
        @update:model-value="setManualDark" />
    </div>
  </div>
</template>
