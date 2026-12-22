<script setup lang="ts">
const currentHour = new Date().getHours();
const { selectedGroup, sortedSchedules } = useSchedule();
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900">
    <AppHeader />

    <main class="mx-auto max-w-[1440px] space-y-5 px-4 py-5">
      <AddressSearch />

      <section class="space-y-2">
        <div class="flex items-center justify-between px-1">
          <h2 class="text-sm font-bold text-slate-800">
            Графік відключень на сьогодні
          </h2>
          <span class="text-xs text-slate-500">
            Поточний час: {{ String(currentHour).padStart(2, "0") }}:00
          </span>
        </div>

        <ScheduleTable
          :schedules="sortedSchedules"
          :selected-group="selectedGroup"
          :current-hour="currentHour" />
      </section>
    </main>
  </div>
</template>
