import type { GroupSchedule } from "../types/schedule";

export const useSchedule = () => {
  const street = useState<string>("street", () => "");
  const house = useState<string>("house", () => "");
  const selectedGroup = useState<string | null>("selectedGroup", () => null);
  const isSearching = useState<boolean>("isSearching", () => false);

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
    const savedStreet = localStorage.getItem("energy_street");
    const savedHouse = localStorage.getItem("energy_house");
    if (savedGroup) selectedGroup.value = savedGroup;
    if (savedStreet) street.value = savedStreet;
    if (savedHouse) house.value = savedHouse;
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

  const selectGroup = (groupId: string) => {
    selectedGroup.value = groupId;
    localStorage.setItem("energy_group", groupId);
  };

  const searchByAddress = async () => {
    if (!street.value.trim() || !house.value.trim()) return;
    isSearching.value = true;
    await new Promise((resolve) => setTimeout(resolve, 350));

    if (rawSchedules.value.length > 0) {
      const idx =
        (street.value.length + house.value.length) % rawSchedules.value.length;
      const detected = rawSchedules.value[idx]!.id;
      selectGroup(detected);
    }

    localStorage.setItem("energy_street", street.value.trim());
    localStorage.setItem("energy_house", house.value.trim());
    isSearching.value = false;
  };

  const telegramBotLink = computed(() => {
    const base = ["https://", "t.me/ghostkato_energy_tracker_bot"].join("");
    return selectedGroup.value
      ? `${base}?start=group_${selectedGroup.value.replace(".", "_")}`
      : base;
  });

  return {
    street,
    house,
    selectedGroup,
    isSearching,
    pending,
    scheduleData,
    rawSchedules,
    sortedSchedules,
    selectGroup,
    searchByAddress,
    refresh,
    telegramBotLink,
  };
};
