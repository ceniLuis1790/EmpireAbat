const { test, expect } = require("@playwright/test");

// Test at exactly half the original 1920 × 1080 layout.
test.use({ viewport: { width: 960, height: 540 } });

// Grid indices are zero-based. The remaining fields identify the book page,
// game, completion sprite and one valid solution using exported object names.
// A single letter selects ten matching tiles. Names are taps and pairs are drags.
const games = [
  [0, "A", "Игра_А", "Выполнено", "А"],
  [1, "Aь", "Игра_Аь", "Выполнено", [
    ["АьО", "ИграАь"], ["Спрайт8", "ИграАь2"], ["зОб", "ИграАь3"],
    ["уОб", "ИграАь4"]
  ]],
  [2, "Б", "Игра_Б", "Выполнено", [
    ["ББ", "ИграЕЕ2"], ["ЕЕ", "ИграЕЕ"], ["РР", "ИграРР"],
    ["АА", "ИграАА"], ["ЛЛ", "ИграЛЛ"], ["ЛЛ2", "ИграЛЛ2"],
    ["АА2", "ИграАА2"]
  ]],
  [3, "В", "Игра_В", "Выполнено", [
    ["О_В", "ИграХ"], ["Х_В", "ИграХ2"], ["А_В", "ИграХ3"],
    ["Б_Х", "ИграХ4"], ["О_В2", "ИграХ5"], ["Л_В", "ИграХ6"],
    ["Х_В2", "ИграХ7"], ["Б_Х2", "ИграХ8"], ["О_В3", "ИграХ9"]
  ]],
  [4, "Г", "Игра_Г", "Выполнено", [
    ["ЛА", "Спрайт13"], ["ДАР", "Спрайт14"], ["БА", "Спрайт15"],
    ["ГА", "Спрайт16"], ["ЗА", "Спрайт17"], ["МА", "Спрайт18"],
    ["СУ", "Спрайт10"]
  ]],
  [5, "ГI", "Игра_ГI", "Выполнено", [
    ["ШапталТ", "Спрайт22"], ["хьечашТ", "Спрайт21"], ["КемсашТ", "Спрайт24"],
    ["ХьорматТ", "Спрайт20"], ["Б1араТ", "Спрайт19"], ["ХьайбаТ", "Спрайт23"]
  ]],
  [6, "Д", "Игра Д", "Выполнено", [
    ["Спрайт36", "Хи"], ["Спрайт37", "сир"], ["Спрайт38", "ла1"],
    ["Спрайт39", "да"], ["Спрайт40", "ра"], ["Спрайт41", "Да1"],
    ["Спрайт42", "дас"], ["Спрайт43", "болх"], ["Спрайт44", "си"],
    ["Спрайт45", "ха"], ["Спрайт46", "Хи2"]
  ]],
  [9, "Ж", "Игра_Ж", "OK2", ["Т1амар", "Т1амар3", "Т1амар10"]],
  [10, "З", "Игра_З", "Выполнено2", [
    ["Л6", "ИграЕЕ4"], ["А12", "ИграЕЕ5"], ["А13", "ИграЕЕ7"],
    ["М5", "ИграЕЕ6"], ["З6", "ИграЕЕ8"]
  ]],
  [11, "И", "Игра_И", "Выполнено", "И"],
  [12, "Й", "Игра_Й", "Выполнено", ["ЙОЗАНАН", "йиситин", "йоза", "йисита", "хастийра", "йисамас"]],
  [13, "К", "Игра_К", "Выполнено", [
    ["дедира", "К8"], ["бедира", "К9"], ["йедира", "К7"],
    ["ведира", "К6"]
  ]],
  [15, "Къ", "Игра_Къ", "OK", [
    ["уйьт1е", "уьйт1е"], ["мархаш", "Мархаш2"], ["Дитташ", "Дитташ2"],
    ["лами2", "Лами"], ["тхов", "тхов2"]
  ]],
  [16, "КI", "Игра_КI", "OK", [
    ["К1еза", "Ж1аьлин"], ["К1орни", "Гомашан"], ["Буьхьиг", "Газанан"],
    ["Эса", "Аьттан"], ["Чай1та", "Чан"], ["Бекъа", "Говран"]
  ]],
  [17, "Л", "Игра_Л", "OK2", [
    ["ал2", "алФ"], ["ол2", "олФ"], ["ул2", "улФ"],
    ["ил2", "илФ"], ["ли2", "лиФ"], ["ла3", "лаФ"],
    ["ло2", "лоФ"], ["лу2", "луФ"]
  ]],
  [18, "М", "Игра_М", "Выполнено", [
    ["а18", "фрейм"], ["м8", "фрейм2"], ["ил4", "фрейм3"],
    ["ам", "фрейм4"], ["у6", "фрейм5"], ["лBlue", "фрейм6"],
    ["ли3", "фрейм7"], ["о5", "фрейм8"]
  ]],
  [19, "Н", "Игра_Н", "Выполнено", ["санус", "Нанас", "налха", "нурас"]],
  [20, "О", "Игра_О", "Выполнено", "О"],
  [21, "Оь", "Игра_Оь", "Выполнено", ["W2", "W12", "W18"]],
  [22, "П", "Игра_П", "Выполнено", [
    ["поппар", "fr"], ["поппар2", "fr2"], ["поппар5", "fr3"],
    ["поппар6", "fr4"], ["поппар3", "fr5"], ["поппар4", "fr6"]
  ]],
  [24, "Р", "Игра_Р", "Выполнено", [
    ["РАФрейм", "ПУСТОЙФРЕЙМ"], ["РАФрейм2", "ПУСТОЙФРЕЙМ2"], ["РУФрейм", "ПУСТОЙФРЕЙМ3"],
    ["РУФрейм2", "ПУСТОЙФРЕЙМ4"]
  ]],
  [25, "С", "Игра_С", "Выполнено", [
    ["ис", "fr7"], ["ла99", "fr8"], ["ма99", "fr9"],
    ["ил99", "fr10"], ["ли99", "fr11"], ["о99", "fr12"],
    ["лу99", "fr13"]
  ]],
  [26, "Т", "Игра_Т", "Выполнено", [
    ["98т", "fra"], ["98а", "fra2"], ["98л", "fra3"],
    ["98л2", "fra4"], ["98а2", "fra5"], ["99р", "fra6"],
    ["99х", "fra7"], ["98о", "fra8"]
  ]],
  [28, "У", "Игра_У", "Выполнено", "У"],
  [29, "Уь", "Игра_Уь", "Выполнено", [
    ["уь5", "fram"], ["й5", "fram2"], ["р5", "fram3"],
    ["и5", "fram4"], ["г10", "fram5"]
  ]],
  [30, "Ф", "Игра_Ф", "Выполнено", "Ф"],
  [31, "Х", "Игра_Х", "Выполнено", "Х"],
  [33, "ХI", "Игра_ХI", "OK2", [
    ["Терса", "FF"], ["Уг1у", "FF2"], ["Г1ерг1а", "FF3"],
    ["оьху", "FF4"]
  ]],
  [34, "Ц", "Игра_Ц", "OK2", [
    ["цц", "far3"], ["ии3", "far2"], ["цц2", "far"],
    ["ии4", "far4"], ["гг", "far5"]
  ]],
  [35, "ЦI", "Игра_Ц1", "OK", [
    ["кот", "frame"], ["соб", "frame2"], ["бор", "frame3"],
    ["лош", "frame4"]
  ]],
  [43, "Э", "Игра_Э", "Выполнено", "Э"],
];

