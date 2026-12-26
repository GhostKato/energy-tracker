<script setup lang="ts">
const { t } = useSettings();
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 bg-slate-50/70 px-3 sm:px-4 py-3 text-xs sm:text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
    <div class="flex items-center gap-2">
      <div class="h-6 w-6"><ScheduleCell status="yes" compact /></div>
      <span>{{ t.legendYes }}</span>
    </div>
    <div class="flex items-center gap-2">
      <div class="h-6 w-6"><ScheduleCell status="first" compact /></div>
      <span>{{ t.legendFirst }}</span>
    </div>
    <div class="flex items-center gap-2">
      <div class="h-6 w-6"><ScheduleCell status="second" compact /></div>
      <span>{{ t.legendSecond }}</span>
    </div>
    <div class="flex items-center gap-2">
      <div class="h-6 w-6"><ScheduleCell status="no" compact /></div>
      <span>{{ t.legendNo }}</span>
    </div>
    <div class="flex items-center gap-2">
      <div class="h-6 w-6"><ScheduleCell status="inactive" compact /></div>
      <span>{{ t.legendInactive }}</span>
    </div>
  </div>
</template>
