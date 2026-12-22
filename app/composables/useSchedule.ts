import type { GroupSchedule } from "../types/schedule";

export const useSchedule = () => {
  const selectedGroup = useState<string | null>("selectedGroup", () => null);
  const notifyGroups = useState<string[]>("notifyGroups", () => []);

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

    const savedNotify = localStorage.getItem("energy_notify_groups");
    if (savedNotify) {
      try {
        const parsed = JSON.parse(savedNotify);
        if (Array.isArray(parsed)) notifyGroups.value = parsed;
      } catch {
        notifyGroups.value = [];
      }
    }
  });

  const rawSchedules = computed<GroupSchedule[]>(() => {
    return scheduleData.value?.schedules || [];
  });

  const activeGroupSchedule = computed<GroupSchedule | null>(() => {
    if (!selectedGroup.value) return null;
    return rawSchedules.value.find((g) => g.id === selectedGroup.value) || null;
  });

  const selectGroup = (groupId: string | null) => {
    selectedGroup.value = groupId;
    if (groupId) {
      localStorage.setItem("energy_group", groupId);
    } else {
      localStorage.removeItem("energy_group");
    }
  };

  const toggleNotifyGroup = (groupId: string) => {
    const exists = notifyGroups.value.includes(groupId);
    const updated = exists
      ? notifyGroups.value.filter((id) => id !== groupId)
      : [...notifyGroups.value, groupId].sort();

    notifyGroups.value = updated;
    localStorage.setItem("energy_notify_groups", JSON.stringify(updated));
  };

  const clearNotifyGroups = () => {
    notifyGroups.value = [];
    localStorage.removeItem("energy_notify_groups");
  };

  const telegramBotLink = computed(() => {
    const base = ["https://", "t.me/ghostkato_energy_tracker_bot"].join("");
    if (notifyGroups.value.length === 0) return base;

    const encoded = notifyGroups.value
      .map((id) => id.replace(".", "_"))
      .join("-");
    return `${base}?start=groups_${encoded}`;
  });

  return {
    selectedGroup,
    notifyGroups,
    pending,
    scheduleData,
    rawSchedules,
    activeGroupSchedule,
    selectGroup,
    toggleNotifyGroup,
    clearNotifyGroups,
    refresh,
    telegramBotLink,
  };
};
