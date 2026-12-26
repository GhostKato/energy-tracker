<script setup lang="ts">
import type { HourStatus } from "../types/schedule";

defineProps<{
  status: HourStatus;
  compact?: boolean;
}>();
</script>

<template>
  <div
    v-if="status === 'yes'"
    class="flex h-full w-full items-center justify-center rounded-md bg-amber-500 text-white shadow-inner transition-transform hover:scale-105"
    title="Світло є">
    <svg
      :class="compact ? 'h-3.5 w-3.5' : 'h-5 w-5'"
      class="drop-shadow-sm"
      viewBox="0 0 24 24"
      fill="currentColor">
      <path
        d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
    </svg>
  </div>

  <div
    v-else-if="status === 'no'"
    class="flex h-full w-full items-center justify-center rounded-md bg-slate-800 text-white transition-transform hover:scale-105"
    title="Світла немає">
    <svg
      :class="compact ? 'h-3.5 w-3.5' : 'h-5 w-5'"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2">
      <path
        fill="currentColor"
        stroke="none"
        class="opacity-45"
        d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
      <path stroke-linecap="round" d="M3 3l18 18" class="text-rose-500" />
    </svg>
  </div>

  <div
    v-else-if="status === 'first'"
    class="relative flex h-full w-full items-center justify-center overflow-hidden rounded-md border border-slate-700/30 text-white transition-transform hover:scale-105"
    title="Світла немає перші 30 хв (:00 – :30)">
    <div class="absolute inset-0 flex">
      <div class="h-full w-1/2 bg-slate-800 border-r border-white/25"></div>
      <div class="h-full w-1/2 bg-amber-500"></div>
    </div>
    <svg
      :class="compact ? 'h-3.5 w-3.5' : 'h-5 w-5'"
      class="relative z-10 drop-shadow"
      viewBox="0 0 24 24"
      fill="currentColor">
      <path
        d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
    </svg>
  </div>

  <div
    v-else-if="status === 'second'"
    class="relative flex h-full w-full items-center justify-center overflow-hidden rounded-md border border-slate-700/30 text-white transition-transform hover:scale-105"
    title="Світла немає другі 30 хв (:30 – :00)">
    <div class="absolute inset-0 flex">
      <div class="h-full w-1/2 bg-amber-500 border-r border-white/25"></div>
      <div class="h-full w-1/2 bg-slate-800"></div>
    </div>
    <svg
      :class="compact ? 'h-3.5 w-3.5' : 'h-5 w-5'"
      class="relative z-10 drop-shadow"
      viewBox="0 0 24 24"
      fill="currentColor">
      <path
        d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
    </svg>
  </div>

  <div
    v-else
    class="inactive-hatch relative flex h-full w-full items-center justify-center overflow-hidden rounded-md border border-slate-300 bg-slate-100/70 text-slate-400 transition-transform hover:scale-105 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-500"
    title="Графік не діє">
    <svg
      :class="compact ? 'h-3.5 w-3.5' : 'h-5 w-5'"
      class="relative z-10"
      viewBox="0 0 24 24"
      fill="currentColor">
      <path
        d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
    </svg>
  </div>
</template>

<style scoped>
.inactive-hatch {
  background-image: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 4px,
    rgba(148, 163, 184, 0.25) 4px,
    rgba(148, 163, 184, 0.25) 6px
  );
}

:global(.dark) .inactive-hatch {
  background-image: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 4px,
    rgba(148, 163, 184, 0.16) 4px,
    rgba(148, 163, 184, 0.16) 6px
  );
}
</style>
