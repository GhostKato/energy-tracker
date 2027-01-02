<script setup lang="ts">
import type { GroupSchedule, HourStatus } from "../types/schedule";
import { isScheduleDateOutdated } from "../../shared/utils/dateFormat";

const props = defineProps<{
  schedules: GroupSchedule[];
  selectedGroup: string | null;
  currentHour: number;
  isToday: boolean;
  mode?: "scheduled" | "emergency" | "no_outages";
}>();

const { t } = useSettings();
const { scheduleData } = useSchedule();

const isOutdatedToday = computed(
  () =>
    props.isToday &&
    scheduleData.value?.source === "live" &&
    isScheduleDateOutdated(scheduleData.value?.dateLabel),
);

const isScheduleInactive = computed(
  () =>
    props.isToday &&
    (isOutdatedToday.value ||
      props.mode === "emergency" ||
      props.mode === "no_outages"),
);

const isHighlightActive = computed(
  () => props.isToday && !isScheduleInactive.value,
);

const MOBILE_PAGE_SIZE = 12;
const mobilePage = ref(0);

const mobilePages = computed(() => {
  const pages: Array<{ index: number; label: string; items: GroupSchedule[] }> =
    [];
  for (let i = 0; i < props.schedules.length; i += MOBILE_PAGE_SIZE) {
    const chunk = props.schedules.slice(i, i + MOBILE_PAGE_SIZE);
    const firstId = chunk[0]?.id ?? "";
    const lastId = chunk[chunk.length - 1]?.id ?? "";
    pages.push({
      index: pages.length,
      label: firstId === lastId ? firstId : `${firstId}–${lastId}`,
      items: chunk,
    });
  }
  return pages;
});

const mobileVisibleSchedules = computed<GroupSchedule[]>(() => {
  if (props.schedules.length <= MOBILE_PAGE_SIZE) return props.schedules;
  return (
    mobilePages.value[mobilePage.value]?.items ??
    props.schedules.slice(0, MOBILE_PAGE_SIZE)
  );
});

watch(
  () => props.schedules,
  () => {
    if (mobilePage.value >= mobilePages.value.length) {
      mobilePage.value = 0;
    }
  },
);

watch(
  () => props.selectedGroup,
  (grp) => {
    if (!grp || props.schedules.length <= MOBILE_PAGE_SIZE) return;
    const idx = props.schedules.findIndex((g) => g.id === grp);
    if (idx !== -1) {
      mobilePage.value = Math.floor(idx / MOBILE_PAGE_SIZE);
    }
  },
  { immediate: true },
);

const focusedCell = ref<{ groupId: string; hourIdx: number } | null>(null);
const tableContainerRef = ref<HTMLElement | null>(null);

watch(isScheduleInactive, (inactive) => {
  if (inactive) focusedCell.value = null;
});

const handleOutsideClick = (e: MouseEvent) => {
  if (
    focusedCell.value &&
    tableContainerRef.value &&
    !tableContainerRef.value.contains(e.target as Node)
  ) {
    focusedCell.value = null;
  }
};

