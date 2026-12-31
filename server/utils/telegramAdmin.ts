import type { Firestore } from "firebase-admin/firestore";
import {
  getRegionInfo,
  normalizeRegion,
  REGIONS,
  type RegionId,
} from "../../shared/utils/regions";
import { sendTelegramMessage } from "./telegramBot";
import { BOT_ICONS } from "./telegramIcons";
import { buildScheduleKeyboard } from "./telegramKeyboards";
import type { BotLang } from "./telegramTexts";

const VALID_REGIONS = new Set<string>(REGIONS.map((r) => r.id));

function escapeHtml(raw: string): string {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function isEnvAdmin(chatId: string): boolean {
  const rawIds = String(useRuntimeConfig().telegramAdminIds || "");
  return rawIds
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(chatId);
}

export async function handleAdminCommands(
  message: any,
  db: Firestore,
): Promise<boolean> {
  const chatId = String(message.chat.id);
  if (!isEnvAdmin(chatId)) return false;

  const text: string = (message.text || "").trim();
  if (!text) return false;

  if (text === "/admin") {
    await sendTelegramMessage(
      chatId,
      [
        `${BOT_ICONS.admin} <b>Админ-команды:</b>`,
        "",
        "• <code>/users</code> — статистика по всем регионам",
        "• <code>/users odesa</code> — список людей в регионе",
        "• <code>/users odesa 4.1</code> — по региону и группе",
        "",
        "• <code>/send all Текст</code> — всем активным",
        "• <code>/send odesa Текст</code> — всем в регионе",
        "• <code>/send odesa 4.1 Текст</code> — регион + группа",
        "• <code>/send 6967029214 Текст</code> — лично по ID",
      ].join("\n"),
    );
    return true;
  }

  if (text === "/users" || text.startsWith("/users ")) {
    const [, regRaw = "", groupFilter = ""] = text.split(/\s+/);
    const regionCode = regRaw.toLowerCase();
    const snap = await db.collection("subscribers").get();

    if (snap.empty) {
      await sendTelegramMessage(
        chatId,
        `${BOT_ICONS.empty} База подписчиков пуста.`,
      );
      return true;
    }

    if (!regionCode) {
      let total = 0;
      let active = 0;
      const byRegion = new Map<RegionId, { total: number; active: number }>();

      for (const d of snap.docs) {
        const s = d.data();
        if (!s.chatId) continue;
        total++;
        const reg = normalizeRegion(s.region);
        const item = byRegion.get(reg) || { total: 0, active: 0 };
        item.total++;
        if (s.active) {
          active++;
          item.active++;
        }
        byRegion.set(reg, item);
      }

      const lines = Array.from(byRegion.entries())
        .sort((a, b) => b[1].active - a[1].active)
        .map(([regId, c]) => {
          const info = getRegionInfo(regId);
          return `• <b>${info.labels.ru}</b> (<code>${regId}</code>): ${BOT_ICONS.resume} <b>${c.active}</b> / ${c.total}`;
        });

      await sendTelegramMessage(
        chatId,
        [
          `${BOT_ICONS.stats} <b>Всего: ${total}</b> (${BOT_ICONS.resume} ${active} • ${BOT_ICONS.unsubscribed} ${total - active})`,
          "",
          ...lines,
        ].join("\n"),
      );
      return true;
    }

    if (!VALID_REGIONS.has(regionCode)) {
      await sendTelegramMessage(
        chatId,
        `${BOT_ICONS.emergency} Неизвестный регион: <code>${escapeHtml(regionCode)}</code>`,
      );
      return true;
    }

    const targetRegion = normalizeRegion(regionCode);
    const regionInfo = getRegionInfo(targetRegion);

    const matched = snap.docs
      .map((d) => d.data())
      .filter((s) => {
        if (!s.chatId || normalizeRegion(s.region) !== targetRegion)
          return false;
        if (!groupFilter) return true;
        const gList: string[] = Array.isArray(s.groupIds) ? s.groupIds : [];
        return gList.length === 0 || gList.includes(groupFilter);
      });

    if (matched.length === 0) {
      await sendTelegramMessage(
        chatId,
        `${BOT_ICONS.empty} По этому фильтру никого не найдено.`,
      );
      return true;
    }

    const userLines = matched.map((s, i) => {
      const icon = s.active ? BOT_ICONS.resume : BOT_ICONS.unsubscribed;
      const name = s.firstName ? escapeHtml(String(s.firstName)) : "Без имени";
      const uname = s.username ? ` (@${escapeHtml(String(s.username))})` : "";
      const gList: string[] = Array.isArray(s.groupIds) ? s.groupIds : [];
      const groupsStr = gList.length > 0 ? gList.join(", ") : "все";
      return `${i + 1}. ${icon} <b>${name}</b>${uname} — <code>${s.chatId}</code> [${groupsStr}]`;
    });

    await sendTelegramMessage(
      chatId,
      [
        `${BOT_ICONS.users} <b>${regionInfo.labels.ru}</b>${groupFilter ? ` • <b>${escapeHtml(groupFilter)}</b>` : ""} (${matched.length})`,
        "",
        ...userLines,
      ].join("\n"),
    );
    return true;
  }

  if (text.startsWith("/send ")) {
    const match = text.match(/^\/send\s+(\S+)\s+([\s\S]+)$/);
    if (!match) {
      await sendTelegramMessage(
        chatId,
        `${BOT_ICONS.emergency} Формат: <code>/send all Текст</code> или <code>/send odesa Текст</code>`,
      );
      return true;
    }

    const target = match[1]!.trim();
    let restText = match[2]!.trim();

    // Личная отправка, если target — числовой chatId (например: /send 6967029214 Привет)
    if (/^-?\d+$/.test(target)) {
      const targetDoc = await db.collection("subscribers").doc(target).get();
      const lang: BotLang =
        targetDoc.exists && ["ua", "en", "ru"].includes(targetDoc.data()?.lang)
          ? targetDoc.data()!.lang
          : "ua";

      try {
        await sendTelegramMessage(
          target,
          restText,
          buildScheduleKeyboard(lang),
        );
        await sendTelegramMessage(
          chatId,
          `${BOT_ICONS.success} Отправлено пользователю <code>${target}</code>.`,
        );
      } catch (err: any) {
        await sendTelegramMessage(
          chatId,
          `${BOT_ICONS.error} Ошибка: ${escapeHtml(err?.message || "Telegram API")}`,
        );
      }
      return true;
    }

    let filterRegion: RegionId | null = null;
    let filterGroup: string | null = null;

    if (target !== "all") {
      const regCode = target.toLowerCase();
      if (!VALID_REGIONS.has(regCode)) {
        await sendTelegramMessage(
          chatId,
          `${BOT_ICONS.emergency} Неизвестный адресат: <code>${escapeHtml(target)}</code>`,
        );
        return true;
      }
      filterRegion = normalizeRegion(regCode);

      const groupMatch = restText.match(/^(\d{1,2}\.\d{1,2})\s+([\s\S]+)$/);
      if (groupMatch) {
        filterGroup = groupMatch[1]!;
        restText = groupMatch[2]!.trim();
      }
    }

    const snap = await db
      .collection("subscribers")
      .where("active", "==", true)
      .get();

    const recipients = snap.docs
      .map((d) => d.data())
      .filter((s) => {
        if (!s.chatId) return false;
        if (filterRegion && normalizeRegion(s.region) !== filterRegion)
          return false;
        if (filterGroup) {
          const gList: string[] = Array.isArray(s.groupIds) ? s.groupIds : [];
          return gList.length === 0 || gList.includes(filterGroup);
        }
        return true;
      });

    if (recipients.length === 0) {
      await sendTelegramMessage(
        chatId,
        `${BOT_ICONS.empty} Активных получателей не найдено.`,
      );
      return true;
    }

    let sent = 0;
    for (let i = 0; i < recipients.length; i += 15) {
      const chunk = recipients.slice(i, i + 15);
      const res = await Promise.allSettled(
        chunk.map((sub) => {
          const uLang: BotLang = ["ua", "en", "ru"].includes(sub.lang)
            ? sub.lang
            : "ua";
          return sendTelegramMessage(
            sub.chatId,
            restText,
            buildScheduleKeyboard(uLang),
          );
        }),
      );
      sent += res.filter((r) => r.status === "fulfilled").length;
    }

    await sendTelegramMessage(
      chatId,
      `${BOT_ICONS.update} Доставлено: <b>${sent}</b> из <b>${recipients.length}</b>.`,
    );
    return true;
  }

  return false;
}
