import { addSeconds, diffSeconds } from "./time.js";
import { formatDateTime, formatWeekTime, number3char } from "./format.js";

function calculateCutTime(gapTime, maxGap) {
  return Math.floor(Math.min(gapTime, maxGap) / 4);
}

function calculateOptimalWateringStrategy(baseTime, originalTotalRestTime, totalRestTime, addGap) {
  const minGap = Math.floor(originalTotalRestTime / 30);
  const maxGap = Math.floor((originalTotalRestTime * (1 + addGap)) / 3);
  const wateringStrategy = [];
  let restTime = totalRestTime;
  let currentTime = new Date(baseTime);

  let cutTime = calculateCutTime(maxGap, maxGap);
  restTime -= cutTime;
  wateringStrategy.push({
    wateringTime: new Date(currentTime),
    restTimeBefore: restTime + cutTime,
    gapTime: maxGap,
    cutTime,
    restTimeAfter: restTime
  });

  while (restTime > 0) {
    currentTime = addSeconds(currentTime, maxGap);
    cutTime = calculateCutTime(maxGap, maxGap);
    restTime = restTime - maxGap - cutTime;
    wateringStrategy.push({
      wateringTime: new Date(currentTime),
      restTimeBefore: restTime + cutTime,
      gapTime: maxGap,
      cutTime,
      restTimeAfter: restTime
    });
  }

  if (restTime >= minGap) {
    const gapTime = Math.floor(restTime * 0.8);
    cutTime = calculateCutTime(gapTime, maxGap);
    const ripeTime = addSeconds(currentTime, restTime - cutTime);
    wateringStrategy.push({
      wateringTime: ripeTime,
      restTimeBefore: gapTime,
      gapTime: maxGap,
      cutTime,
      restTimeAfter: restTime - cutTime
    });
  } else if (restTime > 0) {
    if (wateringStrategy.length < 2) {
      return wateringStrategy;
    }
    const lastWatering = wateringStrategy[wateringStrategy.length - 1];
    const secondLast = wateringStrategy[wateringStrategy.length - 2];
    const secondRest = secondLast.restTimeAfter;
    const gapTime = Math.floor((secondRest * 4) / 5) - minGap;
    const adjustedCut = Math.floor(gapTime / 4);
    lastWatering.wateringTime = addSeconds(secondLast.wateringTime, gapTime);
    lastWatering.restTimeBefore = secondRest - gapTime;
    lastWatering.gapTime = gapTime;
    lastWatering.cutTime = adjustedCut;
    lastWatering.restTimeAfter = secondRest - gapTime - adjustedCut;

    const additionalWaterTime = addSeconds(lastWatering.wateringTime, minGap);
    const additionalRestBefore = lastWatering.restTimeAfter - minGap;
    const additionalCut = calculateCutTime(minGap, maxGap);
    wateringStrategy.push({
      wateringTime: additionalWaterTime,
      restTimeBefore: additionalRestBefore,
      gapTime: minGap,
      cutTime: additionalCut,
      restTimeAfter: additionalRestBefore - additionalCut
    });
  } else {
    if (wateringStrategy.length < 2) {
      return wateringStrategy;
    }
    const lastWatering = wateringStrategy[wateringStrategy.length - 1];
    const secondLast = wateringStrategy[wateringStrategy.length - 2];
    const secondRest = secondLast.restTimeAfter;
    const gapTime = Math.floor((secondRest * 4) / 5);
    const adjustedCut = Math.floor(gapTime / 4);
    lastWatering.wateringTime = addSeconds(secondLast.wateringTime, gapTime);
    lastWatering.restTimeBefore = secondRest - gapTime;
    lastWatering.gapTime = gapTime;
    lastWatering.cutTime = adjustedCut;
    lastWatering.restTimeAfter = secondRest - gapTime - adjustedCut;
  }

  return wateringStrategy;
}

