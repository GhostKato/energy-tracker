import { FieldValue } from "firebase-admin/firestore";
import type { ScheduleResponse } from "../../utils/dtekSchedule";

const VALID_GROUPS = new Set([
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
]);

function extractGroupIds(raw: string): string[] {
  const matches = raw.match(/[1-6]\.[1-2]/g) || [];
  return Array.from(new Set(matches.filter((g) => VALID_GROUPS.has(g)))).sort();
}

export function buildSignature(schedule: ScheduleResponse, groupIds: string[]) {
  if (schedule.source !== "live") return null;
  const targetSchedules =
    groupIds.length > 0
      ? schedule.schedules.filter((g) => groupIds.includes(g.id))
      : schedule.schedules;

  return JSON.stringify({
    date: schedule.dateLabel,
    mode: schedule.mode,
    attention: schedule.attentionText,
    hours: targetSchedules.map((g) => ({ id: g.id, hours: g.hours })),
  });
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const message = body?.message;

  if (!message?.chat?.id) {
    return { ok: true };
  }

  const chatId = String(message.chat.id);
  const text: string = (message.text || "").trim();
  const db = useFirestore();
  const subRef = db.collection("subscribers").doc(chatId);

  // 1. Команда /start (включая /start t_<token>_g_4_1-4_2 с сайта)
  if (text.startsWith("/start")) {
    const param = text.split(" ")[1] || "";
    let linkToken: string | null = null;
    let parsedGroups: string[] = [];

    if (param.startsWith("t_")) {
      const rest = param.slice(2);
      const [tokenPart, groupsPart] = rest.split("_g_");
      if (tokenPart) linkToken = tokenPart;
      if (groupsPart) {
        const rawList = groupsPart.split("-").map((s) => s.replace("_", "."));
        parsedGroups = Array.from(
          new Set(rawList.filter((g) => VALID_GROUPS.has(g))),
        ).sort();
      }
    } else if (param.startsWith("groups_")) {
      const rawList = param
        .replace("groups_", "")
        .split("-")
        .map((s) => s.replace("_", "."));
      parsedGroups = Array.from(
        new Set(rawList.filter((g) => VALID_GROUPS.has(g))),
      ).sort();
    }

    await subRef.set(
      {
        chatId: message.chat.id,
        username: message.from?.username || null,
        firstName: message.from?.first_name || null,
        region: "odesa",
        ...(linkToken ? { linkToken } : {}),
        ...(parsedGroups.length > 0 ? { groupIds: parsedGroups } : {}),
        active: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    const docSnap = await subRef.get();
    const savedGroups: string[] = docSnap.data()?.groupIds || [];
    const schedule = await fetchOdesaSchedule();
    const summary = formatScheduleMessage(schedule, savedGroups);
    const sig = buildSignature(schedule, savedGroups);

    const welcome = [
      `👋 Вітаю в <b>EnergyTracker</b>!`,
      savedGroups.length > 0
        ? `Ви підписані на сповіщення для груп: <b>${savedGroups.join(", ")}</b>.`
        : `Ви підписані на загальне зведення по Одесі.`,
      "",
      summary,
    ].join("\n");

    await sendTelegramMessage(chatId, welcome);
    if (sig) {
      await subRef.set({ lastSentSignature: sig }, { merge: true });
    }
    return { ok: true };
  }

  // 2. Отписка /stop
  if (text === "/stop") {
    await subRef.set(
      { active: false, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
    await sendTelegramMessage(
      chatId,
      "🔕 Ви відписалися від розсилки. Щоб повернутися, надішліть /start.",
    );
    return { ok: true };
  }

  // 3. Запрос графика вручную /status
  if (text === "/status") {
    const docSnap = await subRef.get();
    const savedGroups: string[] = docSnap.data()?.groupIds || [];
    const schedule = await fetchOdesaSchedule();
    await sendTelegramMessage(
      chatId,
      formatScheduleMessage(schedule, savedGroups),
    );
    return { ok: true };
  }

  // 4. Ввод одной или нескольких групп в чат (например "4.1 4.2" или "4.2")
  const inputGroups = extractGroupIds(text);
  if (inputGroups.length > 0) {
    const schedule = await fetchOdesaSchedule();
    const sig = buildSignature(schedule, inputGroups);

    await subRef.set(
      {
        chatId: message.chat.id,
        groupIds: inputGroups,
        active: true,
        ...(sig ? { lastSentSignature: sig } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    await sendTelegramMessage(
      chatId,
      `✅ Обрані групи збережено: <b>${inputGroups.join(", ")}</b>\n\n${formatScheduleMessage(schedule, inputGroups)}`,
    );
    return { ok: true };
  }

  await sendTelegramMessage(
    chatId,
    "Надішліть номери ваших груп (наприклад, <code>4.1 4.2</code>), /status для перегляду графіка або /stop для відписки.",
  );
  return { ok: true };
});
