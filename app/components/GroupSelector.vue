<script setup lang="ts">
const { selectedGroup, rawSchedules, selectGroup } = useSchedule();
const { lang, currentRegionInfo, t } = useSettings();

const langKey = computed(() => (lang.value === "ua" ? "uk" : lang.value));
</script>

<template>
  <section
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
            :href="currentRegionInfo.dtekUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="font-semibold text-slate-700 underline hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400">
            {{ currentRegionInfo.operatorName[langKey] }} </a
          >.
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="g in rawSchedules"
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
      </div>
    </div>
  </section>
</template>
