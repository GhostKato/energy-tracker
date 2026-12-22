import type { GroupSchedule } from "../types/schedule";

export const useSchedule = () => {
  const selectedGroup = useState<string | null>("selectedGroup", () => null);

  // Загружаем актуальный график с нашего Nuxt API
  const {
    data: scheduleData,
    pending,
    refresh,
  } = useFetch("/api/schedule", {
    key: "odesa-schedule-data",
  });

  onMounted(() => {
    const savedGroup = localStorage.getItem("energy_group");
    if (savedGroup) selectedGroup.value = savedGroup;
  });

  const rawSchedules = computed<GroupSchedule[]>(() => {
    return scheduleData.value?.schedules || [];
  });

  const sortedSchedules = computed(() => {
    if (!selectedGroup.value) return rawSchedules.value;
    return [...rawSchedules.value].sort((a, b) => {
      if (a.id === selectedGroup.value) return -1;
      if (b.id === selectedGroup.value) return 1;
      return 0;
    });
  });

  const selectGroup = (groupId: string | null) => {
    selectedGroup.value = groupId;
    if (groupId) {
      localStorage.setItem("energy_group", groupId);
    } else {
      localStorage.removeItem("energy_group");
    }
  };

  const telegramBotLink = computed(() => {
    const base = ["https://", "t.me/ghostkato_energy_tracker_bot"].join("");
    return selectedGroup.value
      ? `${base}?start=group_${selectedGroup.value.replace(".", "_")}`
      : base;
  });

  return {
    selectedGroup,
    pending,
    scheduleData,
    rawSchedules,
    sortedSchedules,
    selectGroup,
    refresh,
    telegramBotLink,
  };
};
