<script setup lang="ts">
import type { GroupSchedule, HourStatus } from "../types/schedule";

const props = defineProps<{
  schedules: GroupSchedule[];
  selectedGroup: string | null;
  currentHour: number;
}>();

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
    class="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm space-y-3.5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-sm font-bold uppercase tracking-wider text-slate-600">
        Всі групи
      </h2>
    </div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <!-- МОБИЛЬНЫЙ ВИД (до lg) -->
      <div class="lg:hidden">
        <table class="w-full table-fixed border-collapse text-center">
          <thead>
            <tr class="border-b border-slate-200 bg-slate-50/95">
              <th
                class="w-10 border-r border-slate-200 bg-slate-100/95 py-2 text-[11px] font-bold text-slate-700">
                Час
              </th>
              <th
                v-for="group in schedules"
                :key="group.id"
                class="border-r border-slate-200/70 py-2 text-[11px] font-extrabold tracking-tighter last:border-r-0 transition-colors"
                :class="
                  selectedGroup === group.id
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-800'
                ">
                {{ group.id }}
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="(range, hourIdx) in hourRanges"
              :key="range"
              class="transition-colors"
              :class="hourIdx === currentHour ? 'bg-emerald-200/90' : ''">
              <td
                class="h-9 border-r border-slate-200 p-0 text-[10px] font-bold tabular-nums transition-colors"
                :class="
                  hourIdx === currentHour
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-50/95 text-slate-600'
                ">
                <span
                  class="inline-block -rotate-45 whitespace-nowrap tracking-tight">
                  {{ range }}
                </span>
              </td>

              <td
                v-for="group in schedules"
                :key="group.id"
                class="border-r p-0.5 last:border-r-0 transition-colors"
                :class="[
                  selectedGroup === group.id || hourIdx === currentHour
                    ? 'border-emerald-300/70'
                    : 'border-slate-100',
                  selectedGroup === group.id && hourIdx === currentHour
                    ? 'bg-emerald-300'
                    : selectedGroup === group.id || hourIdx === currentHour
                      ? 'bg-emerald-200/90'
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
            <tr class="border-b border-slate-200 bg-slate-50/90">
              <th
                class="sticky left-0 z-20 w-16 border-r border-slate-200 bg-slate-100/90 px-2.5 py-3 text-left text-xs font-bold text-slate-700">
                Група
              </th>
              <th
                v-for="(range, idx) in hourRanges"
                :key="range"
                class="relative h-14 min-w-[42px] border-r border-slate-200/80 px-0.5 text-xs font-bold transition-colors"
                :class="
                  idx === currentHour
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600'
                ">
                <span
                  class="inline-block -rotate-45 whitespace-nowrap tracking-tight tabular-nums">
                  {{ range }}
                </span>
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-200/80">
            <tr
              v-for="group in schedules"
              :key="group.id"
              class="transition-colors"
              :class="
                selectedGroup === group.id
                  ? 'bg-emerald-200/90'
                  : 'hover:bg-slate-50/80'
              ">
              <td
                class="sticky left-0 z-10 w-16 border-r border-slate-200 px-2.5 py-2 text-left text-sm font-extrabold transition-colors"
                :class="
                  selectedGroup === group.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-800'
                ">
                <div class="flex items-center justify-between gap-1">
                  <span>{{ group.id }}</span>
                  <span
                    v-if="selectedGroup === group.id"
                    class="h-1.5 w-1.5 rounded-full bg-white"
                    title="Ваша обрана група" />
                </div>
              </td>

              <td
                v-for="(st, hourIdx) in group.hours"
                :key="hourIdx"
                class="border-r p-1 last:border-r-0 transition-colors"
                :class="[
                  selectedGroup === group.id || hourIdx === currentHour
                    ? 'border-emerald-300/70'
                    : 'border-slate-100',
                  selectedGroup === group.id && hourIdx === currentHour
                    ? 'bg-emerald-300'
                    : selectedGroup === group.id || hourIdx === currentHour
                      ? 'bg-emerald-200/90'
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
        class="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 bg-slate-50/70 px-3 sm:px-4 py-3 text-xs sm:text-sm text-slate-600">
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="yes" compact /></div>
          <span>Світло є</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="no" compact /></div>
          <span>Світла немає</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="first" compact /></div>
          <span>Немає перші 30 хв</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="h-6 w-6"><ScheduleCell status="second" compact /></div>
          <span>Немає другі 30 хв</span>
        </div>
      </div>
    </div>
  </section>
</template>
