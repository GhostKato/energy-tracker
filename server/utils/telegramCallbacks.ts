import { FieldValue, type Firestore } from "firebase-admin/firestore";
import { FALLBACK_GROUP_IDS, fetchRegionSchedule } from "./providers";
import {
  answerTelegramCallback,
  editTelegramReplyMarkup,
  formatScheduleMessage,
  sendTelegramMessage,
} from "./telegramBot";
import {
  normalizeRegion,
  REGIONS,
  type RegionId,
} from "../../shared/utils/regions";
import { buildSignature } from "../api/telegram/webhook.post";
import {
  buildGroupsKeyboard,
  buildRegionsKeyboard,
  buildResumeKeyboard,
  buildScheduleKeyboard,
} from "./telegramKeyboards";
import {
  getBotTexts,
  getRegionLabelForBot,
  type BotLang,
} from "./telegramTexts";

const VALID_LANGS = new Set<BotLang>(["ua", "en", "ru"]);
const VALID_REGIONS = new Set<string>(REGIONS.map((r) => r.id));

function sortGroups(groups: string[]): string[] {
  return [...groups].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
  );
}

async function getRegionGroupIds(region: RegionId): Promise<string[]> {
  const schedule = await fetchRegionSchedule(region);
  return schedule.schedules.length > 0
    ? schedule.schedules.map((g) => g.id)
    : FALLBACK_GROUP_IDS;
}

