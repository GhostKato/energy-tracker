import { translations, type AppLang } from "../utils/translations";
import {
  DEFAULT_REGION,
  getRegionInfo,
  normalizeRegion,
  type RegionId,
} from "../../shared/utils/regions";

function getKyivHour(): number {
  const hourStr = new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    hour12: false,
    timeZone: "Europe/Kyiv",
  });
  return Number(hourStr);
}

function isNightBySchedule(hour: number): boolean {
  return hour < 7 || hour >= 20;
}

export const useSettings = () => {
  const lang = useState<AppLang>("appLang", () => "ua");
  const region = useState<RegionId>("appRegion", () => DEFAULT_REGION);
  const autoTheme = useState<boolean>("appAutoTheme", () => true);
  const manualDark = useState<boolean>("appManualDark", () => false);
  const kyivHourNow = useState<number>("appKyivHour", () => getKyivHour());

  const t = computed(() => translations[lang.value]);

  const currentRegionInfo = computed(() => getRegionInfo(region.value));

  const currentRegionLabel = computed(() => {
    const key = lang.value === "ua" ? "uk" : lang.value;
    return currentRegionInfo.value.labels[key];
  });

  const isDark = computed(() => {
    if (autoTheme.value) {
      return isNightBySchedule(kyivHourNow.value);
    }
    return manualDark.value;
  });

  const applyDarkClass = (dark: boolean) => {
    if (import.meta.client) {
      document.documentElement.classList.toggle("dark", dark);
    }
  };

  watch(isDark, (val) => {
    applyDarkClass(val);
  });

  let checkTimer: ReturnType<typeof setInterval> | null = null;

  onMounted(() => {
    const savedLang = localStorage.getItem("energy_lang") as AppLang | null;
    if (savedLang && ["ua", "en", "ru"].includes(savedLang)) {
      lang.value = savedLang;
    }

    const savedRegion = localStorage.getItem("energy_region");
    if (savedRegion) {
      region.value = normalizeRegion(savedRegion);
    }

    const savedAuto = localStorage.getItem("energy_theme_auto");
    if (savedAuto !== null) {
      autoTheme.value = savedAuto === "true";
    }

    const savedDark = localStorage.getItem("energy_theme_dark");
    if (savedDark !== null) {
      manualDark.value = savedDark === "true";
    } else {
      manualDark.value = isNightBySchedule(getKyivHour());
    }

    kyivHourNow.value = getKyivHour();
    applyDarkClass(isDark.value);

    checkTimer = setInterval(() => {
      kyivHourNow.value = getKyivHour();
    }, 30000);
  });

  onUnmounted(() => {
    if (checkTimer) clearInterval(checkTimer);
  });

  const setLang = async (newLang: AppLang, syncServer = true) => {
    lang.value = newLang;
    if (import.meta.client) {
      localStorage.setItem("energy_lang", newLang);
      const token = localStorage.getItem("energy_link_token");
      if (syncServer && token) {
        try {
          await $fetch("/api/subscription", {
            method: "POST",
            body: { token, lang: newLang },
          });
        } catch {}
      }
    }
  };

  const setRegion = async (newRegion: RegionId, syncServer = true) => {
    const normalized = normalizeRegion(newRegion);
    if (region.value === normalized) return;

    region.value = normalized;
    if (import.meta.client) {
      localStorage.setItem("energy_region", normalized);

      localStorage.removeItem("energy_group");
      localStorage.removeItem("energy_notify_groups");
      useState<string | null>("selectedGroup").value = null;
      useState<string[]>("notifyGroups").value = [];

      const token = localStorage.getItem("energy_link_token");
      if (syncServer && token) {
        try {
          await $fetch("/api/subscription", {
            method: "POST",
            body: { token, region: normalized, groupIds: [] },
          });
        } catch {}
      }
    }
  };

  const setAutoTheme = (val: boolean) => {
    if (!val && autoTheme.value) {
      manualDark.value = isNightBySchedule(kyivHourNow.value);
      if (import.meta.client) {
        localStorage.setItem("energy_theme_dark", String(manualDark.value));
      }
    }

    autoTheme.value = val;
    if (import.meta.client) {
      localStorage.setItem("energy_theme_auto", String(val));
      if (val) {
        kyivHourNow.value = getKyivHour();
      }
    }
  };

  const setManualDark = (val: boolean) => {
    if (autoTheme.value) return;
    manualDark.value = val;
    if (import.meta.client) {
      localStorage.setItem("energy_theme_dark", String(val));
    }
  };

  return {
    lang,
    region,
    currentRegionInfo,
    currentRegionLabel,
    t,
    autoTheme,
    manualDark,
    isDark,
    setLang,
    setRegion,
    setAutoTheme,
    setManualDark,
  };
};
