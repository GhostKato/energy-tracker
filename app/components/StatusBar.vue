<script setup lang="ts">
const { scheduleData, refresh, activeDay, hasTomorrow } = useSchedule();
const { t, region } = useSettings();

const isDayMenuOpen = ref(false);
const dayMenuRef = ref<HTMLElement | null>(null);
const isRefreshing = ref(false);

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

const formattedUpdateStamp = computed(() => {
  const raw = (scheduleData.value?.updatedAt || "").trim();
  const fullMatch = raw.match(/\b\d{2}\.\d{2}\.\d{4}\s+\d{1,2}:\d{2}\b/);
  if (fullMatch) return fullMatch[0];

  const timeMatch = raw.match(/\b\d{1,2}:\d{2}\b/);
  const timeStr = timeMatch ? timeMatch[0] : raw;

  const year = now.value.toLocaleDateString("uk-UA", {
    year: "numeric",
    timeZone: "Europe/Kyiv",
  });

  const label = (scheduleData.value?.dateLabel || "").trim();
  const fullDateMatch = label.match(/\b\d{2}\.\d{2}\.\d{4}\b/);
  const shortDateMatch = label.match(/\b\d{2}\.\d{2}\b/);

  const dateStr = fullDateMatch
    ? fullDateMatch[0]
    : shortDateMatch
      ? `${shortDateMatch[0]}.${year}`
      : now.value.toLocaleDateString("uk-UA", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          timeZone: "Europe/Kyiv",
        });

  return timeStr ? `${dateStr} ${timeStr}` : dateStr;
});

const forceRefresh = async () => {
  if (isRefreshing.value) return;
  isRefreshing.value = true;
  try {
    await $fetch(`/api/schedule?region=${region.value}&fresh=1`);
    await refresh();
  } finally {
    isRefreshing.value = false;
  }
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

          <div
            v-if="isDayMenuOpen && hasTomorrow"
            class="absolute left-0 z-50 mt-2 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl normal-case tracking-normal dark:border-slate-800 dark:bg-slate-900">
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
            ? 'border border-amber-300 bg-amber-100 pr-1.5 text-amber-900 dark:border-amber-800 dark:bg-amber-950/80 dark:text-amber-200'
            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
        ">
        <span
          class="h-2 w-2 rounded-full"
          :class="
            scheduleData.isStale ? 'bg-amber-500' : 'bg-emerald-500'
          "></span>

        <span v-if="scheduleData.isStale">
          {{ t.updatedAt }}: {{ formattedUpdateStamp }}
        </span>
        <span v-else> {{ t.updatedAt }}: {{ formattedUpdateStamp }} </span>

        <button
          v-if="scheduleData.isStale"
          type="button"
          :disabled="isRefreshing"
          :title="t.refreshNow"
          class="group ml-0.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-amber-400/70 bg-amber-200/70 text-amber-900 transition hover:border-amber-500 hover:bg-amber-300/80 active:scale-95 disabled:opacity-60 dark:border-amber-600/70 dark:bg-amber-900/70 dark:text-amber-200 dark:hover:border-amber-500 dark:hover:bg-amber-800/80"
          @click="forceRefresh">
          <svg
            class="h-3 w-3 transition-transform duration-500"
            :class="isRefreshing ? 'animate-spin' : 'group-hover:rotate-180'"
            viewBox="0 0 20 20"
            fill="currentColor">
            <path
              fill-rule="evenodd"
              d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H3.989a.75.75 0 00-.75.75v4.242a.75.75 0 001.5 0v-2.43l.31.31a7 7 0 0011.712-3.138.75.75 0 00-1.449-.39zm1.23-3.723a.75.75 0 00.219-.53V2.929a.75.75 0 00-1.5 0V5.36l-.31-.31A7 7 0 003.239 8.188a.75.75 0 101.448.389A5.5 5.5 0 0113.89 6.11l.311.31h-2.432a.75.75 0 000 1.5h4.243a.75.75 0 00.53-.219z"
              clip-rule="evenodd" />
          </svg>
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
