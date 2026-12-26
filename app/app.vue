<script setup lang="ts">
const {
  selectedGroup,
  rawSchedules,
  activeGroupSchedule,
  scheduleData,
  activeDay,
} = useSchedule();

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
</script>

<template>
  <div
    class="flex min-h-screen flex-col bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
    <AppHeader />

    <main class="mx-auto w-full max-w-[1440px] flex-1 space-y-5 px-4 py-5">
      <StatusBar />

      <ScheduleAlertBanner />

      <GroupSelector />

      <MyGroupCard
        :group="activeGroupSchedule"
        :current-hour="currentHour"
        :is-today="activeDay === 'today'"
        :mode="scheduleData?.mode" />

      <ScheduleTable
        :schedules="rawSchedules"
        :selected-group="selectedGroup"
        :current-hour="currentHour"
        :is-today="activeDay === 'today'"
        :mode="scheduleData?.mode" />

      <TelegramNotifications />
    </main>

    <AppFooter />
  </div>
</template>
