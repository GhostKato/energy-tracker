<script setup lang="ts">
const { scheduleData, refresh } = useSchedule();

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
  <section
    class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
    <div class="flex flex-wrap items-center gap-3">
      <h2 class="text-sm font-bold uppercase tracking-wider text-slate-600">
        Графік відключень на сьогодні
      </h2>

      <span
        v-if="scheduleData?.source === 'live'"
        class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors"
        :class="
          scheduleData.isStale
            ? 'bg-amber-100 text-amber-900 border border-amber-300'
            : 'bg-emerald-100 text-emerald-800'
        ">
        <span
          class="h-2 w-2 rounded-full"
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
          class="ml-1 rounded bg-amber-500 px-1.5 text-xs font-bold text-white hover:bg-amber-600"
          @click="forceRefresh">
          ↻
        </button>
      </span>
      <span v-else class="text-xs font-semibold text-slate-400">
        Завантаження даних...
      </span>
    </div>

    <ClientOnly>
      <span class="text-sm font-bold text-slate-700 tabular-nums">
        {{ formattedDateTime }}
      </span>
    </ClientOnly>
  </section>
</template>
