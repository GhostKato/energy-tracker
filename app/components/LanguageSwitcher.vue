<script setup lang="ts">
import type { AppLang } from "../utils/translations";

const { lang, setLang } = useSettings();
const langs: AppLang[] = ["en", "ua", "ru"];
</script>

<template>
  <div
    class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-700 dark:bg-slate-800">
    <button
      v-for="code in langs"
      :key="code"
      type="button"
      class="rounded-lg px-2.5 py-1 text-xs font-extrabold uppercase transition"
      :class="
        lang === code
          ? 'bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-500/40 dark:bg-slate-900 dark:text-emerald-400 dark:ring-emerald-500/50'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
      "
      @click="setLang(code)">
      {{ code }}
    </button>
  </div>
</template>
