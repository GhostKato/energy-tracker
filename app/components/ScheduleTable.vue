<script setup lang="ts">
import type { GroupSchedule, HourStatus } from "../types/schedule";

const props = defineProps<{
  schedules: GroupSchedule[];
  selectedGroup: string | null;
  currentHour: number;
  isToday: boolean;
}>();

const { t } = useSettings();

const hourRanges = Array.from({ length: 24 }, (_, i) => {
  const start = String(i).padStart(2, "0");
  const end = String(i + 1).padStart(2, "0");
  return `${start}-${end}`;
});

const getHourStatus = (group: GroupSchedule, hourIdx: number): HourStatus => {
  return group.hours[hourIdx] ?? "yes";
};
</script>

<template>
  <section
    class="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm space-y-3.5 dark:border-slate-800 dark:bg-slate-900">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2
        class="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        {{ t.allGroupsTitle }}
      </h2>
    </div>

    <div
      class="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <!-- МОБИЛЬНЫЙ ВИД (до lg) -->
      <div class="lg:hidden">
        <table class="w-full table-fixed border-collapse text-center">
          <thead>
            <tr
              class="border-b border-slate-200 bg-slate-50/95 dark:border-slate-800 dark:bg-slate-950/80">
              <th
                class="w-10 border-r border-slate-200 bg-slate-100/95 py-2 text-[11px] font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                {{ t.colTime }}
              </th>
              <th
                v-for="group in schedules"
                :key="`${group.id}-${isToday}`"
                :style="
                  isToday && selectedGroup === group.id
                    ? { backgroundColor: '#059669', color: '#ffffff' }
                    : { backgroundColor: '', color: '' }
                "
                class="border-r border-slate-200/70 py-2 text-[11px] font-extrabold tracking-tighter text-slate-800 last:border-r-0 transition-colors dark:border-slate-800 dark:text-slate-200">
                {{ group.id }}
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80">
            <tr
              v-for="(range, hourIdx) in hourRanges"
              :key="`${range}-${isToday}`"
              class="transition-colors"
              :class="
                isToday && hourIdx === currentHour
                  ? 'bg-emerald-200/90 dark:bg-emerald-950/70'
                  : ''
              ">
              <td
                :style="
                  isToday && hourIdx === currentHour
                    ? { backgroundColor: '#059669', color: '#ffffff' }
                    : { backgroundColor: '', color: '' }
                "
                class="h-9 border-r border-slate-200 bg-slate-50/95 p-0 text-[10px] font-bold text-slate-600 tabular-nums transition-colors dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                <span
                  class="inline-block -rotate-45 whitespace-nowrap tracking-tight">
                  {{ range }}
                </span>
              </td>

              <td
                v-for="group in schedules"
                :key="`${group.id}-${isToday}`"
                class="border-r p-0.5 last:border-r-0 transition-colors"
                :class="[
                  isToday &&
                  (selectedGroup === group.id || hourIdx === currentHour)
                    ? 'border-emerald-300/70 dark:border-emerald-800/80'
                    : 'border-slate-100 dark:border-slate-800/70',
                  isToday &&
                  selectedGroup === group.id &&
                  hourIdx === currentHour
                    ? 'bg-emerald-300 dark:bg-emerald-900/90'
                    : isToday &&
                        (selectedGroup === group.id || hourIdx === currentHour)
                      ? 'bg-emerald-200/90 dark:bg-emerald-950/70'
                      : '',
                ]">
                <div class="mx-auto h-7 w-full">
                  <ScheduleCell
                    :status="getHourStatus(group, hourIdx)"
                    compact />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- ДЕСКТОПНЫЙ ВИД (lg и шире) -->
      <div class="hidden lg:block overflow-x-auto">
        <table class="w-full min-w-[1100px] border-collapse text-center">
          <thead>
            <tr
              class="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/70">
              <th
                class="sticky left-0 z-20 w-16 border-r border-slate-200 bg-slate-100/90 px-2.5 py-3 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                {{ t.colGroup }}
              </th>
              <th
                v-for="(range, idx) in hourRanges"
                :key="`${range}-${isToday}`"
                :style="
                  isToday && idx === currentHour
                    ? { backgroundColor: '#059669', color: '#ffffff' }
                    : { backgroundColor: '', color: '' }
                "
                class="relative h-14 min-w-[42px] border-r border-slate-200/80 px-0.5 text-xs font-bold text-slate-600 transition-colors dark:border-slate-800 dark:text-slate-400">
                <span
                  class="inline-block -rotate-45 whitespace-nowrap tracking-tight tabular-nums">
                  {{ range }}
                </span>
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-200/80 dark:divide-slate-800">
            <tr
              v-for="group in schedules"
              :key="`${group.id}-${isToday}`"
              class="transition-colors"
              :class="
                isToday && selectedGroup === group.id
                  ? 'bg-emerald-200/90 dark:bg-emerald-950/70'
                  : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
              ">
              <td
                :style="
                  isToday && selectedGroup === group.id
                    ? { backgroundColor: '#059669', color: '#ffffff' }
                    : { backgroundColor: '', color: '' }
                "
                class="sticky left-0 z-10 w-16 border-r border-slate-200 bg-white px-2.5 py-2 text-left text-sm font-extrabold text-slate-800 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                <div class="flex items-center justify-between gap-1">
                  <span>{{ group.id }}</span>
                  <span
                    v-if="isToday && selectedGroup === group.id"
                    class="h-1.5 w-1.5 rounded-full bg-white" />
                </div>
              </td>

              <td
                v-for="(st, hourIdx) in group.hours"
                :key="`${hourIdx}-${isToday}`"
                class="border-r p-1 last:border-r-0 transition-colors"
                :class="[
                  isToday &&
                  (selectedGroup === group.id || hourIdx === currentHour)
                    ? 'border-emerald-300/70 dark:border-emerald-800/80'
                    : 'border-slate-100 dark:border-slate-800/80',
                  isToday &&
                  selectedGroup === group.id &&
                  hourIdx === currentHour
                    ? 'bg-emerald-300 dark:bg-emerald-900/90'
                    : isToday &&
                        (selectedGroup === group.id || hourIdx === currentHour)
                      ? 'bg-emerald-200/90 dark:bg-emerald-950/70'
                      : '',
                ]">
                <div class="h-8 w-full">
                  <ScheduleCell :status="st" compact />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Легенда внизу -->
      <div
        class="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 bg-slate-50/70 px-3 sm:px-4 py-3 text-xs sm:text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="yes" compact /></div>
          <span>{{ t.legendYes }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="no" compact /></div>
          <span>{{ t.legendNo }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="first" compact /></div>
          <span>{{ t.legendFirst }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="second" compact /></div>
          <span>{{ t.legendSecond }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