onMounted(() => {
  document.addEventListener("click", handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener("click", handleOutsideClick);
});

const toggleCell = (groupId: string, hourIdx: number) => {
  if (isScheduleInactive.value) return;
  if (
    focusedCell.value?.groupId === groupId &&
    focusedCell.value?.hourIdx === hourIdx
  ) {
    focusedCell.value = null;
  } else {
    focusedCell.value = { groupId, hourIdx };
  }
};

const isGroupHeaderActive = (groupId: string) => {
  if (isScheduleInactive.value) return false;
  return (
    focusedCell.value?.groupId === groupId ||
    (isHighlightActive.value && props.selectedGroup === groupId)
  );
};

const isHourHeaderActive = (hourIdx: number) => {
  if (isScheduleInactive.value) return false;
  return (
    focusedCell.value?.hourIdx === hourIdx ||
    (isHighlightActive.value && props.currentHour === hourIdx)
  );
};

function getCrosshairLineStyle(
  groupId: string,
  hourIdx: number,
  isMobile = false,
): Record<string, string> {
  if (isScheduleInactive.value || !focusedCell.value) return {};

  const isSameGroup = focusedCell.value.groupId === groupId;
  const isSameHour = focusedCell.value.hourIdx === hourIdx;
  if (!isSameGroup && !isSameHour) return {};

  const lineColor = "#059669";
  const style: Record<string, string> = {};

  if (isMobile) {
    if (isSameHour) {
      style.borderTop = `2px solid ${lineColor}`;
      style.borderBottom = `2px solid ${lineColor}`;
    }
    if (isSameGroup) {
      style.borderLeft = `2px solid ${lineColor}`;
      style.borderRight = `2px solid ${lineColor}`;
    }
  } else {
    if (isSameGroup) {
      style.borderTop = `2px solid ${lineColor}`;
      style.borderBottom = `2px solid ${lineColor}`;
    }
    if (isSameHour) {
      style.borderLeft = `2px solid ${lineColor}`;
      style.borderRight = `2px solid ${lineColor}`;
    }
  }

  return style;
}

const hourRanges = Array.from({ length: 24 }, (_, i) => {
  const start = String(i).padStart(2, "0");
  const end = String(i + 1).padStart(2, "0");
  return `${start}-${end}`;
});

const getHourStatus = (group: GroupSchedule, hourIdx: number): HourStatus => {
  if (isScheduleInactive.value) return "inactive";
  return group.hours[hourIdx] ?? "yes";
};
</script>

<template>
  <section
    class="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm space-y-3.5 dark:border-slate-800 dark:bg-slate-900">
    <div class="space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <h2
          class="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {{ t.allGroupsTitle }}
        </h2>

        <DownloadScheduleButton
          :schedules="schedules"
          :selected-group="selectedGroup"
          :current-hour="currentHour"
          :is-today="isToday"
          :mode="mode" />
      </div>

      <div
        v-if="mobilePages.length > 1"
        class="flex flex-wrap items-center gap-1.5 xl:hidden">
        <button
          v-for="page in mobilePages"
          :key="page.index"
          type="button"
          class="rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums transition"
          :class="
            mobilePage === page.index
              ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          "
          @click="mobilePage = page.index">
          {{ page.label }}
        </button>
      </div>
    </div>

    <div
      ref="tableContainerRef"
      class="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div class="xl:hidden">
        <table class="w-full table-fixed border-collapse text-center">
          <thead>
            <tr
              class="border-b border-slate-200 bg-slate-50/95 dark:border-slate-800 dark:bg-slate-950/80">
              <th
                class="w-10 border-r border-slate-200 bg-slate-100/95 py-2 text-[11px] font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                :class="focusedCell ? 'cursor-pointer' : ''"
                @click="focusedCell = null">
                {{ t.colTime }}
              </th>
              <th
                v-for="group in mobileVisibleSchedules"
                :key="`${group.id}-${isToday}`"
                :style="
                  isGroupHeaderActive(group.id)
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
                isHighlightActive && hourIdx === currentHour
                  ? 'bg-emerald-300 dark:bg-emerald-900/80'
                  : ''
              ">
              <td
                :style="
                  isHourHeaderActive(hourIdx)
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
                v-for="group in mobileVisibleSchedules"
                :key="`${group.id}-${isToday}`"
                :style="getCrosshairLineStyle(group.id, hourIdx, true)"
                class="border-r p-0.5 last:border-r-0 transition-colors"
                :class="[
                  isScheduleInactive ? '' : 'cursor-pointer',
                  isHighlightActive &&
                  (selectedGroup === group.id || hourIdx === currentHour)
                    ? 'border-emerald-400/70 bg-emerald-300 dark:border-emerald-800/80 dark:bg-emerald-900/80'
                    : 'border-slate-100 dark:border-slate-800/70',
                ]"
                @click="toggleCell(group.id, hourIdx)">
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

      <div class="hidden xl:block">
        <table class="w-full table-fixed border-collapse text-center">
          <thead>
            <tr
              class="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/70">
              <th
                class="w-16 border-r border-slate-200 bg-slate-100/90 px-2.5 py-3 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                :class="focusedCell ? 'cursor-pointer' : ''"
                @click="focusedCell = null">
                {{ t.colGroup }}
              </th>
              <th
                v-for="(range, idx) in hourRanges"
                :key="`${range}-${isToday}`"
                :style="
                  isHourHeaderActive(idx)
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

          <tbody class="divide-y divide-slate-200/80 dark:divide-slate-800">
            <tr
              v-for="group in schedules"
              :key="`${group.id}-${isToday}`"
              class="transition-colors"
              :class="
                isHighlightActive && selectedGroup === group.id
                  ? 'bg-emerald-300 dark:bg-emerald-900/80'
                  : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
              ">
              <td
                :style="
                  isGroupHeaderActive(group.id)
                    ? { backgroundColor: '#059669', color: '#ffffff' }
                    : { backgroundColor: '', color: '' }
                "
                class="w-16 border-r border-slate-200 bg-white px-2.5 py-2 text-left text-sm font-extrabold text-slate-800 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                <div class="flex items-center justify-between gap-1">
                  <span>{{ group.id }}</span>
                  <span
                    v-if="isGroupHeaderActive(group.id)"
                    class="h-1.5 w-1.5 rounded-full bg-white" />
                </div>
              </td>

              <td
                v-for="(_, hourIdx) in group.hours"
                :key="`${hourIdx}-${isToday}`"
                :style="getCrosshairLineStyle(group.id, hourIdx)"
                class="border-r p-1 last:border-r-0 transition-colors"
                :class="[
                  isScheduleInactive ? '' : 'cursor-pointer',
                  isHighlightActive &&
                  (selectedGroup === group.id || hourIdx === currentHour)
                    ? 'border-emerald-400/70 bg-emerald-300 dark:border-emerald-800/80 dark:bg-emerald-900/80'
                    : 'border-slate-100 dark:border-slate-800/80',
                ]"
                @click="toggleCell(group.id, hourIdx)">
                <div class="h-8 w-full">
                  <ScheduleCell
                    :status="getHourStatus(group, hourIdx)"
                    compact />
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
