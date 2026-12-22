<script setup lang="ts">
const { scheduleData, refresh, activeDay, hasTomorrow } = useSchedule();
const { t } = useSettings();

const isDayMenuOpen = ref(false);
const dayMenuRef = ref<HTMLElement | null>(null);

const handleClickOutside = (e: MouseEvent) => {
  if (dayMenuRef.value && !dayMenuRef.value.contains(e.target as Node)) {
    isDayMenuOpen.value = false;
  }
};

const now = ref<Date>(new Date());
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
  now.value = new Date();
  timer = setInterval(() => {
    now.value = new Date();
  }, 1000);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
  if (timer) clearInterval(timer);
});

const selectDay = (day: "today" | "tomorrow") => {
  activeDay.value = day;
  isDayMenuOpen.value = false;
};

const formattedDateTime = computed(() => {
  const loc = t.value.locale;
  const weekday = now.value.toLocaleDateString(loc, {
    weekday: "long",
    timeZone: "Europe/Kyiv",
  });
  const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);

  const datePart = now.value
    .toLocaleDateString(loc, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Kyiv",
    })
    .replace(/\s?[рг]\.?$/, "");

  const timePart = now.value.toLocaleTimeString(loc, {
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
  <section
    class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div class="flex flex-wrap items-center gap-3">
      <div
        class="flex flex-wrap items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        <span>{{ t.statusBarPrefix }}</span>

        <!-- Кастомный дропдаун выбора дня (Сегодня / Завтра) -->
        <div ref="dayMenuRef" class="relative inline-block">
          <button
            type="button"
            :disabled="!hasTomorrow"
            class="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-sm font-extrabold uppercase tracking-wider transition"
            :class="
              hasTomorrow
                ? 'cursor-pointer border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/70'
                : 'cursor-default border-slate-200 bg-slate-100/80 text-slate-500 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400'
            "
            @click="hasTomorrow && (isDayMenuOpen = !isDayMenuOpen)">
            <span>
              {{
                activeDay === "tomorrow" ? t.dayTomorrowUpper : t.dayTodayUpper
              }}
            </span>
            <svg
              class="h-3.5 w-3.5 transition-transform duration-200"
              :class="[
                isDayMenuOpen ? 'rotate-180' : '',
                hasTomorrow ? 'opacity-100' : 'opacity-40',
              ]"
              viewBox="0 0 20 20"
              fill="currentColor">
              <path
                fill-rule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                clip-rule="evenodd" />
            </svg>
          </button>

          <!-- Выпадающее меню -->
          <div
            v-if="isDayMenuOpen && hasTomorrow"
            class="absolute left-0 z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl normal-case tracking-normal dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold transition"
              :class="
                activeDay === 'today'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              "
              @click="selectDay('today')">
              <span>{{ t.dayToday }}</span>
              <span
                v-if="scheduleData?.dateLabel"
                class="text-[11px] font-semibold opacity-75">
                {{ scheduleData.dateLabel }}
              </span>
            </button>

            <button
              type="button"
              class="mt-1 flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold transition"
              :class="
                activeDay === 'tomorrow'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              "
              @click="selectDay('tomorrow')">
              <span>{{ t.dayTomorrow }}</span>
              <span
                v-if="scheduleData?.tomorrow?.dateLabel"
                class="text-[11px] font-semibold opacity-75">
                {{ scheduleData.tomorrow.dateLabel }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <span
        v-if="scheduleData?.source === 'live'"
        class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors"
        :class="
          scheduleData.isStale
            ? 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-800'
            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
        ">
        <span
          class="h-2 w-2 rounded-full"
          :class="
            scheduleData.isStale ? 'bg-amber-500' : 'bg-emerald-500'
          "></span>

        <span v-if="scheduleData.isStale">
          {{ t.staleData }} {{ scheduleData.updatedAt }}
        </span>
        <span v-else> {{ t.updatedAt }}: {{ scheduleData.updatedAt }} </span>

        <button
          v-if="scheduleData.isStale"
          type="button"
          :title="t.refreshNow"
          class="ml-1 rounded bg-amber-500 px-1.5 text-xs font-bold text-white hover:bg-amber-600"
          @click="forceRefresh">
          ↻
        </button>
      </span>
      <span v-else class="text-xs font-semibold text-slate-400">
        {{ t.loadingData }}
      </span>
    </div>

    <ClientOnly>
      <span
        class="text-sm font-bold text-slate-700 tabular-nums dark:text-slate-200">
        {{ formattedDateTime }}
      </span>
    </ClientOnly>
  </section>
</template>
