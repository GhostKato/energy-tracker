<script setup lang="ts">
import type { GroupSchedule, HourStatus } from "../types/schedule";
import { isScheduleDateOutdated } from "../../shared/utils/dateFormat";

const props = defineProps<{
  group: GroupSchedule | null;
  currentHour: number;
  isToday: boolean;
  mode?: "scheduled" | "emergency" | "no_outages";
}>();

const { t } = useSettings();
const { scheduleData } = useSchedule();

const hourRanges = Array.from({ length: 24 }, (_, i) => {
  const start = String(i).padStart(2, "0");
  const end = String(i + 1).padStart(2, "0");
  return `${start}-${end}`;
});

const isOutdatedToday = computed(
  () =>
    props.isToday &&
    scheduleData.value?.source === "live" &&
    isScheduleDateOutdated(scheduleData.value?.dateLabel),
);

const effectiveMode = computed<"scheduled" | "emergency" | "no_outages">(() => {
  if (!props.isToday) {
    return "scheduled";
  }
  return props.mode || "scheduled";
});

const isScheduleInactive = computed(
  () =>
    isOutdatedToday.value ||
    effectiveMode.value === "emergency" ||
    effectiveMode.value === "no_outages",
);

const isHighlightActive = computed(
  () => props.isToday && !isScheduleInactive.value,
);

const displayStatus = (st: HourStatus): HourStatus => {
  if (isScheduleInactive.value) return "inactive";
  return st;
};

const currentStatus = computed<HourStatus>(() => {
  if (!props.group || !props.isToday) return "yes";
  return props.group.hours[props.currentHour] || "yes";
});

const statusBadge = computed(() => {
  if (effectiveMode.value === "emergency") {
    return {
      text: t.value.statusEmergency,
      classes:
        "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/80",
      dot: "bg-rose-500",
    };
  }
  if (effectiveMode.value === "no_outages") {
    return {
      text: t.value.statusNoOutages,
      classes:
        "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/80",
      dot: "bg-emerald-500",
    };
  }
  const st = currentStatus.value;
  if (st === "yes") {
    return {
      text: t.value.statusYes,
      classes:
        "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/80",
      dot: "bg-emerald-500",
    };
  }
  if (st === "no") {
    return {
      text: t.value.statusNo,
      classes:
        "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/80",
      dot: "bg-rose-500",
    };
  }
  if (st === "first") {
    return {
      text: t.value.statusFirst,
      classes:
        "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800/80",
      dot: "bg-amber-500",
    };
  }
  return {
    text: t.value.statusSecond,
    classes:
      "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800/80",
    dot: "bg-amber-500",
  };
});

function formatMinutes(totalMinutes: number): string {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const m = String(totalMinutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

const outageIntervals = computed<string[]>(() => {
  if (
    !props.group ||
    effectiveMode.value !== "scheduled" ||
    isOutdatedToday.value
  )
    return [];

  const halfHours: boolean[] = [];
  for (let h = 0; h < 24; h++) {
    const st = props.group.hours[h] || "yes";
    if (st === "no") halfHours.push(true, true);
    else if (st === "first") halfHours.push(true, false);
    else if (st === "second") halfHours.push(false, true);
    else halfHours.push(false, false);
  }

  const intervals: string[] = [];
  let startSlot: number | null = null;

  for (let i = 0; i <= 48; i++) {
    const isOff = i < 48 ? halfHours[i] : false;
    if (isOff && startSlot === null) {
      startSlot = i;
    } else if (!isOff && startSlot !== null) {
      intervals.push(
        `${formatMinutes(startSlot * 30)}–${formatMinutes(i * 30)}`,
      );
      startSlot = null;
    }
  }

  return intervals;
});
</script>

<template>
  <section
    v-if="group"
    class="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm space-y-3.5 dark:border-slate-800 dark:bg-slate-900">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2.5">
        <h2
          class="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {{ t.myGroupTitle }} <span class="xl:hidden">• {{ group.id }}</span>
        </h2>

        <span
          v-if="isToday && !isOutdatedToday"
          class="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold"
          :class="statusBadge.classes">
          <span class="h-2 w-2 rounded-full" :class="statusBadge.dot"></span>
          {{ statusBadge.text }}
        </span>
      </div>

      <div
        v-if="effectiveMode === 'scheduled' && !isOutdatedToday"
        class="flex flex-wrap items-center gap-2 text-sm">
        <span class="font-semibold text-slate-500 dark:text-slate-400">
          {{ t.outagesToday }}
        </span>
        <template v-if="outageIntervals.length > 0">
          <span
            v-for="interval in outageIntervals"
            :key="interval"
            class="rounded-md bg-slate-100 px-2.5 py-0.5 font-bold text-slate-800 tabular-nums dark:bg-slate-800 dark:text-slate-100">
            {{ interval }}
          </span>
        </template>
        <span v-else class="font-bold text-emerald-700 dark:text-emerald-400">
          {{ t.noOutagesToday }}
        </span>
      </div>
    </div>

    <div
      class="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div class="grid grid-cols-6 gap-1.5 p-2 sm:grid-cols-12 xl:hidden">
        <div
          v-for="(st, hourIdx) in group.hours"
          :key="`${hourIdx}-${isToday}`"
          class="flex flex-col items-center gap-1 rounded-lg p-1 transition-colors"
          :class="
            isHighlightActive && hourIdx === currentHour
              ? 'bg-emerald-300 dark:bg-emerald-900/80'
              : 'bg-slate-50 dark:bg-slate-800/70'
          ">
          <span
            :style="
              isHighlightActive && hourIdx === currentHour
                ? { backgroundColor: '#059669', color: '#ffffff' }
                : { backgroundColor: '', color: '' }
            "
            class="w-full rounded py-0.5 text-center text-[11px] font-bold text-slate-600 tabular-nums dark:text-slate-400">
            {{ hourRanges[hourIdx] }}
          </span>
          <div class="h-7 w-full">
            <ScheduleCell :status="displayStatus(st)" compact />
          </div>
        </div>
      </div>

      <div class="hidden xl:block">
        <table class="w-full table-fixed border-collapse text-center">
          <thead>
            <tr
              class="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/70">
              <th
                class="w-16 border-r border-slate-200 bg-slate-100/90 px-2.5 py-3 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                {{ t.colGroup }}
              </th>
              <th
                v-for="(range, idx) in hourRanges"
                :key="`${range}-${isToday}`"
                :style="
                  isHighlightActive && idx === currentHour
                    ? { backgroundColor: '#059669', color: '#ffffff' }
                    : { backgroundColor: '', color: '' }
                "
                class="relative h-14 border-r border-slate-200/80 px-0.5 text-xs font-bold text-slate-600 last:border-r-0 transition-colors dark:border-slate-800 dark:text-slate-400">
                <span
                  class="inline-block -rotate-45 whitespace-nowrap tracking-tight tabular-nums">
                  {{ range }}
                </span>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td
                class="w-16 border-r border-slate-200 bg-white px-2.5 py-2 text-left text-sm font-extrabold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                {{ group.id }}
              </td>

              <td
                v-for="(st, hourIdx) in group.hours"
                :key="`${hourIdx}-${isToday}`"
                class="border-r border-slate-100 p-1 last:border-r-0 transition-colors dark:border-slate-800/80"
                :class="
                  isHighlightActive && hourIdx === currentHour
                    ? 'bg-emerald-300 dark:bg-emerald-900/80'
                    : ''
                ">
                <div class="h-8 w-full">
                  <ScheduleCell :status="displayStatus(st)" compact />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ScheduleLegend />
    </div>
  </section>
</template>
