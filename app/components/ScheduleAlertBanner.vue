<script setup lang="ts">
import {
  getTodayShortKyiv,
  isScheduleDateOutdated,
} from "../../shared/utils/dateFormat";

const { scheduleData, activeDay, refresh } = useSchedule();
const { t, region } = useSettings();

const isOutdatedToday = computed(() => {
  if (activeDay.value !== "today") return false;
  if (scheduleData.value?.source !== "live") return false;
  return isScheduleDateOutdated(scheduleData.value?.dateLabel);
});

const todayShort = computed(() => getTodayShortKyiv());

const forceRefresh = async () => {
  await $fetch(`/api/schedule?region=${region.value}&fresh=1`);
  await refresh();
};
</script>

<template>
  <div
    v-if="isOutdatedToday"
    class="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 shadow-sm dark:border-amber-800/80 dark:bg-amber-950/70 dark:text-amber-200">
    <div class="flex items-start gap-3">
      <span class="text-xl">ℹ️</span>
      <div>
        <h3 class="text-sm font-bold">
          {{ t.noTodayScheduleTitle(todayShort) }}
        </h3>
        <p class="mt-1 text-xs text-amber-800 dark:text-amber-300">
          {{ t.noTodayScheduleHint(scheduleData?.dateLabel || "") }}
        </p>
      </div>
    </div>
    <button
      type="button"
      class="shrink-0 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
      @click="forceRefresh">
      {{ t.refreshNow }}
    </button>
  </div>

  <div
    v-else-if="activeDay === 'today' && scheduleData?.mode === 'emergency'"
    class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-950 shadow-sm dark:border-rose-800/80 dark:bg-rose-950/70 dark:text-rose-200">
    <div class="flex items-start gap-3">
      <span class="text-xl">⚠️</span>
      <div>
        <h3 class="text-sm font-bold">
          {{ t.emergencyBannerTitle }}
        </h3>
        <p
          v-if="scheduleData.attentionText"
          class="mt-1 text-xs text-rose-800 dark:text-rose-300">
          {{ scheduleData.attentionText }}
        </p>
      </div>
    </div>
  </div>

  <div
    v-else-if="
      activeDay === 'today' &&
      scheduleData?.source === 'live' &&
      scheduleData?.mode === 'no_outages'
    "
    class="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 shadow-sm dark:border-emerald-800/80 dark:bg-emerald-950/70 dark:text-emerald-200">
    <div class="flex items-center gap-3">
      <span class="text-xl">✅</span>
      <p class="text-sm font-semibold">
        {{ t.noOutagesBannerText }}
      </p>
    </div>
  </div>

  <div
    v-else-if="scheduleData?.source === 'error'"
    class="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 shadow-sm dark:border-amber-800/80 dark:bg-amber-950/70 dark:text-amber-200">
    <p class="text-sm font-medium">
      {{ t.errorBannerText }}
    </p>
    <button
      type="button"
      class="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
      @click="forceRefresh">
      {{ t.retryBtn }}
    </button>
  </div>
</template>
