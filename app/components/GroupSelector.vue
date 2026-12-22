<script setup lang="ts">
const { selectedGroup, rawSchedules, selectGroup, telegramBotLink } =
  useSchedule();
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div
      class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-500">
            Оберіть вашу групу (м. Одеса):
          </h2>
          <span
            v-if="selectedGroup"
            class="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-800">
            Обрано: {{ selectedGroup }}
            <button
              type="button"
              title="Скинути вибір"
              class="ml-0.5 text-emerald-700 hover:text-emerald-950"
              @click="selectGroup(null)">
              ✕
            </button>
          </span>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="g in rawSchedules"
            :key="g.id"
            type="button"
            class="rounded-lg border px-3 py-1.5 text-xs font-bold transition"
            :class="
              selectedGroup === g.id
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            "
            @click="selectGroup(g.id)">
            {{ g.id }}
          </button>
        </div>

        <p class="text-[11px] text-slate-500">
          Не знаєте свою чергу? Перевірте її на сайті
          <a
            href="https://www.dtek-oem.com.ua/ua/shutdowns"
            target="_blank"
            rel="noopener noreferrer"
            class="font-semibold text-slate-700 underline hover:text-emerald-700">
            ДТЕК Одеські електромережі </a
          >.
        </p>
      </div>

      <div class="shrink-0">
        <a
          :href="telegramBotLink"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex w-full lg:w-auto items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-sky-600">
          <svg
            class="h-5 w-5 fill-current shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true">
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
          </svg>
          <span>
            {{
              selectedGroup
                ? `Отримувати графік групи ${selectedGroup} в Telegram`
                : "Отримувати сповіщення в Telegram"
            }}
          </span>
        </a>
      </div>
    </div>
  </section>
</template>
