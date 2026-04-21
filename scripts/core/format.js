import { pad2 } from "./time.js";

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export function formatDateTime(date) {
  return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function formatWeekTime(date) {
  return `${WEEKDAYS[date.getDay()]} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function number3char(number) {
  const raw = String(number);
  if (number >= 0 && number < 10) {
    return `  ${raw}  `;
  }
  if (number >= 10 && number < 100) {
    return ` ${raw} `;
  }
  return raw;
}

export function formatDurationFromFields(hours, mins, secs) {
  return (hours * 60 + mins) * 60 + secs;
}

export function parsePercent(value) {
  const normalized = String(value ?? "").trim();
  if (!/^\d+$/.test(normalized)) {
    return null;
  }
  return Number(normalized) / 100;
}