export async function handleTelegramCallback(cb: any, db: Firestore) {
  const chatId = String(cb.message?.chat?.id || "");
  const messageId = Number(cb.message?.message_id || 0);
  const data: string = cb.data || "";

  if (cb.id) {
    await answerTelegramCallback(cb.id).catch(() => {});
  }

  if (!chatId || data === "grp_noop") return;

  const subRef = db.collection("subscribers").doc(chatId);
  const docSnap = await subRef.get();
  const docData = docSnap.data() || {};
  const userLang: BotLang = VALID_LANGS.has(docData.lang) ? docData.lang : "ua";
  const userRegion: RegionId = normalizeRegion(docData.region);
  const L = getBotTexts(userLang);

  if (data.startsWith("set_lang_")) {
    const newLang = data.replace("set_lang_", "") as BotLang;
    if (VALID_LANGS.has(newLang)) {
      await subRef.set(
        { lang: newLang, updatedAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
      if (messageId) {
        await editTelegramReplyMarkup(chatId, messageId).catch(() => {});
      }
      await sendTelegramMessage(chatId, getBotTexts(newLang).langChanged);
    }
    return;
  }

  if (data === "open_region") {
    await sendTelegramMessage(
      chatId,
      L.chooseRegion,
      buildRegionsKeyboard(userRegion, userLang),
    );
    return;
  }

  if (data.startsWith("set_reg_")) {
    const rawReg = data.replace("set_reg_", "");
    if (VALID_REGIONS.has(rawReg)) {
      const newRegion = normalizeRegion(rawReg);
      const schedule = await fetchRegionSchedule(newRegion);
      const sig = buildSignature(schedule, []);

      await subRef.set(
        {
          chatId: cb.message.chat.id,
          region: newRegion,
          groupIds: [],
          active: true,
          lastSentSignature: sig || null,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

      if (messageId) {
        await editTelegramReplyMarkup(chatId, messageId).catch(() => {});
      }

      const regionTitle = getRegionLabelForBot(newRegion, userLang);
      await sendTelegramMessage(
        chatId,
        `${L.regionChanged(regionTitle)}\n\n${formatScheduleMessage(schedule, [], userLang)}`,
        buildScheduleKeyboard(userLang),
      );
    }
    return;
  }

  if (data.startsWith("grp_page_")) {
    const page = Number(data.replace("grp_page_", "")) || 0;
    const savedGroups: string[] = Array.isArray(docData.groupIds)
      ? docData.groupIds
      : [];
    const availableGroups = await getRegionGroupIds(userRegion);

    if (messageId) {
      await editTelegramReplyMarkup(
        chatId,
        messageId,
        buildGroupsKeyboard(savedGroups, userLang, availableGroups, page),
      ).catch(() => {});
    }
    return;
  }

  if (data.startsWith("toggle_grp_")) {
    const payload = data.replace("toggle_grp_", "");
    const parts = payload.split("_");
    const grp = parts[0] || "";
    const page = parts[1] !== undefined ? Number(parts[1]) || 0 : 0;

    const availableGroups = await getRegionGroupIds(userRegion);
    if (availableGroups.includes(grp)) {
      const currentGroups: string[] = Array.isArray(docData.groupIds)
        ? docData.groupIds
        : [];
      const nextGroups = currentGroups.includes(grp)
        ? currentGroups.filter((g) => g !== grp)
        : sortGroups([...currentGroups, grp]);

      await subRef.set(
        {
          chatId: cb.message.chat.id,
          groupIds: nextGroups,
          active: true,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

      if (messageId) {
        await editTelegramReplyMarkup(
          chatId,
          messageId,
          buildGroupsKeyboard(nextGroups, userLang, availableGroups, page),
        ).catch(() => {});
      }
    }
    return;
  }

  if (data.startsWith("clear_grps")) {
    const pagePart = data.replace("clear_grps", "").replace("_", "");
    const page = pagePart ? Number(pagePart) || 0 : 0;
    const availableGroups = await getRegionGroupIds(userRegion);

    await subRef.set(
      {
        chatId: cb.message.chat.id,
        groupIds: [],
        active: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    if (messageId) {
      await editTelegramReplyMarkup(
        chatId,
        messageId,
        buildGroupsKeyboard([], userLang, availableGroups, page),
      ).catch(() => {});
    }
    return;
  }

  if (data === "done_grps") {
    if (messageId) {
      await editTelegramReplyMarkup(chatId, messageId).catch(() => {});
    }

    const savedGroups: string[] = Array.isArray(docData.groupIds)
      ? docData.groupIds
      : [];
    const schedule = await fetchRegionSchedule(userRegion);
    const sig = buildSignature(schedule, savedGroups);

    if (sig) {
      await subRef.set({ lastSentSignature: sig }, { merge: true });
    }

    const header =
      savedGroups.length > 0
        ? L.groupsSaved(savedGroups.join(", "))
        : L.groupsAllSaved;

    await sendTelegramMessage(
      chatId,
      `${header}\n\n${formatScheduleMessage(schedule, savedGroups, userLang)}`,
      buildScheduleKeyboard(userLang),
    );
    return;
  }

  if (data === "refresh_status") {
    const savedGroups: string[] = Array.isArray(docData.groupIds)
      ? docData.groupIds
      : [];
    const schedule = await fetchRegionSchedule(userRegion);
    await sendTelegramMessage(
      chatId,
      formatScheduleMessage(schedule, savedGroups, userLang),
      buildScheduleKeyboard(userLang),
    );
    return;
  }

  if (data === "open_groups") {
    const savedGroups: string[] = Array.isArray(docData.groupIds)
      ? docData.groupIds
      : [];
    const availableGroups = await getRegionGroupIds(userRegion);
    await sendTelegramMessage(
      chatId,
      L.chooseGroups,
      buildGroupsKeyboard(savedGroups, userLang, availableGroups, 0),
    );
    return;
  }

  if (data === "open_lang") {
    await sendTelegramMessage(chatId, L.chooseLang, {
      inline_keyboard: [
        [
          { text: "English", callback_data: "set_lang_en" },
          { text: "Українська", callback_data: "set_lang_ua" },
          { text: "Русский", callback_data: "set_lang_ru" },
        ],
      ],
    });
    return;
  }

  if (data === "stop_sub") {
    await subRef.set(
      { active: false, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
    await sendTelegramMessage(
      chatId,
      L.unsubscribed,
      buildResumeKeyboard(userLang),
    );
    return;
  }

  if (data === "resume_sub") {
    if (messageId) {
      await editTelegramReplyMarkup(chatId, messageId).catch(() => {});
    }

    const savedGroups: string[] = Array.isArray(docData.groupIds)
      ? docData.groupIds
      : [];
    const schedule = await fetchRegionSchedule(userRegion);
    const summary = formatScheduleMessage(schedule, savedGroups, userLang);
    const sig = buildSignature(schedule, savedGroups);

    await subRef.set(
      {
        active: true,
        ...(sig ? { lastSentSignature: sig } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    const regionTitle = getRegionLabelForBot(userRegion, userLang);
    const welcome = [
      L.welcomeTitle,
      savedGroups.length > 0
        ? L.subGroups(savedGroups.join(", "))
        : L.subAll(regionTitle),
      "",
      summary,
    ].join("\n");

    await sendTelegramMessage(chatId, welcome, buildScheduleKeyboard(userLang));
  }
}
