<script setup lang="ts">
const {
  selectedGroup,
  rawSchedules,
  activeGroupSchedule,
  scheduleData,
  refresh,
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

const forceRefresh = async () => {
  await $fetch("/api/schedule?fresh=1");
  await refresh();
};
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900">
    <AppHeader />

    <main class="mx-auto max-w-[1440px] space-y-5 px-4 py-5">
      <!-- 0. Верхний блок статуса обновления и времени -->
      <StatusBar />

      <!-- 1. Выбор группы для просмотра на странице -->
      <GroupSelector />

      <!-- 2. Персональный блок «Моя група» -->
      <MyGroupCard
        :group="activeGroupSchedule"
        :current-hour="currentHour"
        :mode="scheduleData?.mode" />

      <!-- Баннер экстренных отключений -->
      <div
        v-if="scheduleData?.mode === 'emergency'"
        class="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-950 shadow-sm">
        <div class="flex items-start gap-3">
          <span class="text-xl">⚠️</span>
          <div>
            <h3 class="text-sm font-bold">
              Діють екстрені відключення — графіки тимчасово не працюють
            </h3>
            <p
              v-if="scheduleData.attentionText"
              class="mt-1 text-xs text-rose-800">
              {{ scheduleData.attentionText }}
            </p>
          </div>
        </div>
      </div>

      <!-- Баннер отсутствия отключений -->
      <div
        v-else-if="
          scheduleData?.source === 'live' && scheduleData?.mode === 'no_outages'
        "
        class="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950 shadow-sm">
        <div class="flex items-center gap-3">
          <span class="text-xl">✅</span>
          <p class="text-sm font-semibold">
            На сьогодні відключення за графіком не заплановані
          </p>
        </div>
      </div>

      <!-- Ошибка загрузки -->
      <div
        v-else-if="scheduleData?.source === 'error'"
        class="flex items-center justify-between rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm">
        <p class="text-sm font-medium">
          Не вдалося завантажити актуальний графік ДТЕК.
        </p>
        <button
          type="button"
          class="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
          @click="forceRefresh">
          Спробувати знову
        </button>
      </div>

      <!-- 3. Блок «Всі групи» (заголовок теперь внутри самого компонента) -->
      <ScheduleTable
        :schedules="rawSchedules"
        :selected-group="selectedGroup"
        :current-hour="currentHour" />

      <!-- 4. Блок «Сповіщення» с мультивыбором групп -->
      <TelegramNotifications />
    </main>
  </div>
</template>