async function enter(page, name) {
  // Construct reports a layout name before the first frame accepts input.
  const firstFrame = await page.waitForFunction(expected => {
    try {
      const runtime = window.c3_runtimeInterface?._GetLocalRuntime()?.GetIRuntime();
      return runtime?.layout.name === expected && runtime.tickCount;
    } catch {
      return false;
    }
  }, name, { timeout: name === "Главное меню" ? 90_000 : 20_000 });
  await page.waitForFunction(first =>
    window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime().tickCount > first, firstFrame);
}

async function click(page, x, y, target, clickCount = 1) {
  await test.step(`navigate to ${target}`, async () => {
    await page.mouse.click(x / 2, y / 2, { clickCount });
    await enter(page, target);
  });
}

async function visibleBadge(page, name) {
  return page.evaluate(key => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    const sprite = objects[key].getFirstInstance();
    return sprite.isVisible && sprite.x > 0 && sprite.y > 0 && sprite.x < 1920 && sprite.y < 1080;
  }, name);
}

async function play(page, action) {
  const [piece, target] = Array.isArray(action) ? action : [action];
  const [start, end] = await page.evaluate(([piece, target]) => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    const tile = objects[piece].getFirstInstance();
    const slot = target && objects[target].getFirstInstance();
    // Several letters have a transparent centre. Find an interior point of
    // the actual hit area and preserve this grip offset throughout the drag.
    const offsets = [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4];
    for (const offset of offsets) {
      for (const shift of offsets) {
        const dx = tile.width * shift;
        const dy = tile.height * offset;
        const x = tile.x + dx;
        const y = tile.y + dy;
        if (![[-3, -3], [3, -3], [0, 0], [-3, 3], [3, 3]].every(([u, v]) =>
          tile.containsPoint(x + u, y + v))) continue;
        return [[x / 2, y / 2], slot && [(slot.x + dx) / 2, (slot.y + dy) / 2]];
      }
    }
    throw new Error(`No selectable point on ${piece}`);
  }, [piece, target]);
  if (!end) return page.mouse.click(...start);
  await page.mouse.move(...start);
  await page.mouse.down();
  await page.mouse.move(...end, { steps: 2 });
  await page.mouse.up();
}

