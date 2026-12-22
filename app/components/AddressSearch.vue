<script setup lang="ts">
const {
  street,
  house,
  selectedGroup,
  isSearching,
  rawSchedules,
  selectGroup,
  searchByAddress,
} = useSchedule();
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="grid gap-5 lg:grid-cols-12 lg:items-center">
      <div class="lg:col-span-6">
        <h2 class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Пошук за адресою (м. Одеса)
        </h2>
        <form
          class="mt-2 flex flex-col gap-2 sm:flex-row"
          @submit.prevent="searchByAddress">
          <input
            v-model="street"
            type="text"
            placeholder="Вулиця (напр. Дерибасівська)"
            class="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20" />
          <input
            v-model="house"
            type="text"
            placeholder="Будинок"
            class="w-full sm:w-24 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20" />
          <button
            type="submit"
            :disabled="isSearching"
            class="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50">
            {{ isSearching ? "..." : "Знайти" }}
          </button>
        </form>
      </div>

      <div
        class="border-t border-slate-100 pt-3 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-500">
            Або оберіть групу
          </h2>
          <span
            v-if="selectedGroup"
            class="text-xs font-semibold text-amber-600">
            Обрано: {{ selectedGroup }}
          </span>
        </div>
        <div class="mt-2 flex flex-wrap gap-1.5">
          <button
            v-for="g in rawSchedules"
            :key="g.id"
            type="button"
            @click="selectGroup(g.id)"
            class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition"
            :class="
              selectedGroup === g.id
                ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            ">
            {{ g.id }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
