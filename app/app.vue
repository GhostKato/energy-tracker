<script setup lang="ts">
const { selectedGroup, sortedSchedules, scheduleData, refresh } = useSchedule();

const now = ref<Date>(new Date());
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  now.value = new Date();
  timer = setInterval(() => {
    now.value = new Date();
  }, 1000);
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

const formattedDateTime = computed(() => {
  const weekday = now.value.toLocaleDateString("uk-UA", {
    weekday: "long",
    timeZone: "Europe/Kyiv",
  });
  const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);

  const datePart = now.value
    .toLocaleDateString("uk-UA", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Kyiv",
    })
    .replace(/\s?р\.?$/, "");

  const timePart = now.value.toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Europe/Kyiv",
  });

  return `${capitalizedWeekday}, ${datePart} • ${timePart}`;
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
      <GroupSelector />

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

      <!-- Ошибка загрузки (только если в кэше вообще нет данных) -->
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

      <!-- Таблица -->
      <section class="space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1">
          <div class="flex flex-wrap items-center gap-2.5">
            <h2 class="text-sm font-bold text-slate-800">
              Графік відключень на сьогодні
            </h2>

            <span
              v-if="scheduleData?.source === 'live'"
              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors"
              :class="
                scheduleData.isStale
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-emerald-100 text-emerald-800'
              ">
              <span
                class="h-1.5 w-1.5 rounded-full"
                :class="
                  scheduleData.isStale ? 'bg-amber-500' : 'bg-emerald-500'
                "></span>

              <span v-if="scheduleData.isStale">
                Не вдалося оновити • дані від {{ scheduleData.updatedAt }}
              </span>
              <span v-else> Оновлено: {{ scheduleData.updatedAt }} </span>

              <button
                v-if="scheduleData.isStale"
                type="button"
                title="Оновити зараз"
                class="ml-1 rounded bg-amber-500 px-1.5 text-[10px] font-bold text-white hover:bg-amber-600"
                @click="forceRefresh">
                ↻
              </button>
            </span>
          </div>

          <ClientOnly>
            <span class="text-xs font-semibold text-slate-600 tabular-nums">
              {{ formattedDateTime }}
            </span>
          </ClientOnly>
        </div>

        <ScheduleTable
          :schedules="sortedSchedules"
          :selected-group="selectedGroup"
          :current-hour="currentHour" />
      </section>
    </main>
  </div>
</template>
