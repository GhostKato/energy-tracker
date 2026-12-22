import { FieldValue } from "firebase-admin/firestore";
import type { ScheduleResponse } from "../../utils/dtekSchedule";

function buildSignature(schedule: ScheduleResponse, groupId: string | null) {
  if (schedule.source !== "live") return null;
  const targetGroup = groupId
    ? schedule.schedules.find((g) => g.id === groupId)
    : null;

  return JSON.stringify({
    date: schedule.dateLabel,
    mode: schedule.mode,
    attention: schedule.attentionText,
    hours: targetGroup
      ? targetGroup.hours
      : schedule.schedules.map((g) => g.hours),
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

  // 1. Команда /start (включая /start group_4_2 при переходе с сайта)
  if (text.startsWith("/start")) {
    const param = text.split(" ")[1] || "";
    const groupMatch = param.match(/^group_(\d+_\d+)$/);
    const parsedGroup = groupMatch ? groupMatch[1]!.replace("_", ".") : null;

    await subRef.set(
      {
        chatId: message.chat.id,
        username: message.from?.username || null,
        firstName: message.from?.first_name || null,
        region: "odesa",
        ...(parsedGroup ? { groupId: parsedGroup } : {}),
        active: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    const docSnap = await subRef.get();
    const savedGroup = docSnap.data()?.groupId || null;
    const schedule = await fetchOdesaSchedule();
    const summary = formatScheduleMessage(schedule, savedGroup);
    const sig = buildSignature(schedule, savedGroup);

    const welcome = [
      `👋 Вітаю в <b>EnergyTracker</b>!`,
      savedGroup
        ? `Ви підписані на сповіщення для <b>Групи ${savedGroup}</b>.`
        : `Ви підписані на щогодинне зведення по Одесі. Щоб обрати свою групу, надішліть її номер (наприклад: <code>4.2</code>).`,
      "",
      summary,
      "",
      "Команди: /status — графік зараз, /stop — відписатися.",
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
    const savedGroup = docSnap.data()?.groupId || null;
    const schedule = await fetchOdesaSchedule();
    await sendTelegramMessage(
      chatId,
      formatScheduleMessage(schedule, savedGroup),
    );
    return { ok: true };
  }

  // 4. Смена группы отправкой номера (например "4.2")
  if (/^[1-6]\.[1-2]$/.test(text)) {
    const schedule = await fetchOdesaSchedule();
    const sig = buildSignature(schedule, text);

    await subRef.set(
      {
        chatId: message.chat.id,
        groupId: text,
        active: true,
        ...(sig ? { lastSentSignature: sig } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    await sendTelegramMessage(
      chatId,
      `✅ Групу <b>${text}</b> збережено!\n\n${formatScheduleMessage(schedule, text)}`,
    );
    return { ok: true };
  }

  await sendTelegramMessage(
    chatId,
    "Надішліть номер вашої групи (наприклад, <code>4.2</code>), /status для перегляду графіка або /stop для відписки.",
  );
  return { ok: true };
});
