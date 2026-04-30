import { MODULES, DURATIONS } from "../data/presets.js";
import { loadState, saveState } from "./storage.js";
import { parsePercent, formatDurationFromFields } from "./core/format.js";
import { fromDatetimeLocalValue, toDatetimeLocalValue, addSeconds } from "./core/time.js";
import { computePlantOptimal, computePlantMidway } from "./core/plant.js";
import {
  computeAnimalOptimal,
  computeAnimalMidway,
  computeFishOptimal,
  computeFishMidway,
  computeMachineOptimal,
  computeMachineMidway
} from "./core/modules.js";
import { diffSeconds } from "./core/time.js";

const initialState = {
  activeModule: "plant",
  plant: {
    mode: "optimal",
    duration: 28800,
    datetime: toDatetimeLocalValue(new Date()),
    addGapPercent: "0",
    midwayRestHours: "0",
    midwayRestMins: "0",
    midwayRestSecs: "0",
    midwayHoldHours: "0",
    midwayHoldMins: "0",
    midwayHoldSecs: "0"
  },
  ani: {
    mode: "optimal",
    duration: 28800,
    datetime: toDatetimeLocalValue(new Date()),
    earlyPercent: "0",
    midwayRestHours: "0",
    midwayRestMins: "0",
    midwayRestSecs: "0"
  },
  fish: {
    mode: "optimal",
    duration: 28800,
    datetime: toDatetimeLocalValue(new Date()),
    earlyPercent: "0",
    midwayRestHours: "0",
    midwayRestMins: "0",
    midwayRestSecs: "0"
  },
  mach: {
    mode: "optimal",
    duration: 28800,
    datetime: toDatetimeLocalValue(new Date()),
    earlyPercent: "0",
    midwayRestHours: "0",
    midwayRestMins: "0",
    midwayRestSecs: "0"
  }
};

const state = deepMerge(initialState, loadState());
const moduleTabs = document.querySelector("#moduleTabs");
const appMain = document.querySelector("#appMain");
const moduleTemplate = document.querySelector("#moduleTemplate");
const panels = new Map();

renderTabs();
renderPanels();
hydrateFromState();
registerServiceWorker();

function deepMerge(base, override) {
  const next = structuredClone(base);
  for (const [key, value] of Object.entries(override || {})) {
    if (value && typeof value === "object" && !Array.isArray(value) && key in next) {
      next[key] = deepMerge(next[key], value);
    } else {
      next[key] = value;
    }
  }
  return next;
}

function persist() {
  saveState(state);
}

function renderTabs() {
  moduleTabs.innerHTML = "";
  MODULES.forEach((module) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `tab-button${state.activeModule === module.key ? " is-active" : ""}`;
    button.dataset.theme = module.theme;
    button.textContent = module.title;
    button.addEventListener("click", () => {
      state.activeModule = module.key;
      setActiveModule(module.key);
      persist();
    });
    moduleTabs.appendChild(button);
  });
}

function renderPanels() {
  MODULES.forEach((module) => {
    const node = moduleTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.module = module.key;
    node.dataset.theme = module.theme;
    mountDurationButtons(module, node);
    mountInputs(module, node);
    wireCommonEvents(module, node);
    panels.set(module.key, node);
    appMain.appendChild(node);
  });
  setActiveModule(state.activeModule);
}

function mountDurationButtons(module, panel) {
  const grid = panel.querySelector(".duration-grid");
  DURATIONS[module.key].forEach((duration) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "duration-button";
    button.dataset.value = String(duration.value);
    button.textContent = duration.label;
    button.addEventListener("click", () => {
      state[module.key].duration = duration.value;
      updateDurationButtons(module.key);
      persist();
    });
    grid.appendChild(button);
  });
}

