<script setup lang="ts">
const { scheduleData, refresh } = useSchedule();
const { t } = useSettings();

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
      <h2
        class="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        {{ t.statusBarTitle }}
      </h2>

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