function computeOnceTimeVeg(originalTotalRestTime, addGap) {
  const baseTime = new Date();
  const timetable = calculateOptimalWateringStrategy(baseTime, originalTotalRestTime, originalTotalRestTime, addGap);
  const ripeTime = timetable[timetable.length - 1].wateringTime;
  return Math.max(diffSeconds(baseTime, ripeTime), 1);
}

function buildFiveDayStats(startTime, loopSeconds, firstHarvestIndex, firstPlantIndex, firstTime) {
  const fiveDays = 5 * 24 * 60 * 60;
  const numRipe = Math.floor((fiveDays - (fiveDays % loopSeconds)) / loopSeconds);
  const lines = [];
  let current = new Date(firstTime);

  for (let j = 0; j < Math.max(numRipe - 1, 0); j += 1) {
    lines.push(`第${number3char(firstHarvestIndex + j)}收 & 第${number3char(firstPlantIndex + j)}种:    ${formatWeekTime(current)}`);
    current = addSeconds(current, loopSeconds);
  }
  return lines;
}

export function computePlantOptimal({ baseTime, duration, addGap }) {
  const timetable = calculateOptimalWateringStrategy(baseTime, duration, duration, addGap);
  const entries = [];

  timetable.forEach((item, index) => {
    if (index === 0) {
      entries.push({ text: `播种 及 1浇:  ${formatDateTime(item.wateringTime)}`, time: item.wateringTime });
    } else if (index === timetable.length - 1) {
      entries.push({ text: `${timetable.length}浇 并 收获:  ${formatDateTime(item.wateringTime)}`, time: item.wateringTime });
    } else {
      entries.push({ text: `第 ${index + 1} 次浇水:  ${formatDateTime(item.wateringTime)}`, time: item.wateringTime });
    }
  });

  const ripeTime = timetable[timetable.length - 1].wateringTime;
  const allTime = diffSeconds(baseTime, ripeTime);
  const fiveDayStats = buildFiveDayStats(baseTime, allTime, 1, 2, addSeconds(baseTime, allTime));

  return { entries, fiveDayStats };
}

export function computePlantMidway({ nowTime, duration, addGap, restTimeSecs, holdTimeSecs }) {
  if (restTimeSecs < 60) {
    return { error: "立即成熟" };
  }

  let baseTime = new Date(nowTime);
  let realRestTime = restTimeSecs;

  if (holdTimeSecs >= 1) {
    const maxGap = Math.floor((duration * (1 + addGap)) / 3);
    const maxCutTime = Math.floor(maxGap / 4);
    const beforeSecs = maxGap - holdTimeSecs;
    baseTime = addSeconds(nowTime, -beforeSecs);
    realRestTime = restTimeSecs + beforeSecs + maxCutTime;
  }

  const timetable = calculateOptimalWateringStrategy(baseTime, duration, realRestTime, addGap);
  const entries = timetable.map((item, index) => {
    if (index === 0) {
      return { text: `上次浇水:${formatDateTime(item.wateringTime)}`, time: item.wateringTime };
    }
    if (index === timetable.length - 1) {
      return { text: `浇水/收获:${formatDateTime(item.wateringTime)}`, time: item.wateringTime };
    }
    return { text: `第${index}次浇水:${formatDateTime(item.wateringTime)}`, time: item.wateringTime };
  });

  const ripeTime = timetable[timetable.length - 1].wateringTime;
  const onceTime = computeOnceTimeVeg(duration, addGap);
  const fiveDays = 5 * 24 * 60 * 60;
  const numRipe = Math.floor((fiveDays - (fiveDays % onceTime)) / onceTime);
  const fiveDayStats = [`第${number3char(1)}收 & 第${number3char(2)}种:    ${formatWeekTime(ripeTime)}`];
  let current = new Date(ripeTime);

  for (let j = 1; j < numRipe; j += 1) {
    fiveDayStats.push(`第${number3char(j + 2)}收 & 第${number3char(j + 3)}种:    ${formatWeekTime(current)}`);
    current = addSeconds(current, onceTime);
  }

  return { entries, fiveDayStats };
}
