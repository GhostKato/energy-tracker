<script setup lang="ts">
const {
  selectedGroup,
  rawSchedules,
  activeGroupSchedule,
  scheduleData,
  activeDay,
  refresh,
} = useSchedule();

const { t } = useSettings();

const now = ref<Date>(new Date());
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  now.value = new Date();
  timer = setInterval(() => {
    now.value = new Date();
  }, 60000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});

const currentHour = computed(() => {
  const hourStr = now.value.toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    hour12: false,
    timeZone: "Europe/Kyiv",
  });
  return Number(hourStr);
});

const forceRefresh = async () => {
  await $fetch("/api/schedule?fresh=1");
  await refresh();
};
</script>

<template>
  <div
    class="flex min-h-screen flex-col bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
    <AppHeader />

    <main class="mx-auto w-full max-w-[1440px] flex-1 space-y-5 px-4 py-5">
      <StatusBar />

      <GroupSelector />

      <MyGroupCard
        :group="activeGroupSchedule"
        :current-hour="currentHour"
        :is-today="activeDay === 'today'"
        :mode="scheduleData?.mode" />

      <div
        v-if="scheduleData?.mode === 'emergency'"
        class="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-950 shadow-sm dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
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
          scheduleData?.source === 'live' && scheduleData?.mode === 'no_outages'
        "
        class="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
        <div class="flex items-center gap-3">
          <span class="text-xl">✅</span>
          <p class="text-sm font-semibold">
            {{ t.noOutagesBannerText }}
          </p>
        </div>
      </div>

      <div
        v-else-if="scheduleData?.source === 'error'"
        class="flex items-center justify-between rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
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

      <ScheduleTable
        :schedules="rawSchedules"
        :selected-group="selectedGroup"
        :current-hour="currentHour"
        :is-today="activeDay === 'today'" />

      <TelegramNotifications />
    </main>

    <AppFooter />
  </div>
</template>
