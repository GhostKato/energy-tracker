export default defineCachedEventHandler(
  async () => {
    return await fetchOdesaSchedule();
  },
  {
    maxAge: 60 * 5, // Кэшируем на 5 минут
    swr: true, // Отдаем старый кэш мгновенно, пока в фоне подтягивается новый
    name: "odesa-schedule",
    getKey: () => "today-live",
  },
);
