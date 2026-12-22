<script setup lang="ts">
const {
  notifyGroups,
  isTelegramLinked,
  isTelegramActive,
  rawSchedules,
  toggleNotifyGroup,
  clearNotifyGroups,
  telegramBotLink,
} = useSchedule();

const { t } = useSettings();

const buttonLabel = computed(() => {
  if (notifyGroups.value.length === 0) return t.value.btnNotifyDefault;
  if (notifyGroups.value.length === 1) return t.value.btnSubscribeOne;
  return t.value.btnSubscribeMany;
});
</script>

<template>
  <section
    class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div
      class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <h2
            class="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {{ t.notificationsTitle }}
          </h2>
          <span
            v-if="notifyGroups.length > 0"
            class="inline-flex items-center gap-1.5 rounded-md bg-sky-100 px-2.5 py-0.5 text-xs font-extrabold text-sky-900 dark:bg-sky-950 dark:text-sky-300">
            {{ t.selectedBadge }}: {{ notifyGroups.join(", ") }}
            <button
              type="button"
              :title="t.clearSelection"
              class="ml-0.5 text-sky-700 hover:text-sky-950 dark:text-sky-400 dark:hover:text-white"
              @click="clearNotifyGroups">
              ✕
            </button>
          </span>
          <span
            v-if="isTelegramLinked && isTelegramActive"
            class="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {{ t.subscribedBadge }}
          </span>
          <span
            v-else-if="isTelegramLinked && !isTelegramActive"
            class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {{ t.disabledBadge }}
          </span>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="g in rawSchedules"
            :key="g.id"
            type="button"
            class="rounded-xl border px-3.5 py-1.5 text-sm font-bold transition"
            :class="
              notifyGroups.includes(g.id)
                ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            "
            @click="toggleNotifyGroup(g.id)">
            {{ g.id }}
          </button>
        </div>

        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ t.botHintBefore }} <code>4.1 4.2</code> {{ t.botHintMiddle }}
          <code>/stop</code>.
        </p>
      </div>

      <div class="shrink-0">
        <a
          :href="telegramBotLink"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex w-full lg:w-auto items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600">
          <svg
            class="h-5 w-5 fill-current shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true">
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
          </svg>
          <span>{{ buttonLabel }}</span>
        </a>
      </div>
    </div>
  </section>
</template>
