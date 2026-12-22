export default defineEventHandler(async () => {
  const config = useRuntimeConfig();
  const token = config.telegramBotToken;

  if (!token) {
    throw createError({
      statusCode: 500,
      statusMessage: "Нет TELEGRAM_BOT_TOKEN в .env",
    });
  }

  const baseUrl = ["https://", "api.telegram.org/bot", token].join("");

  // 1. Получаем последнее сообщение, чтобы узнать твой chat_id
  const updates: any = await $fetch(`${baseUrl}/getUpdates`);
  const lastMessage = updates.result?.at(-1)?.message;

  if (!lastMessage?.chat?.id) {
    return {
      ok: false,
      error: "Не найдено сообщений. Отправь боту /start еще раз.",
    };
  }

  const chatId = lastMessage.chat.id;

  // 2. Формируем тестовую сводку по группам Одессы
  const text = [
    "⚡ <b>EnergyTracker • Одеса</b>",
    "Статус на 07:00 (тестовий режим):",
    "",
    "🟢 <b>Група 1.1:</b> Світло є (до 10:00)",
    "🔴 <b>Група 1.2:</b> Відключення (до 09:00)",
    "🟢 <b>Група 2.1:</b> Світло є (до 12:00)",
    "🟡 <b>Група 2.2:</b> Можливе відключення з 08:00",
    "🔴 <b>Група 3.1:</b> Відключення (до 10:30)",
    "🟢 <b>Група 3.2:</b> Світло є (до 13:00)",
  ].join("\n");

  // 3. Отправляем сообщение в Telegram
  await $fetch(`${baseUrl}/sendMessage`, {
    method: "POST",
    body: {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    },
  });

  return { ok: true, sentTo: chatId };
});
