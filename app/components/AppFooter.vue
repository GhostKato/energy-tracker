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
        class="group inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/90 px-4 py-1.5 text-sm text-slate-600 transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white">
        <img
          src="/logo_dev_2d_transp_light.png"
          alt="GhostKato"
          class="h-6 w-6 object-contain transition-transform duration-200 group-hover:scale-110 dark:hidden" />
        <img
          src="/logo_dev_2d_transp_dark.png"
          alt="GhostKato"
          class="hidden h-6 w-6 object-contain transition-transform duration-200 group-hover:scale-110 dark:block" />
        <span>
          Developed by
          <strong class="font-bold text-slate-900 dark:text-white"
            >GhostKato</strong
          >
          &copy; {{ yearLabel }}
        </span>
      </a>
    </div>
  </footer>
</template>
