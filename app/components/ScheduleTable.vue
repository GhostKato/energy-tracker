<script setup lang="ts">
import type { GroupSchedule } from "../types/schedule";

defineProps<{
  schedules: GroupSchedule[];
  selectedGroup?: string | null;
  currentHour?: number;
}>();

const hourLabels = Array.from({ length: 24 }, (_, i) => {
  const start = String(i).padStart(2, "0");
  const end = String(i + 1).padStart(2, "0");
  return `${start}-${end}`;
});
</script>

<template>
  <div
    class="w-full rounded-2xl border border-slate-300 bg-white shadow-md overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full min-w-[1024px] table-fixed border-collapse">
        <thead>
          <tr class="bg-slate-100 text-slate-700">
            <th
              class="sticky left-0 z-20 w-[124px] bg-slate-100 px-3.5 py-2.5 text-left text-xs font-extrabold uppercase tracking-wider border-r border-b-2 border-slate-300 align-bottom">
              Група
            </th>
            <th
              v-for="(label, idx) in hourLabels"
              :key="label"
              class="relative h-16 p-0 last:border-r-0 select-none transition-colors"
              :class="
                currentHour === idx
                  ? 'bg-emerald-600 text-white font-black border-x-2 border-x-emerald-600 border-b-2 border-b-emerald-600'
                  : 'font-bold text-slate-600 border-r border-slate-200 border-b-2 border-b-slate-200'
              ">
              <div class="flex h-full w-full items-center justify-center">
                <span
                  class="-rotate-45 whitespace-nowrap text-xs tracking-tight">
                  {{ label }}
                </span>
              </div>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(group, rowIdx) in schedules"
            :key="group.id"
            class="transition-colors"
            :class="
              selectedGroup === group.id
                ? 'bg-emerald-600'
                : 'hover:bg-slate-50'
            ">
            <!-- Название группы -->
            <td
              class="sticky left-0 z-10 px-3.5 py-2 text-sm font-bold whitespace-nowrap transition-colors"
              :class="[
                selectedGroup === group.id
                  ? 'bg-emerald-600 text-white border-r border-emerald-500/50'
                  : 'bg-white text-slate-800 border-r border-slate-300',
                rowIdx < schedules.length - 1
                  ? selectedGroup === group.id
                    ? 'border-b-2 border-b-emerald-600'
                    : 'border-b border-slate-200'
                  : '',
              ]">
              <div class="flex items-center justify-between gap-1.5">
                <span>{{ group.name }}</span>
                <span
                  v-if="selectedGroup === group.id"
                  class="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-black text-emerald-700 shadow-sm">
                  ВИ
                </span>
              </div>
            </td>

            <!-- 24 крупных контрастных кубика -->
            <td
              v-for="(status, hourIdx) in group.hours"
              :key="hourIdx"
              class="p-1 h-11 transition-colors"
              :class="[
                currentHour === hourIdx || selectedGroup === group.id
                  ? 'bg-emerald-600'
                  : 'border-r border-slate-200/80 last:border-r-0',
                currentHour === hourIdx
                  ? 'border-x-2 border-x-emerald-600'
                  : '',
                rowIdx < schedules.length - 1
                  ? currentHour === hourIdx || selectedGroup === group.id
                    ? 'border-b border-b-emerald-600'
                    : 'border-b border-slate-200'
                  : currentHour === hourIdx || selectedGroup === group.id
                    ? 'border-b-2 border-b-emerald-600'
                    : '',
              ]">
              <ScheduleCell :status="status" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Легенда из тех же самых кубиков -->
    <div
      class="flex flex-wrap items-center gap-6 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-700">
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
        <span>Немає перші 30 хв (:00–:30)</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="h-6 w-6"><ScheduleCell status="second" compact /></div>
        <span>Немає другі 30 хв (:30–:00)</span>
      </div>
    </div>
  </div>
</template>
