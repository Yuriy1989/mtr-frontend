export const STATUS_FOR_MTR = {
  0: "Удален",
  10: "Новая",
  20: "Создание СЗ",
  30: "Согласован",
  40: "В сборке",
  50: "Отправлено",
  100: "Завершено",
};

export const STATUS_SHORT_FOR_MTR = {
  0: "Удал.",
  10: "Новая",
  20: "СЗ",
  30: "Согл.",
  40: "Сбор.",
  50: "Отпр.",
  100: "Готово",
};

export const statusColor = (s) => {
    const v = Number(s);
    return (
      {
        0: "red", // Удален
        10: "blue", // Новая
        20: "gold", // Создание СЗ
        30: "green", // Согласован
        40: "purple", // В сборке
        50: "geekblue", // Отправлено
        60: "orange", 
        100: "cyan", // Завершено
      }[v] || "default"
    );
  };

export const STATUS_FOR_ZAPISKA = {
  20: "Создание СЗ",
  30: "Согласована",
  40: "В работе",
  50: "Отправлено",
  60: "Отправлено частично",
  100: "Завершено",
};

export const STATUS_FOR_APP3 = {
  40: "Формирование груза",
  50: "Отправлено",
  60: "Отправлено частично",
  100: "Завершено",
};

export const normalizeStatus = (val) => {
  const n = typeof val === "number" ? val : parseInt(val, 10);
  return Number.isFinite(n) ? n : 10;
};