async function selectTiles(page, letter) {
  // All seven tile games share a global array. A completed game must leave
  // room to select ten letters the next time we open a game from the book.
  const row = () => page.evaluate(() => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    const slots = objects.Array.getFirstInstance();
    return Array.from({ length: slots.width }, (_, x) => slots.getAt(x));
  });
  expect(await row()).toEqual(Array(10).fill(0));
  const tiles = await page.evaluate(letter => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    return objects.Sprite.getAllInstances()
      .filter(o => o.instVars.word === letter)
      .map(o => [o.x / 2, o.y / 2]);
  }, letter);
  expect(tiles).toHaveLength(10);
  for (const [x, y] of tiles) await page.mouse.click(x, y);
  await expect.poll(row).toEqual(Array(10).fill(letter));
}

test("complete all 31 linked letter games using browser input", async ({ page }) => {
  test.setTimeout(800_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  page.on("requestfailed", request => errors.push(request.url()));

  expect(new Set(games.map(game => game[2])).size).toBe(31);
  expect((await page.goto("/")).status()).toBe(200);
  await enter(page, "Главное меню");
  await click(page, 384, 320, "Элпаш");
  for (const [i, letter, game, badge, answer] of games) {
    await test.step(`solve ${game}`, async () => {
      await click(page, 288 + 160 * (i % 10), 160 + 192 * Math.floor(i / 10), letter, 2);
      await click(page, 1810, 115, game);
      expect(await visibleBadge(page, badge)).toBe(false);
      if (typeof answer === "string") await selectTiles(page, answer);
      else for (const action of answer) await play(page, action);
      await expect.poll(() => visibleBadge(page, badge), {
        message: `Expected ${badge} after solving ${game}`
      }).toBe(true);
      await click(page, 100, 90, letter);
      const back = await page.evaluate(() => {
        const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
        const button = objects.КнопкаНазадВМеню.getFirstInstance();
        return [button.x, button.y];
      });
      // Hover starts a sprite animation. Move before the pause so the hover
      // frame is rendered separately from the time-limited tap (333 ms).
      // A second tap near the previous one within 666 ms is a double tap.
      await page.mouse.move(back[0] / 2, back[1] / 2);
      await page.waitForTimeout(700);
      await page.waitForFunction(([x, y]) => {
        const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
        const button = objects.КнопкаНазадВМеню.getFirstInstance();
        return button.isVisible && button.containsPoint(x, y);
      }, back);
      await click(page, ...back, "Элпаш");
      expect(errors).toEqual([]);
    });
  }
});