function mountInputs(module, panel) {
  const optimal = panel.querySelector(".optimal-inputs");
  const midway = panel.querySelector(".midway-inputs");

  if (module.key === "plant") {
    optimal.innerHTML = `
      <div class="param-inline-row">
        <h3>水分维持时间+</h3>
        <label class="param-inline-control">
          <input class="percent-input" name="addGapPercent" inputmode="numeric">
          <span class="percent-suffix">%</span>
        </label>
      </div>
    `;

    midway.innerHTML = `
      <div class="midway-inline-stack">
        <div class="midway-inline-row">
          <div class="midway-inline-label">水分还能维持：</div>
          <div class="midway-inline-controls">
            ${buildTimeGroup("midwayHold")}
          </div>
        </div>
        <div class="midway-inline-row">
          <div class="midway-inline-label">成熟剩余时间：</div>
          <div class="midway-inline-controls">
            ${buildTimeGroup("midwayRest")}
          </div>
        </div>
      </div>
    `;
  } else {
    const labelMap = {
      ani: "可助产时间-",
      fish: "可钓起时间-",
      mach: "可收获时间-"
    };
    optimal.innerHTML = `
      <div class="param-inline-row">
        <h3>${labelMap[module.key]}</h3>
        <label class="param-inline-control">
          <input class="percent-input" name="earlyPercent" inputmode="numeric">
          <span class="percent-suffix">%</span>
        </label>
      </div>
    `;

    midway.innerHTML = `
      <div class="midway-inline-row">
        <div class="midway-inline-label">成熟剩余时间：</div>
        <div class="midway-inline-controls">
          ${buildTimeGroup("midwayRest")}
        </div>
      </div>
    `;
  }
}

function buildTimeGroup(prefix) {
  return `
    <div class="time-group" data-time-group="${prefix}">
      <input class="time-segment" name="${prefix}Hours" inputmode="numeric" maxlength="2" aria-label="小时">
      <span class="time-colon">:</span>
      <input class="time-segment" name="${prefix}Mins" inputmode="numeric" maxlength="2" aria-label="分钟">
      <span class="time-colon">:</span>
      <input class="time-segment" name="${prefix}Secs" inputmode="numeric" maxlength="2" aria-label="秒">
    </div>
  `;
}

function wireCommonEvents(module, panel) {
  const moduleState = state[module.key];
  const datetimeInput = panel.querySelector(".datetime-input");
  const datetimeButton = panel.querySelector(".datetime-display-button");
  datetimeInput.value = moduleState.datetime;
  updateDateTimeDisplay(panel, moduleState.datetime);
  datetimeInput.addEventListener("change", (event) => {
    moduleState.datetime = event.target.value;
    updateDateTimeDisplay(panel, moduleState.datetime);
    persist();
  });
  datetimeButton.addEventListener("click", () => {
    datetimeInput.showPicker?.();
    datetimeInput.focus();
    datetimeInput.click();
  });

  panel.querySelector(".now-button").addEventListener("click", () => {
    moduleState.datetime = toDatetimeLocalValue(new Date());
    datetimeInput.value = moduleState.datetime;
    updateDateTimeDisplay(panel, moduleState.datetime);
    persist();
  });

  panel.querySelectorAll(".step-button").forEach((button) => {
    button.addEventListener("click", () => {
      const updated = addSeconds(fromDatetimeLocalValue(datetimeInput.value), Number(button.dataset.seconds));
      moduleState.datetime = toDatetimeLocalValue(updated);
      datetimeInput.value = moduleState.datetime;
      updateDateTimeDisplay(panel, moduleState.datetime);
      persist();
    });
  });

  panel.querySelectorAll("input[name]").forEach((input) => {
    input.value = moduleState[input.name] ?? "";
    input.addEventListener("input", (event) => {
      moduleState[event.target.name] = event.target.value;
      persist();
    });
  });

  wireTimeGroups(panel, moduleState);

  panel.querySelectorAll(".mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      moduleState.mode = button.dataset.mode;
      applyMode(module.key);
      persist();
    });
  });

  panel.querySelector(".compute-button").addEventListener("click", () => {
    computeModule(module.key);
  });
}

function hydrateFromState() {
  MODULES.forEach((module) => {
    updateDurationButtons(module.key);
    applyMode(module.key);
  });
}

function updateDurationButtons(moduleKey) {
  const panel = panels.get(moduleKey);
  panel.querySelectorAll(".duration-button").forEach((button) => {
    button.classList.toggle("is-active", Number(button.dataset.value) === state[moduleKey].duration);
  });
}

function applyMode(moduleKey) {
  const panel = panels.get(moduleKey);
  const moduleState = state[moduleKey];
  panel.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.mode === moduleState.mode);
  });
  panel.querySelector(".optimal-time-card").classList.toggle("is-hidden", moduleState.mode !== "optimal");
  panel.querySelector(".optimal-inputs").classList.toggle("is-hidden", moduleState.mode !== "optimal");
  panel.querySelector(".midway-inputs").classList.toggle("is-hidden", moduleState.mode !== "midway");
}

function setActiveModule(moduleKey) {
  panels.forEach((panel, key) => {
    panel.classList.toggle("is-active", key === moduleKey);
  });
  renderTabs();
}

