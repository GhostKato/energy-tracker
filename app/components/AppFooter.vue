<script setup lang="ts">
const START_YEAR = 2026;
const currentYear = new Date().getFullYear();
const yearLabel =
  currentYear > START_YEAR ? `${START_YEAR}–${currentYear}` : `${START_YEAR}`;
</script>

<template>
  <footer
    class="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
    <div class="mx-auto flex max-w-[1440px] justify-center px-4 py-4">
      <a
        href="https://www.linkedin.com/in/maksym-osadchenko"
        target="_blank"
        rel="noopener noreferrer"
        class="group inline-flex items-center gap-2.5 whitespace-nowrap rounded-xl border border-transparent px-3.5 py-1.5 transition-all duration-200 hover:border-slate-300 active:scale-[0.98] dark:hover:border-slate-600">
        <img
          src="/logo_dev_2d_transp_light.png"
          alt="GhostKato"
          class="block h-[26px] w-[26px] object-contain transition-all duration-200 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(100,116,139,0.55)] dark:hidden" />
        <img
          src="/logo_dev_2d_transp_dark.png"
          alt="GhostKato"
          class="hidden h-[26px] w-[26px] object-contain transition-all duration-200 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(148,163,184,0.65)] dark:block" />
        <span
          class="text-sm text-slate-600/80 transition-colors group-hover:text-slate-900 dark:text-slate-300/75 dark:group-hover:text-white">
          Developed by
          <strong class="font-semibold text-slate-900 dark:text-white"
            >GhostKato</strong
          >
          &copy; {{ yearLabel }}
        </span>
      </a>
    </div>
  </footer>
</template>
