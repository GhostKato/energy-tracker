import { REGIONS, type RegionId } from "../../shared/utils/regions";
import { FALLBACK_GROUP_IDS } from "./providers";
import { BOT_ICONS } from "./telegramIcons";
import { getBotTexts, type BotLang } from "./telegramTexts";

const GROUPS_PAGE_SIZE = 18;

export function buildGroupsKeyboard(
  selectedGroups: string[],
  lang: BotLang = "ua",
  availableGroups: string[] = FALLBACK_GROUP_IDS,
  page: number = 0,
) {
  const L = getBotTexts(lang);
  const groups =
    availableGroups.length > 0 ? availableGroups : FALLBACK_GROUP_IDS;

  const isPaginated = groups.length > GROUPS_PAGE_SIZE;
  const totalPages = isPaginated
    ? Math.ceil(groups.length / GROUPS_PAGE_SIZE)
    : 1;
  const safePage = Math.max(0, Math.min(page, totalPages - 1));

  const visibleGroups = isPaginated
    ? groups.slice(
        safePage * GROUPS_PAGE_SIZE,
        (safePage + 1) * GROUPS_PAGE_SIZE,
      )
    : groups;

  const cols = groups.length > 12 ? 3 : 4;
  const rows: Array<Array<{ text: string; callback_data: string }>> = [];

  for (let i = 0; i < visibleGroups.length; i += cols) {
    const chunk = visibleGroups.slice(i, i + cols);
    rows.push(
      chunk.map((grp) => {
        const isSelected = selectedGroups.includes(grp);
        return {
          text: isSelected ? `${BOT_ICONS.selected} ${grp}` : grp,
          callback_data: `toggle_grp_${grp}_${safePage}`,
        };
      }),
    );
  }

  if (isPaginated) {
    const prevPage = (safePage - 1 + totalPages) % totalPages;
    const nextPage = (safePage + 1) % totalPages;
    rows.push([
      { text: BOT_ICONS.prev, callback_data: `grp_page_${prevPage}` },
      { text: `${safePage + 1} / ${totalPages}`, callback_data: "grp_noop" },
      { text: BOT_ICONS.next, callback_data: `grp_page_${nextPage}` },
    ]);
  }

  rows.push([
    { text: L.btnClearAll, callback_data: `clear_grps_${safePage}` },
    { text: L.btnDone, callback_data: "done_grps" },
  ]);

  return { inline_keyboard: rows };
}

export function buildRegionsKeyboard(
  currentRegion: RegionId,
  lang: BotLang = "ua",
) {
  const key = lang === "ua" ? "uk" : lang;
  const rows: Array<Array<{ text: string; callback_data: string }>> = [];

  for (let i = 0; i < REGIONS.length; i += 2) {
    const chunk = REGIONS.slice(i, i + 2);
    rows.push(
      chunk.map((r) => ({
        text:
          r.id === currentRegion
            ? `${BOT_ICONS.selected} ${r.labels[key]}`
            : r.labels[key],
        callback_data: `set_reg_${r.id}`,
      })),
    );
  }

  return { inline_keyboard: rows };
}

const SITE_URL = "https://energy-tracker-three.vercel.app";

export function buildScheduleKeyboard(lang: BotLang = "ua") {
  const L = getBotTexts(lang);
  return {
    inline_keyboard: [
      [{ text: L.btnStatus, callback_data: "refresh_status" }],
      [{ text: L.btnSite, url: SITE_URL }],
      [
        { text: L.btnRegion, callback_data: "open_region" },
        { text: L.btnGroups, callback_data: "open_groups" },
      ],
      [
        { text: L.btnUnsubscribe, callback_data: "stop_sub" },
        { text: L.btnLang, callback_data: "open_lang" },
      ],
    ],
  };
}

export function buildResumeKeyboard(lang: BotLang = "ua") {
  const L = getBotTexts(lang);
  return {
    inline_keyboard: [[{ text: L.btnResume, callback_data: "resume_sub" }]],
  };
}
