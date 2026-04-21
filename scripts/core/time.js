export function pad2(value) {
  return String(value).padStart(2, "0");
}

export function toDatetimeLocalValue(date) {
  return [
    date.getFullYear(),
    pad2(date.getMonth() + 1),
    pad2(date.getDate())
  ].join("-") + "T" + [
    pad2(date.getHours()),
    pad2(date.getMinutes()),
    pad2(date.getSeconds())
  ].join(":");
}

export function fromDatetimeLocalValue(value) {
  if (!value) {
    return new Date();
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function addSeconds(date, seconds) {
  return new Date(date.getTime() + seconds * 1000);
}

export function diffSeconds(start, end) {
  return Math.round((end.getTime() - start.getTime()) / 1000);
}
