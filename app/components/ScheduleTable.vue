<script setup lang="ts">
import type { GroupSchedule } from "../types/schedule";

const props = defineProps<{
  schedules: GroupSchedule[];
  selectedGroup?: string | null;
  currentHour?: number;
}>();

const hourLabels = Array.from({ length: 24 }, (_, i) => {
  const start = String(i).padStart(2, "0");
  const end = String(i + 1).padStart(2, "0");
  return `${start}-${end}`;
});

const showOnlyMyGroupOnMobile = ref(false);

const myGroupSchedule = computed(() => {
  if (!props.selectedGroup) return null;
  return props.schedules.find((g) => g.id === props.selectedGroup) || null;
});
</script>

<template>
  <div
    class="w-full rounded-2xl border border-slate-300 bg-white shadow-md overflow-hidden">
    <!-- 1. МОБИЛЬНЫЙ ВИД (< 768px) -->
    <div class="md:hidden">
      <!-- Переключатель режима для телефона -->
      <div
        v-if="selectedGroup"
        class="border-b border-slate-200 bg-slate-50 p-2.5">
        <div
          class="grid grid-cols-2 rounded-xl border border-slate-300 bg-white p-1">
          <button
            type="button"
            class="rounded-lg py-1.5 text-xs font-bold transition"
            :class="
              !showOnlyMyGroupOnMobile
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600'
            "
            @click="showOnlyMyGroupOnMobile = false">
            Всі групи
          </button>
          <button
            type="button"
            class="rounded-lg py-1.5 text-xs font-bold transition"
            :class="
              showOnlyMyGroupOnMobile
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600'
            "
            @click="showOnlyMyGroupOnMobile = true">
            Тільки група {{ selectedGroup }}
          </button>
        </div>
      </div>

      <!-- Вариант А: Сетка 4x6 из аккуратных квадратных плиток для выбранной группы -->
      <div v-if="showOnlyMyGroupOnMobile && myGroupSchedule" class="p-3.5">
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="text-sm font-extrabold text-slate-900"
              >Група {{ myGroupSchedule.id }}</span
            >
            <span
              class="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white">
              ВИ
            </span>
          </div>
          <span class="text-[11px] text-slate-500">24 години доби</span>
        </div>

        <div class="grid grid-cols-4 gap-2">
          <div
            v-for="(status, hourIdx) in myGroupSchedule.hours"
            :key="hourIdx"
            class="flex flex-col items-center rounded-xl p-1.5 transition"
            :class="
              currentHour === hourIdx
                ? 'bg-emerald-600 text-white ring-2 ring-emerald-600 shadow-sm'
                : 'bg-slate-100 text-slate-700 border border-slate-200'
            ">
            <span class="mb-1 text-[11px] font-extrabold tabular-nums">
              {{ hourLabels[hourIdx] }}
            </span>
            <div class="h-9 w-full">
              <ScheduleCell :status="status" />
            </div>
          </div>
        </div>
      </div>

      <!-- Вариант Б: Вертикальная таблица всех 12 групп -->
      <table v-else class="w-full table-fixed border-collapse">
        <thead>
          <tr class="bg-slate-100 text-slate-700">
            <th
              class="w-[52px] border-r border-b-2 border-slate-300 py-2 text-center text-[10px] font-extrabold uppercase">
              Час
            </th>
            <th
              v-for="group in schedules"
              :key="group.id"
              class="border-b-2 py-2 text-center text-[10px] font-extrabold transition-colors"
              :class="
                selectedGroup === group.id
                  ? 'bg-emerald-600 text-white border-x border-x-emerald-600 border-b-emerald-600'
                  : 'border-r border-slate-200 border-b-slate-200 text-slate-700 last:border-r-0'
              ">
              <div>{{ group.id }}</div>
              <div
                v-if="selectedGroup === group.id"
                class="text-[8px] font-black uppercase leading-none mt-0.5">
                ВИ
              </div>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(label, hourIdx) in hourLabels"
            :key="label"
            class="transition-colors"
            :class="currentHour === hourIdx ? 'bg-emerald-600' : ''">
            <td
              class="py-1 text-center text-[10px] font-bold whitespace-nowrap tabular-nums"
              :class="[
                currentHour === hourIdx
                  ? 'bg-emerald-600 text-white border-r border-emerald-500/50'
                  : 'bg-slate-50 text-slate-700 border-r border-slate-300',
                hourIdx < 23
                  ? currentHour === hourIdx
                    ? 'border-b border-b-emerald-600'
                    : 'border-b border-slate-200'
                  : '',
              ]">
              {{ label }}
            </td>

            <td
              v-for="group in schedules"
              :key="group.id"
              class="p-0.5 h-8"
              :class="[
                currentHour === hourIdx || selectedGroup === group.id
                  ? 'bg-emerald-600'
                  : 'border-r border-slate-200/80 last:border-r-0',
                hourIdx < 23
                  ? currentHour === hourIdx || selectedGroup === group.id
                    ? 'border-b border-b-emerald-600'
                    : 'border-b border-slate-200'
                  : '',
              ]">
              <ScheduleCell :status="group.hours[hourIdx]!" compact />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 2. ДЕСКТОПНАЯ ГОРИЗОНТАЛЬНАЯ ТАБЛИЦА (>= 768px) -->
    <div class="hidden md:block overflow-x-auto">
      <table class="w-full min-w-[1024px] table-fixed border-collapse">
        <thead>
          <tr class="bg-slate-100 text-slate-700">
            <th
              class="sticky left-0 z-20 w-[96px] bg-slate-100 px-3.5 py-2.5 text-left text-xs font-extrabold uppercase tracking-wider border-r border-b-2 border-slate-300 align-bottom">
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
                <span>{{ group.id }}</span>
                <span
                  v-if="selectedGroup === group.id"
                  class="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-black text-emerald-700 shadow-sm">
                  ВИ
                </span>
              </div>
            </td>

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
      class="flex flex-wrap items-center gap-4 md:gap-6 border-t border-slate-200 bg-slate-50 px-4 md:px-5 py-3 text-xs font-semibold text-slate-700">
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
