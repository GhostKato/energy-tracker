import type { GroupSchedule } from "../types/schedule";
import type { AppLang } from "../utils/translations";
import { DEFAULT_REGION, type RegionId } from "../../shared/utils/regions";

export const useSchedule = () => {
  const selectedGroup = useState<string | null>("selectedGroup", () => null);
  const notifyGroups = useState<string[]>("notifyGroups", () => []);
  const linkToken = useState<string>("linkToken", () => "");
  const isTelegramLinked = useState<boolean>("isTelegramLinked", () => false);
  const isTelegramActive = useState<boolean>("isTelegramActive", () => false);
  const serverRegion = useState<RegionId>("serverRegion", () => DEFAULT_REGION);
  const serverGroupIds = useState<string[]>("serverGroupIds", () => []);
  const activeDay = useState<"today" | "tomorrow">("activeDay", () => "today");

  const { lang, region, setLang, setRegion } = useSettings();

  const {
    data: scheduleData,
    pending,
    refresh,
  } = useFetch("/api/schedule", {
    key: computed(() => `region-schedule-${region.value}`),
    query: { region },
    watch: [region],
  });

  watch(region, () => {
    activeDay.value = "today";
  });

  watch(
    () => scheduleData.value?.tomorrow,
    (val) => {
      if (!val && activeDay.value === "tomorrow") {
        activeDay.value = "today";
      }
    },
  );

  const hasTomorrow = computed(() => Boolean(scheduleData.value?.tomorrow));

  const syncSubscriptionFromServer = async (token: string) => {
    if (!token) return;
    try {
      const res = await $fetch<{
        linked: boolean;
        active: boolean;
        groupIds: string[];
        lang?: AppLang;
        region?: RegionId;
      }>(`/api/subscription?token=${encodeURIComponent(token)}`);

      isTelegramLinked.value = res.linked;
      isTelegramActive.value = res.active;

      if (res.linked) {
        if (res.lang && ["ua", "en", "ru"].includes(res.lang)) {
          await setLang(res.lang, false);
        }

        if (res.region) {
          serverRegion.value = res.region;
          if (res.region !== region.value) {
            await setRegion(res.region, false);
            selectedGroup.value = null;
            localStorage.removeItem("energy_group");
          }
        }

        if (res.active) {
          serverGroupIds.value = [...res.groupIds];
          notifyGroups.value = res.groupIds;
          if (res.groupIds.length > 0) {
            localStorage.setItem(
              "energy_notify_groups",
              JSON.stringify(res.groupIds),
            );
          } else {
            localStorage.removeItem("energy_notify_groups");
          }
        } else {
          serverGroupIds.value = [];
          notifyGroups.value = [];
          localStorage.removeItem("energy_notify_groups");
        }
      }
    } catch {}
  };

  const isCurrentSelectionSubscribed = computed(() => {
    if (!isTelegramLinked.value || !isTelegramActive.value) return false;
    if (region.value !== serverRegion.value) return false;
    if (notifyGroups.value.length !== serverGroupIds.value.length) return false;
    const sortedLocal = [...notifyGroups.value].sort();
    const sortedServer = [...serverGroupIds.value].sort();
    return sortedLocal.every((val, idx) => val === sortedServer[idx]);
  });

  let visibilityHandler: (() => void) | null = null;

  onMounted(async () => {
    const savedGroup = localStorage.getItem("energy_group");
    if (savedGroup) selectedGroup.value = savedGroup;

    let token = localStorage.getItem("energy_link_token");
    if (!token) {
      token = `u${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem("energy_link_token", token);
    }
    linkToken.value = token;

    const savedNotify = localStorage.getItem("energy_notify_groups");
    if (savedNotify) {
      try {
        const parsed = JSON.parse(savedNotify);
        if (Array.isArray(parsed)) notifyGroups.value = parsed;
      } catch {
        notifyGroups.value = [];
      }
    }

    await syncSubscriptionFromServer(token);

    visibilityHandler = () => {
      if (document.visibilityState === "visible" && linkToken.value) {
        syncSubscriptionFromServer(linkToken.value);
      }
    };
    document.addEventListener("visibilitychange", visibilityHandler);
  });

  onUnmounted(() => {
    if (visibilityHandler) {
      document.removeEventListener("visibilitychange", visibilityHandler);
    }
  });

  const rawSchedules = computed<GroupSchedule[]>(() => {
    if (activeDay.value === "tomorrow" && scheduleData.value?.tomorrow) {
      return scheduleData.value.tomorrow.schedules;
    }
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
      : [...notifyGroups.value, groupId].sort((a, b) =>
          a.localeCompare(b, undefined, { numeric: true }),
        );

    notifyGroups.value = updated;
    localStorage.setItem("energy_notify_groups", JSON.stringify(updated));
  };

  const clearNotifyGroups = () => {
    notifyGroups.value = [];
    localStorage.removeItem("energy_notify_groups");
  };

  const unsubscribeFromWebsite = async () => {
    if (!linkToken.value) return;
    try {
      await $fetch("/api/subscription", {
        method: "POST",
        body: { token: linkToken.value, active: false },
      });
      isTelegramActive.value = false;
      serverGroupIds.value = [];
    } catch {}
  };

  const telegramBotLink = computed(() => {
    const base = ["https://", "t.me/ghostkato_energy_tracker_bot"].join("");
    const tokenPart = linkToken.value ? `t_${linkToken.value}` : "";
    const langPart = `l_${lang.value}`;
    const regionPart = `r_${region.value}`;
    const groupsPart =
      notifyGroups.value.length > 0
        ? `g_${notifyGroups.value.map((id) => id.replace(".", "_")).join("-")}`
        : "";

    const payload = [tokenPart, langPart, regionPart, groupsPart]
      .filter(Boolean)
      .join("_");
    return payload ? `${base}?start=${payload}` : base;
  });

  return {
    selectedGroup,
    notifyGroups,
    isTelegramLinked,
    isTelegramActive,
    isCurrentSelectionSubscribed,
    activeDay,
    hasTomorrow,
    pending,
    scheduleData,
    rawSchedules,
    activeGroupSchedule,
    selectGroup,
    toggleNotifyGroup,
    clearNotifyGroups,
    unsubscribeFromWebsite,
    refresh,
    telegramBotLink,
  };
};
