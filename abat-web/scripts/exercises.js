// Both entry points can reach the same exercises. Keep one controller and
// reset it on every layout start, even when Construct restarts the same name.
const map = "ПазлСтраница";
const school = "Школа";
const keyboardLayouts = new Set(["ПазлСтр13", school]);
const badges = [14, 15, 16, "", 2, 13, 3, 4, 6, 7, 8, 9, 20, 21, 10, 11, 12, 22, 23];
const order = [map, ...badges.map((_, i) => "ПазлСтр" + (i + 2))];

function button(parent, className, label, iconOnly = false) {
  const element = document.createElement("button");
  element.type = "button";
  element.className = className;
  if (iconOnly) element.setAttribute("aria-label", label);
  else element.textContent = label;
  parent.append(element);
  return element;
}

export function bindExercises(runtime) {
  const panel = document.createElement("nav");
  panel.lang = "ru";
  panel.setAttribute("aria-label", "Управление заданиями");
  panel.className = "route-panel";
  panel.hidden = true;
  // Construct listens on window. Without this boundary a keyboard tap can
  // also press the canvas replay button underneath it in the school lesson.
  for (const type of ["pointerdown", "pointerup", "pointermove", "pointercancel", "mousedown", "mouseup"]) {
    panel.addEventListener(type, event => event.stopPropagation());
  }
  document.body.append(panel);
  const back = button(panel, "route-back-arrow", "Предыдущее задание", true);
  const next = button(panel, "route-forward-arrow", "Следующее задание", true);
  const menu = button(panel, "route-menu", "Меню");
  menu.setAttribute("aria-label", "Меню заданий");
  const choices = document.createElement("div");
  choices.id = "route-actions";
  choices.hidden = true;
  panel.append(choices);
  menu.setAttribute("aria-controls", choices.id);
  menu.setAttribute("aria-expanded", "false");
  const restart = button(choices, "", "Повторить задание");
  const overview = button(choices, "", "К списку заданий");
  const select = document.createElement("select");
  select.setAttribute("aria-label", "Выбрать задание");
  select.add(new Option("Выбрать задание", ""));
  for (const [i, layout] of order.entries()) {
    if (i) select.add(new Option("Задание " + (i + 1), layout));
  }
  choices.append(select);
  const home = button(choices, "", "Главное меню");
  const toggle = button(panel, "route-toggle", "Клавиатура");
  const keys = document.createElement("div");
  keys.className = keys.id = "route-keys";
  keys.setAttribute("role", "group");
  keys.setAttribute("aria-label", "Экранная клавиатура");
  toggle.setAttribute("aria-controls", keys.id);
  const status = document.createElement("div");
  status.className = "route-status";
  status.setAttribute("role", "status");
  panel.append(keys, status);

  let current = "";
  let showKeys = false;
  let reward = "";
  let completed = false;
  function refreshKeyboard() {
    toggle.hidden = !keyboardLayouts.has(current) || completed;
    keys.hidden = toggle.hidden || !showKeys;
    toggle.setAttribute("aria-expanded", String(!keys.hidden));
  }
  function showMenu(open) {
    choices.hidden = !open;
    menu.setAttribute("aria-expanded", String(open));
  }
  menu.addEventListener("click", () => showMenu(choices.hidden));
  document.addEventListener("pointerdown", e => {
    if (!choices.hidden && e.target !== menu && !choices.contains(e.target)) showMenu(false);
  }, { capture: true });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !choices.hidden) {
      showMenu(false);
      menu.focus();
    }
  });
  toggle.addEventListener("click", () => {
    showKeys = !showKeys;
    refreshKeyboard();
  });

  // Preserve the export's keyboard conditions and send actual Cyrillic key codes.
  const rows = [
    ["ЙЦУКЕНГШЩЗХЪ", "Q W E R T Y U I O P BracketLeft BracketRight"],
    ["ФЫВАПРОЛДЖЭ", "A S D F G H J K L Semicolon Quote"],
    ["ЯЧСМИТЬБЮЁ", "Z X C V B N M Comma Period Backquote"]
  ];
  for (const [letters, codes] of rows) {
    const row = document.createElement("div");
    const positions = codes.split(" ");
    for (const [i, letter] of [...letters].entries()) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = letter;
      button.addEventListener("click", () => {
        if (keys.hidden || !keyboardLayouts.has(current)) return;
        const code = positions[i].length === 1 ? "Key" + positions[i] : positions[i];
        // This export checks numeric Keyboard.which as well as code.
        const which = positions[i].length === 1 ? positions[i].charCodeAt(0) : {
          BracketLeft: 219, BracketRight: 221, Semicolon: 186, Quote: 222,
          Comma: 188, Period: 190, Backquote: 192
        }[code];
        for (const type of ["keydown", "keyup"]) {
          window.dispatchEvent(new KeyboardEvent(type, {
            code, key: letter.toLowerCase(), which, keyCode: which
          }));
        }
      });
      row.append(button);
    }
    keys.append(row);
  }

  function markComplete(value) {
    completed = value;
    next.classList.toggle("route-ready-next", value);
    status.textContent = value ? "Задание выполнено" : "";
    refreshKeyboard();
  }

  function go(target) {
    if (!current || !target) return;
    showMenu(false);
    new Audio("media/щелчок.webm").play().catch(() => {});
    runtime.goToLayout(target);
  }
  back.addEventListener("click", () => go(order[order.indexOf(current) - 1]));
  next.addEventListener("click", () => go(order[order.indexOf(current) + 1]));
  restart.addEventListener("click", () => go(current));
  overview.addEventListener("click", () => go(map));
  select.addEventListener("change", () => {
    if (order.includes(select.value)) go(select.value);
    select.value = "";
  });
  home.addEventListener("click", () => {
    // The route data redirects the book menus back to the map.
    if (document.body.hasAttribute("data-route")) location.assign("./");
    else go("Главное меню");
  });
  function arrow(control, enabled) {
    control.disabled = !enabled;
    control.classList.toggle("is-visible", enabled);
  }
  runtime.addEventListener("beforeanylayoutend", () => {
    current = "";
    panel.hidden = true;
    showMenu(false);
    markComplete(false);
  });
  runtime.addEventListener("afteranylayoutstart", () => {
    const index = order.indexOf(runtime.layout.name);
    const isSchool = runtime.layout.name === school;
    if (index < 0 && !isSchool) return;
    current = runtime.layout.name;
    panel.classList.toggle("route-school", isSchool);
    showKeys = !isSchool && navigator.maxTouchPoints > 0;
    reward = isSchool ? "ПЗДР" : "Отлично" + badges[index - 1];
    markComplete(false);
    arrow(back, index > 0);
    arrow(next, !isSchool && index < order.length - 1);
    restart.hidden = overview.hidden = index === 0;
    panel.hidden = false;
  });
  runtime.addEventListener("tick", () => {
    if (!current || current === map || completed) return;
    const sprite = runtime.objects[reward]?.getFirstInstance();
    if (sprite?.isVisible && sprite.x > 0 && sprite.x < 1920 && sprite.y > 0 && sprite.y < 1080) {
      markComplete(true);
    }
  });
  window.addEventListener("route:task-complete", () => {
    if (!current || current === map || completed) return;
    markComplete(true);
    new Audio("media/победа.webm").play().catch(() => {});
  });
}
