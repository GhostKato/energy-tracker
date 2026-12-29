<script setup lang="ts">
import { REGIONS, getRegionInfo, type RegionId } from "~~/shared/utils/regions";

defineProps<{
  compact?: boolean;
}>();

const { region, setRegion, lang } = useSettings();
const { refresh } = useSchedule();

const isOpen = ref(false);
const menuRef = ref<HTMLElement | null>(null);

const langKey = computed(() => (lang.value === "ua" ? "uk" : lang.value));

const currentRegionInfo = computed(() => getRegionInfo(region.value));
const currentRegionLabel = computed(
  () => currentRegionInfo.value.labels[langKey.value],
);
const currentRegionShortLabel = computed(
  () => currentRegionInfo.value.shortLabels[langKey.value],
);

const selectRegion = async (id: RegionId) => {
  isOpen.value = false;
  if (region.value === id) return;
  await setRegion(id);
  await refresh();
};

const handleOutsideClick = (e: MouseEvent) => {
  if (
    isOpen.value &&
    menuRef.value &&
    !menuRef.value.contains(e.target as Node)
  ) {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener("click", handleOutsideClick);
});
</script>

<template>
  <div ref="menuRef" class="relative inline-block">
    <button
      type="button"
      class="inline-flex h-9 items-center gap-1.5 rounded-xl border bg-slate-100/90 text-xs font-extrabold transition dark:bg-slate-800"
      :class="[
        compact ? 'px-2.5' : 'px-3.5',
        isOpen
          ? 'border-emerald-500/80 text-slate-900 ring-1 ring-emerald-500/30 dark:border-emerald-500/70 dark:text-white'
          : 'border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-200/80 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700',
      ]"
      @click="isOpen = !isOpen">
      <svg
        class="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
        viewBox="0 0 20 20"
        fill="currentColor">
        <path
          fill-rule="evenodd"
          d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.976.544l.062.029.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z"
          clip-rule="evenodd" />
      </svg>
      <span>{{ compact ? currentRegionShortLabel : currentRegionLabel }}</span>
      <svg
        class="h-3.5 w-3.5 opacity-60 transition-transform duration-200"
        :class="isOpen ? 'rotate-180' : ''"
        viewBox="0 0 20 20"
        fill="currentColor">
        <path
          fill-rule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clip-rule="evenodd" />
      </svg>
    </button>

    <div
      v-if="isOpen"
      class="absolute right-0 z-50 mt-2 w-[270px] max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <button
        v-for="item in REGIONS"
        :key="item.id"
        type="button"
        class="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition"
        :class="
          region === item.id
            ? 'border-emerald-500/70 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/60 dark:bg-emerald-950/60 dark:text-emerald-400'
            : 'border-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
        "
        @click="selectRegion(item.id)">
        <span>{{ item.labels[langKey] }}</span>
        <span
          class="ml-2 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide"
          :class="
            region === item.id
              ? 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
          ">
          {{ item.shortLabels[langKey] }}
        </span>
      </button>
    </div>
  </div>
</template>