function showWarning(moduleKey, message) {
  const panel = panels.get(moduleKey);
  const warningCard = panel.querySelector(".warning-card");
  warningCard.classList.remove("is-hidden");
  warningCard.querySelector(".warning-text").textContent = message;
}

function clearWarning(moduleKey) {
  const panel = panels.get(moduleKey);
  panel.querySelector(".warning-card").classList.add("is-hidden");
  panel.querySelector(".warning-text").textContent = "";
}

function renderResult(moduleKey, result) {
  const panel = panels.get(moduleKey);
  const resultCard = panel.querySelector(".result-card");
  const resultList = panel.querySelector(".result-list");
  resultList.innerHTML = "";
  result.entries.forEach((entry) => {
    const item = document.createElement("li");
    const row = document.createElement("div");
    row.className = "result-row";
    const main = document.createElement("div");
    main.className = "result-main";
    main.textContent = entry.text;
    const offset = document.createElement("div");
    offset.className = "result-offset";
    offset.textContent = formatOffset(entry.time);
    row.append(main, offset);
    item.appendChild(row);
    resultList.appendChild(item);
  });
  resultCard.classList.remove("is-hidden");

  const statsCard = panel.querySelector(".stats-card");
  const statsList = panel.querySelector(".stats-list");
  statsList.innerHTML = "";
  result.fiveDayStats.forEach((line) => {
    const item = document.createElement("li");
    item.textContent = line;
    statsList.appendChild(item);
  });
  statsCard.classList.remove("is-hidden");
}

