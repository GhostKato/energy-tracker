import { REGIONS, type RegionId } from "../../shared/utils/regions";
import { getBotTexts, type BotLang } from "./telegramTexts";

const ALL_GROUPS = [
  "1.1",
  "1.2",
  "2.1",
  "2.2",
  "3.1",
  "3.2",
  "4.1",
  "4.2",
  "5.1",
  "5.2",
  "6.1",
  "6.2",
];

export function buildGroupsKeyboard(
  selectedGroups: string[],
  lang: BotLang = "ua",
) {
  const L = getBotTexts(lang);
  const rows: Array<Array<{ text: string; callback_data: string }>> = [];

  for (let i = 0; i < ALL_GROUPS.length; i += 4) {
    const chunk = ALL_GROUPS.slice(i, i + 4);
    rows.push(
      chunk.map((grp) => {
        const isSelected = selectedGroups.includes(grp);
        return {
          text: isSelected ? `✅ ${grp}` : grp,
          callback_data: `toggle_grp_${grp}`,
        };
      }),
    );
  }

  rows.push([
    { text: L.btnClearAll, callback_data: "clear_grps" },
    { text: L.btnDone, callback_data: "done_grps" },
  ]);

  return { inline_keyboard: rows };
}

export function buildRegionsKeyboard(
  currentRegion: RegionId,
  lang: BotLang = "ua",
) {
  const key = lang === "ua" ? "uk" : lang;
  return {
    inline_keyboard: REGIONS.map((r) => [
      {
        text: r.id === currentRegion ? `✅ ${r.labels[key]}` : r.labels[key],
        callback_data: `set_reg_${r.id}`,
      },
    ]),
  };
}

export function buildScheduleKeyboard(lang: BotLang = "ua") {
  const L = getBotTexts(lang);
  return {
    inline_keyboard: [
      [{ text: L.btnStatus, callback_data: "refresh_status" }],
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
