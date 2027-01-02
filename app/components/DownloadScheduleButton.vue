<script setup lang="ts">
import type { GroupSchedule } from "../types/schedule";
import { exportScheduleTableToPng } from "../utils/exportSchedulePng";
import {
  formatProviderUpdateStamp,
  isScheduleDateOutdated,
} from "../../shared/utils/dateFormat";

const props = defineProps<{
  schedules: GroupSchedule[];
  selectedGroup: string | null;
  currentHour: number;
  isToday: boolean;
  mode?: "scheduled" | "emergency" | "no_outages";
}>();

const { t, region, currentRegionLabel, isDark } = useSettings();
const { scheduleData } = useSchedule();

const isOutdatedToday = computed(
  () =>
    props.isToday &&
    scheduleData.value?.source === "live" &&
    isScheduleDateOutdated(scheduleData.value?.dateLabel),
);

const canDownload = computed(() => {
  if (!scheduleData.value || scheduleData.value.source !== "live") return false;
  if (props.schedules.length === 0) return false;
  if (props.isToday && (props.mode !== "scheduled" || isOutdatedToday.value)) {
    return false;
  }
  return true;
});

const formattedExportUpdatedAt = computed(() =>
  formatProviderUpdateStamp(
    scheduleData.value?.updatedAt,
    scheduleData.value?.dateLabel,
  ),
);

const handleDownload = () => {
  if (!canDownload.value) return;

  const dayTitle = props.isToday ? t.value.dayToday : t.value.dayTomorrow;
  const dateLabel = props.isToday
    ? scheduleData.value?.dateLabel
    : scheduleData.value?.tomorrow?.dateLabel;
  const safeDate = (dateLabel || "").replace(/\./g, "-");
  const daySlug = props.isToday ? "today" : "tomorrow";
  const fileName = `energy-tracker-${region.value}-${daySlug}${safeDate ? `-${safeDate}` : ""}.png`;

  exportScheduleTableToPng({
    schedules: props.schedules,
    regionLabel: currentRegionLabel.value,
    dayTitle,
    dateLabel,
    updatedAt: formattedExportUpdatedAt.value || undefined,
    isDark: isDark.value,
    selectedGroup: null,
    currentHour: props.currentHour,
    isToday: false,
    labels: {
      colGroup: t.value.colGroup,
      updatedAt: t.value.updatedAt,
      legendYes: t.value.legendYes,
      legendNo: t.value.legendNo,
      legendFirst: t.value.legendFirst,
      legendSecond: t.value.legendSecond,
    },
    fileName,
  });
};
</script>

<template>
  <button
    v-if="canDownload"
    type="button"
    class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-emerald-500/70 hover:bg-emerald-50/70 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
    @click="handleDownload">
    <svg
      class="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
    <span>{{ t.downloadSchedule }}</span>
  </button>
</template>
