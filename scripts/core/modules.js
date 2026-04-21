import { addSeconds, diffSeconds } from "./time.js";
import { formatDateTime, formatWeekTime, number3char } from "./format.js";

function buildStats(beginTime, okTime, actionLabel) {
  const fiveDays = 5 * 24 * 60 * 60;
  const allTime = diffSeconds(beginTime, okTime);
  const numRipe = Math.floor((fiveDays - (fiveDays % allTime)) / allTime);
  const lines = [];
  let current = addSeconds(beginTime, allTime);

  for (let j = 1; j < numRipe; j += 1) {
    lines.push(`第${number3char(j)}收 & 第${number3char(j + 1)}${actionLabel}:    ${formatWeekTime(current)}`);
    current = addSeconds(current, allTime);
  }
  return lines;
}

export function computeAnimalOptimal({ baseTime, duration, early }) {
  const restTime = Math.floor(0.7375 * duration * (1 - early));
  const protectTime = duration - restTime;
  const okTime = addSeconds(baseTime, restTime);
  const finalTime = addSeconds(baseTime, duration);

  return {
    entries: [
      { text: `投喂食物时刻:  ${formatDateTime(baseTime)}`, time: baseTime },
      { text: `可以助产时刻:  ${formatDateTime(okTime)}`, time: okTime },
      { text: `结束保护时刻:  ${formatDateTime(finalTime)}`, time: finalTime }
    ],
    fiveDayStats: buildStats(baseTime, okTime, "喂")
  };
}

export function computeAnimalMidway({ nowTime, duration, early, restTimeSecs }) {
  const restTime = Math.floor(0.7375 * duration * (1 - early));
  const beginTime = addSeconds(nowTime, restTimeSecs - restTime);
  return computeAnimalOptimal({ baseTime: beginTime, duration, early });
}

export function computeFishOptimal({ baseTime, duration, early }) {
  const restTime = Math.floor(0.75 * duration * (1 - early));
  const okTime = addSeconds(baseTime, restTime);
  const finalTime = addSeconds(baseTime, duration);

  return {
    entries: [
      { text: `投喂食物时刻:  ${formatDateTime(baseTime)}`, time: baseTime },
      { text: `可以钓鱼时刻:  ${formatDateTime(okTime)}`, time: okTime },
      { text: `结束保护时刻:  ${formatDateTime(finalTime)}`, time: finalTime }
    ],
    fiveDayStats: buildStats(baseTime, okTime, "喂")
  };
}

export function computeFishMidway({ nowTime, duration, early, restTimeSecs }) {
  const restTime = Math.floor(0.75 * duration * (1 - early));
  const beginTime = addSeconds(nowTime, restTimeSecs - restTime);
  return computeFishOptimal({ baseTime: beginTime, duration, early });
}

export function computeMachineOptimal({ baseTime, duration, early }) {
  const restTime = Math.floor(0.745 * duration * (1 - early));
  const okTime = addSeconds(baseTime, restTime);
  return {
    entries: [
      { text: `开始时刻:  ${formatDateTime(baseTime)}`, time: baseTime },
      { text: `收获时刻:  ${formatDateTime(okTime)}`, time: okTime }
    ],
    fiveDayStats: buildStats(baseTime, okTime, "炼")
  };
}

export function computeMachineMidway({ nowTime, duration, early, restTimeSecs }) {
  const okTime = addSeconds(nowTime, restTimeSecs);
  const restTime = Math.floor(0.745 * duration * (1 - early));
  const beginTime = addSeconds(okTime, -restTime);
  return computeMachineOptimal({ baseTime: beginTime, duration, early });
}
