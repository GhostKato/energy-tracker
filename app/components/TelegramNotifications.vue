<script setup lang="ts">
const {
  notifyGroups,
  isTelegramLinked,
  isTelegramActive,
  isCurrentSelectionSubscribed,
  rawSchedules,
  toggleNotifyGroup,
  clearNotifyGroups,
  unsubscribeFromWebsite,
  telegramBotLink,
} = useSchedule();

const { t, region } = useSettings();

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
  const baseIds = new Set(base.map((g) => g.id));
  const extraSelected = all.filter(
    (g) => notifyGroups.value.includes(g.id) && !baseIds.has(g.id),
  );

  return [...extraSelected, ...base];
});

const buttonLabel = computed(() => {
  if (isCurrentSelectionSubscribed.value) return t.value.btnUnsubscribe;
  if (notifyGroups.value.length === 0) return t.value.btnNotifyDefault;
  if (notifyGroups.value.length === 1) return t.value.btnSubscribeOne;
  return t.value.btnSubscribeMany;
});

const handleTelegramAction = async () => {
  if (isCurrentSelectionSubscribed.value) {
    await unsubscribeFromWebsite();
    return;
  }
  window.open(telegramBotLink.value, "_blank", "noopener,noreferrer");
};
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
            class="inline-flex items-center rounded-full border border-sky-300 bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800 dark:border-sky-800 dark:bg-sky-950/80 dark:text-sky-300">
            {{ t.subscribedBadge }}
          </span>
          <span
            v-else-if="isTelegramLinked && !isTelegramActive"
            class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {{ t.disabledBadge }}
          </span>
        </div>

        <div v-if="hasManyGroups" class="relative max-w-xs">
          <input
            v-model="searchQuery"
            type="text"
            inputmode="decimal"
            :placeholder="t.searchGroupPlaceholder"
            class="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-8 text-sm font-semibold text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-sky-500 dark:focus:bg-slate-800" />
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
              notifyGroups.includes(g.id)
                ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            "
            @click="toggleNotifyGroup(g.id)">
            {{ g.id }}
          </button>

          <button
            v-if="hasManyGroups && !searchQuery.trim()"
            type="button"
            class="rounded-xl border border-sky-400/80 bg-sky-50/70 px-3.5 py-1.5 text-sm font-bold text-sky-800 transition hover:bg-sky-100 dark:border-sky-700/80 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/70"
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

        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ t.botHintBefore }} <code>4.1 4.2</code> {{ t.botHintMiddle }}
          <code>/stop</code>.
        </p>
      </div>

      <div class="shrink-0">
        <button
          type="button"
          class="inline-flex w-full lg:w-auto items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition cursor-pointer"
          :class="
            isCurrentSelectionSubscribed
              ? 'bg-rose-500 hover:bg-rose-600'
              : 'bg-sky-500 hover:bg-sky-600'
          "
          @click="handleTelegramAction">
          <svg
            class="h-5 w-5 fill-current shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true">
            <path
              d="M21.9 4.6c.3-1.3-.9-2.3-2.1-1.8L2.8 9.6c-1.2.5-1.2 2.2.1 2.6l4.4 1.4 1.7 5.3c.3 1 1.6 1.3 2.4.6l2.5-2.3 4.6 3.4c1 .7 2.4.2 2.7-1l2.7-15zM9.4 13.1l8.4-5.3c.2-.1.4.2.2.4l-6.9 6.3-.3 3.2-1.4-4.6z" />
          </svg>

          <span>{{ buttonLabel }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
