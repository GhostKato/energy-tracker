<script setup lang="ts">
const { isDark } = useSettings();
const isOpen = ref(false);
const menuRef = ref<HTMLElement | null>(null);

const handleClickOutside = (e: MouseEvent) => {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
};

onMounted(() => document.addEventListener("click", handleClickOutside));
onUnmounted(() => document.removeEventListener("click", handleClickOutside));
</script>

<template>
  <div ref="menuRef" class="relative">
    <button
      type="button"
      aria-label="Theme settings"
      class="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/90 text-slate-700 transition hover:bg-slate-200/80 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      @click="isOpen = !isOpen">
      <!-- Луна / Солнце -->
      <svg
        v-if="isDark"
        class="h-4.5 w-4.5 text-yellow-200"
        viewBox="0 0 24 24"
        fill="currentColor">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <svg
        v-else
        class="h-4.5 w-4.5 text-[#C9A227]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2">
        <circle cx="12" cy="12" r="4" />
        <path
          d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    </button>

    <div
      v-if="isOpen"
      class="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <ThemeSwitches />
    </div>
  </div>
</template>