function formatOffset(targetTime) {
  const seconds = Math.max(diffSeconds(new Date(), new Date(targetTime)), 0);
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}小时${mins}分钟之后`;
}

function wireTimeGroups(panel, moduleState) {
  panel.querySelectorAll(".time-group").forEach((group) => {
    const inputs = [...group.querySelectorAll(".time-segment")];
    const focusSegment = (targetInput, shouldReplace = true) => {
      targetInput.dataset.replace = shouldReplace ? "true" : "false";
      targetInput.focus();
      targetInput.select();
    };

    inputs.forEach((input) => {
      const normalized = normalizeSegmentValue(moduleState[input.name]);
      input.value = normalized.display;
      input.dataset.buffer = normalized.buffer;
      input.addEventListener("focus", () => {
        input.select();
      });
      input.addEventListener("pointerdown", () => {
        input.dataset.replace = "true";
      });
      input.addEventListener("click", () => {
        input.dataset.replace = "true";
        input.select();
      });
    });

    inputs.forEach((input, index) => {
      input.addEventListener("keydown", (event) => {
        if (/^\d$/.test(event.key)) {
          event.preventDefault();
          if (input.dataset.replace === "true") {
            input.dataset.buffer = "";
            input.dataset.replace = "false";
          }
          const buffer = input.dataset.buffer || "";
          if (buffer.length < 2) {
            const nextBuffer = `${buffer}${event.key}`;
            applySegmentValue(input, nextBuffer, moduleState);
            return;
          }
          if (index < inputs.length - 1) {
            const nextInput = inputs[index + 1];
            focusSegment(nextInput, false);
            nextInput.dataset.buffer = "";
            applySegmentValue(nextInput, event.key, moduleState);
            return;
          }
          applySegmentValue(input, event.key, moduleState);
          return;
        }

        if ((event.key === "Enter" || event.key === "NumpadEnter") && index < inputs.length - 1) {
          event.preventDefault();
          focusSegment(inputs[index + 1], true);
          return;
        }

        if (event.key === "Backspace") {
          event.preventDefault();
          if (input.dataset.replace === "true") {
            input.dataset.replace = "false";
          }
          const buffer = input.dataset.buffer || "";
          if (buffer.length === 0) {
            if (index > 0) {
              const prevInput = inputs[index - 1];
              focusSegment(prevInput, false);
              const prevBuffer = prevInput.dataset.buffer || "";
              applySegmentValue(prevInput, prevBuffer.slice(0, -1), moduleState);
            }
            return;
          }
          applySegmentValue(input, buffer.slice(0, -1), moduleState);
          return;
        }

        if (event.key === "ArrowLeft" && index > 0) {
          event.preventDefault();
          focusSegment(inputs[index - 1], true);
        }
        if (event.key === "ArrowRight" && index < inputs.length - 1) {
          event.preventDefault();
          focusSegment(inputs[index + 1], true);
        }
      });
    });
  });
}

function normalizeSegmentValue(rawValue) {
  const digits = String(rawValue ?? "").replace(/\D/g, "").slice(-2);
  if (!digits) {
    return { buffer: "", display: "00" };
  }
  if (digits.length === 1) {
    return { buffer: digits, display: `0${digits}` };
  }
  return { buffer: digits, display: digits };
}

function applySegmentValue(input, buffer, moduleState) {
  const safeBuffer = String(buffer ?? "").replace(/\D/g, "").slice(0, 2);
  input.dataset.buffer = safeBuffer;
  input.value = safeBuffer.length === 0 ? "00" : safeBuffer.length === 1 ? `0${safeBuffer}` : safeBuffer;
  moduleState[input.name] = input.value;
  persist();
}

function getHms(moduleState, prefix) {
  const hours = Number(moduleState[`${prefix}Hours`] || 0);
  const mins = Number(moduleState[`${prefix}Mins`] || 0);
  const secs = Number(moduleState[`${prefix}Secs`] || 0);
  const valid = [hours, mins, secs].every((value) => Number.isInteger(value) && value >= 0 && value <= 60);
  if (!valid) {
    return null;
  }
  return { hours, mins, secs, total: formatDurationFromFields(hours, mins, secs) };
}

function computeModule(moduleKey) {
  clearWarning(moduleKey);
  const moduleState = state[moduleKey];
  const duration = moduleState.duration;
  let result = null;

  if (moduleKey === "plant") {
    const addGap = parsePercent(moduleState.addGapPercent);
    if (addGap === null) {
      showWarning(moduleKey, "水分维持时间增加(%)输入的不是整数!");
      return;
    }
    if (moduleState.mode === "optimal") {
      result = computePlantOptimal({
        baseTime: fromDatetimeLocalValue(moduleState.datetime),
        duration,
        addGap
      });
    } else {
      const rest = getHms(moduleState, "midwayRest");
      const hold = getHms(moduleState, "midwayHold");
      if (!rest || !hold) {
        showWarning(moduleKey, "警告：输入的时分秒格式错误！");
        return;
      }
      result = computePlantMidway({
        nowTime: new Date(),
        duration,
        addGap,
        restTimeSecs: rest.total,
        holdTimeSecs: hold.total
      });
    }
  }

  if (moduleKey === "ani") {
    const early = parsePercent(moduleState.earlyPercent);
    const rest = getHms(moduleState, "midwayRest");
    if (early === null) {
      showWarning(moduleKey, "输入的提前量(%)不是整数!");
      return;
    }
    result = moduleState.mode === "optimal"
      ? computeAnimalOptimal({ baseTime: fromDatetimeLocalValue(moduleState.datetime), duration, early })
      : (() => {
          if (!rest) {
            showWarning(moduleKey, "警告：输入的时分秒格式错误！");
            return null;
          }
          return computeAnimalMidway({ nowTime: new Date(), duration, early, restTimeSecs: rest.total });
        })();
  }

  if (moduleKey === "fish") {
    const early = parsePercent(moduleState.earlyPercent);
    const rest = getHms(moduleState, "midwayRest");
    if (early === null) {
      showWarning(moduleKey, "输入的提前量(%)不是整数!");
      return;
    }
    result = moduleState.mode === "optimal"
      ? computeFishOptimal({ baseTime: fromDatetimeLocalValue(moduleState.datetime), duration, early })
      : (() => {
          if (!rest) {
            showWarning(moduleKey, "警告：输入的时分秒格式错误！");
            return null;
          }
          return computeFishMidway({ nowTime: new Date(), duration, early, restTimeSecs: rest.total });
        })();
  }

  if (moduleKey === "mach") {
    const early = parsePercent(moduleState.earlyPercent);
    const rest = getHms(moduleState, "midwayRest");
    if (early === null) {
      showWarning(moduleKey, "输入的提前量(%)不是整数!");
      return;
    }
    result = moduleState.mode === "optimal"
      ? computeMachineOptimal({ baseTime: fromDatetimeLocalValue(moduleState.datetime), duration, early })
      : (() => {
          if (!rest) {
            showWarning(moduleKey, "警告：输入的时分秒格式错误！");
            return null;
          }
          return computeMachineMidway({ nowTime: new Date(), duration, early, restTimeSecs: rest.total });
        })();
  }

  if (!result) {
    return;
  }
  if (result.error) {
    showWarning(moduleKey, result.error);
    return;
  }
  renderResult(moduleKey, result);
}

function updateDateTimeDisplay(panel, value) {
  const date = fromDatetimeLocalValue(value);
  panel.querySelector(".datetime-date").textContent =
    `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  panel.querySelector(".datetime-time").textContent =
    `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}
