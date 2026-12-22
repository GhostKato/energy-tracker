<script setup lang="ts">
import type { HourStatus } from "../types/schedule";

defineProps<{
  status: HourStatus;
  compact?: boolean;
}>();
</script>

<template>
  <!-- 1. Свет есть: насыщенный янтарный фон + белая лампочка -->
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

  <!-- 2. Света нет: графитовый фон + белая перечеркнутая лампочка -->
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

  <!-- 3. Нет первые 30 мин (слева темный, справа желтый) + обычная белая лампочка -->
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

  <!-- 4. Нет вторые 30 мин (слева желтый, справа темный) + обычная белая лампочка -->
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
</template>
