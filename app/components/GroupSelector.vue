<script setup lang="ts">
import { isScheduleDateOutdated } from "../../shared/utils/dateFormat";

const { selectedGroup, rawSchedules, selectGroup, scheduleData, activeDay } =
  useSchedule();
const { lang, region, currentRegionInfo, t } = useSettings();

const isHiddenByInactiveSchedule = computed(() => {
  if (activeDay.value !== "today") return false;
  if (scheduleData.value?.source !== "live") return false;
  if (isScheduleDateOutdated(scheduleData.value?.dateLabel)) return true;
  return (
    scheduleData.value?.mode === "emergency" ||
    scheduleData.value?.mode === "no_outages"
  );
});

const langKey = computed(() => (lang.value === "ua" ? "uk" : lang.value));

const COLLAPSE_THRESHOLD = 18;
const INITIAL_VISIBLE_COUNT = 15;

const searchQuery = ref("");
const isExpanded = ref(false);

watch(region, () => {
  searchQuery.value = "";
  isExpanded.value = false;
});

const hasManyGroups = computed(
  () => rawSchedules.value.length > COLLAPSE_THRESHOLD,
);

const visibleSchedules = computed(() => {
  const all = rawSchedules.value;
  if (!hasManyGroups.value) return all;

  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    return all.filter((g) => g.id.toLowerCase().includes(q));
  }

  if (isExpanded.value) return all;

  const base = all.slice(0, INITIAL_VISIBLE_COUNT);
  if (selectedGroup.value && !base.some((g) => g.id === selectedGroup.value)) {
    const selectedItem = all.find((g) => g.id === selectedGroup.value);
    if (selectedItem) {
      return [selectedItem, ...base];
    }
  }
  return base;
});
</script>

<template>
  <section
    v-if="!isHiddenByInactiveSchedule"
    class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2.5">
          <h2
            class="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {{ t.pageDisplayTitle }}
          </h2>
          <span
            v-if="selectedGroup"
            class="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {{ t.selectedBadge }}: {{ selectedGroup }}
            <button
              type="button"
              :title="t.resetChoice"
              class="ml-0.5 text-emerald-700 hover:text-emerald-950 dark:text-emerald-400 dark:hover:text-white"
              @click="selectGroup(null)">
              ✕
            </button>
          </span>
        </div>

        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ t.dontKnowQueue }}
          <a
            :href="currentRegionInfo.operatorUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="font-semibold text-slate-700 underline hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400">
            {{ currentRegionInfo.operatorName[langKey] }} </a
          >.
        </p>
      </div>

      <div v-if="hasManyGroups" class="relative max-w-xs">
        <input
          v-model="searchQuery"
          type="text"
          inputmode="decimal"
          :placeholder="t.searchGroupPlaceholder"
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-8 text-sm font-semibold text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:bg-slate-800" />
        <button
          v-if="searchQuery"
          type="button"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-white"
          @click="searchQuery = ''">
          ✕
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="g in visibleSchedules"
          :key="g.id"
          type="button"
          class="rounded-xl border px-3.5 py-1.5 text-sm font-bold transition"
          :class="
            selectedGroup === g.id
              ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          "
          @click="selectGroup(g.id)">
          {{ g.id }}
        </button>

        <button
          v-if="hasManyGroups && !searchQuery.trim()"
          type="button"
          class="rounded-xl border border-emerald-400/80 bg-emerald-50/70 px-3.5 py-1.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-700/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/70"
          @click="isExpanded = !isExpanded">
          {{
            isExpanded
              ? `${t.collapseGroups} ▴`
              : `${t.showAllGroups(rawSchedules.length)} ▾`
          }}
        </button>
      </div>

      <p
        v-if="
          hasManyGroups && searchQuery.trim() && visibleSchedules.length === 0
        "
        class="text-xs font-medium text-slate-500 dark:text-slate-400">
        {{ t.noGroupsFound }}
      </p>
    </div>
  </section>
</template>
