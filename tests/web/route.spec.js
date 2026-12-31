const { test, expect } = require("@playwright/test");

// Object IDs for the puzzle pieces, their matching targets, and the success
// sprite. The test only reads the runtime. All inputs go through the browser.
const exercises = [
  [2, "Отлично14", [
    ["аж", "роз"], ["кемс", "голуб"], ["ког", "фиол"], ["шаптал2", "черн"],
    ["к1орни3", "зел4"], ["туьрка2", "жел"], ["етта3", "син"], ["Хьамц2", "кра"]
  ]],
  [3, "Отлично15", [
    ["чкнопка"], ["чiара", "фр"], ["чiара2", "фр2"], ["чiара3", "фр3"], ["чiара4", "фр4"]
  ]],
  [4, "Отлично16", [
    ["Чай", "чайС"], ["Варени", "варениС"], ["Бепиг", "хлебС"],
    ["Бепиг2", "квад"], ["Варени2", "квад2"], ["Чай2", "квад3"]
  ]],
  [5, "Отлично", [["Аьрро", "аьрро2"], ["Аьтто", "аьтто2"], ["йукъера", "йуккъера"]]],
  [6, "Отлично2", [["шийла"], ["буьйсана"]]],
  [7, "Отлично13", [
    ["Яь5", "МукъаФР"], ["Аь7", "МукъаФР2"], ["У9", "МукъаФР3"],
    ["ЯблокоКХ", "МукъазаФР"], ["ЯблокоI", "МукъазаФР2"], ["Хь8", "МукъазаФР3"]
  ]],
  [8, "Отлично3", [["Арахь", "Арахь2"], ["Дог1а", "дог1а2"], ["Дог1у", "дог1у2"]]],
  [9, "Отлично4", [
    ["акхарой2", "дечиг1"], ["бос2", "дечиг2"], ["къиг2", "дечиг3"], ["дош2", "дечиг4"]
  ]],
  [10, "Отлично6", [
    ["ж1ов", "ж1ов2"], ["диг", "диг2"], ["хаьрха", "хаьрха2"], ["баьл", "баьл2"], ["кор2", "кор"]
  ]],
  [11, "Отлично7", [["морковка", "морковка2"], ["яблоко", "яблоко2"], ["молоко", "молоко2"]]],
  [12, "Отлично8", [
    ["Вуд2", "Вуд"], ["Солнышко2", "Солнышко"], ["Домик2", "Домик"], ["Облако2", "Облако3"]
  ]],
  [13, "Отлично9", ["KeyU", "KeyJ", "KeyD", "KeyH"]],
  [14, "Отлично20", [["оха2", "Оха"], ["болх6", "болх5"], ["а22", "бо2"], ["бо3", "а21"]]],
  [15, "Отлично21", [["Крылья2", "Крылья"], ["Ноги2", "ноги"], ["Глаза2", "Глаза"]]],
  [16, "Отлично10", [
    ["Оршот2", "Оршот"], ["Шинари2", "Шинари"], ["Кхаари2", "Кхаари"],
    ["Йеари2", "Йеари"], ["П1ераскан2", "П1ераскан"], ["Шот2", "Шот"], ["К1иран2", "К1иран"]
  ]],
  [17, "Отлично11", [["Бревно", "fireanimation_"], ["Бревно4", "fireanimation_"], ["Бревно6", "fireanimation_"]]],
  [18, "Отлично12", [
    ["ТриЯблока", "Кхоъ"], ["ПятьЯблок", "Пхиъ"], ["СемьЯблок", "Ворх1"], ["ШестьЯблок", "Йалх"],
    ["ЧетыреЯблока", "Диъ"], ["ВосемьЯблок", "Барх1"], ["ОдноЯблоко", "Цхьаъ"], ["ДвеЯблоки", "Шиъ"]
  ]],
  [19, "Отлично22", [["Брк", "zx4"], ["Кз", "zx"], ["Мнг", "zx2"], ["Гб", "zx3"]]],
  [20, "Отлично23", [
    ["СтаяПтиц3", "СтаяПтиц2"], ["Огонь3", "Огонь2"], ["Волчара3", "Волчара2"], ["Водопад3", "Водопад2"],
    ["СтаяПтиц", "ПустойФрейм5"], ["Огонь", "ПустойФрейм6"], ["Волчара", "ПустойФрейм7"], ["Водопад", "ПустойФрейм8"]
  ]]
];

async function layout(page, name) {
  await page.waitForFunction(name => {
    try {
      const runtime = window.c3_runtimeInterface?._GetLocalRuntime()?.GetIRuntime();
      return runtime?.layout.name === name && runtime.tickCount > 2;
    } catch {
      return false;
    }
  }, name, { timeout: 60_000 });
}

async function play(page, move) {
  if (typeof move === "string") return page.keyboard.press(move);
  // The fish in puzzle 3 and the second set of targets in puzzle 20 appear
  // on a later tick. Only drag objects once both ends are on the canvas.
  await page.waitForFunction(keys => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    return keys.every(key => {
      const o = objects[key].getFirstInstance();
      return o && o.x > 0 && o.y > 0 && o.x < 1920 && o.y < 1080;
    });
  }, move, { timeout: 5000 });
  const [from, to] = await page.evaluate(keys => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    const box = document.querySelector("canvas").getBoundingClientRect();
    // Grab the cup below its transparent steam and the tool above the
    // bottom-right arrow. Keep this grip offset for the drop too.
    const offset = { Чай: 40, диг: -50 }[keys[0]] || 0;
    return keys.map(key => {
      const o = objects[key].getFirstInstance();
      return { x: box.x + box.width * o.x / 1920, y: box.y + box.height * (o.y + offset) / 1080 };
    });
  }, move);
  if (!to) return page.mouse.click(from.x, from.y);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 2 });
  await page.mouse.up();
}

async function solved(page, sprite) {
  return page.evaluate(name => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    const o = objects[name].getFirstInstance();
    return !!o && o.isVisible && o.x > 0 && o.y > 0 && o.x < 1920 && o.y < 1080;
  }, sprite);
}

async function objectPosition(page, name) {
  return page.evaluate(key => {
    // Wrong answers in puzzles 11 and 17 restart the layout.
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    const o = objects[key].getFirstInstance();
    return o ? [o.x, o.y] : null;
  }, name);
}

async function tryWrongAnswer(page, number) {
  if (number === 5) {
    // A piece can snap to a wrong position but should still be movable.
    const wrong = await objectPosition(page, "аьтто2");
    await play(page, ["Аьрро", "аьтто2"]);
    await expect.poll(() => objectPosition(page, "Аьрро")).toEqual(wrong);
  } else if (number === 9) {
    const wrong = await objectPosition(page, "дечиг2");
    await play(page, ["акхарой2", "дечиг2"]);
    await expect.poll(() => objectPosition(page, "акхарой2")).toEqual(wrong);
  } else if (number === 11) {
    // A wrong food item should undo an earlier correct match.
    const start = await objectPosition(page, "морковка");
    const goal = await objectPosition(page, "морковка2");
    await play(page, ["морковка", "морковка2"]);
    await expect.poll(() => objectPosition(page, "морковка")).toEqual(goal);
    await play(page, ["мясо", "яблоко2"]);
    await expect.poll(() => objectPosition(page, "морковка")).toEqual(start);
  } else if (number === 12) {
    // This puzzle allows a drop on an unrelated object without snapping.
    const [x, y] = await objectPosition(page, "Домик");
    await play(page, ["Вуд2", "Домик"]);
    await expect.poll(async () => {
      const [left, top] = await objectPosition(page, "Вуд2");
      return Math.hypot(left - x, top - y);
    }).toBeLessThan(5);
  } else if (number === 13) {
    await page.keyboard.press("KeyZ");
  } else if (number === 17) {
    const start = await objectPosition(page, "Бревно");
    await play(page, ["Бревно", "fireanimation_"]);
    await expect.poll(() => objectPosition(page, "Бревно")).not.toEqual(start);
    await play(page, ["Бревно3", "fireanimation_"]);
    await expect.poll(() => objectPosition(page, "Бревно")).toEqual(start);
  }
}

test("complete all 19 route exercises and replay them", async ({ page }) => {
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
  expect((await page.goto("/route.html")).status()).toBe(200);
  await layout(page, "ПазлСтраница");
  const next = page.locator(".route-forward-arrow");
  const back = page.locator(".route-back-arrow");
  await expect(back).toHaveCSS("pointer-events", "none");
  expect(exercises.map(([n]) => n)).toEqual(Array.from({ length: 19 }, (_, i) => i + 2));

  async function complete([number, badge, moves], replay = false) {
    const direction = replay && number < 20 ? back : next;
    await test.step(`${replay ? "Replay" : "Solve"} puzzle ${number}`, async () => {
      await direction.click();
      await layout(page, "ПазлСтр" + number);
      if (number === 20) await expect(next).toHaveCSS("pointer-events", "none");
      if (!replay) await tryWrongAnswer(page, number);
      for (const move of moves) {
        expect(await solved(page, badge)).toBe(false);
        await expect(next).not.toHaveClass(/route-ready-next/);
        await play(page, move);
      }
      await expect.poll(() => solved(page, badge)).toBe(true);
      await expect(next).toHaveClass(/route-ready-next/);
      expect(errors).toEqual([]);
    });
  }

  for (const exercise of exercises) await complete(exercise);
  // Re-enter the last puzzle via the previous one, then solve the rest
  // in reverse order to exercise the other direction of navigation.
  await back.click();
  await layout(page, "ПазлСтр19");
  for (const exercise of exercises.slice().reverse()) await complete(exercise, true);
  await back.click();
  await layout(page, "ПазлСтраница");
  await expect(back).toHaveCSS("pointer-events", "none");
  await expect(next).not.toHaveClass(/route-ready-next/);
  expect(errors).toEqual([]);
});

test("play the victory sound after completing the first puzzle", async ({ page }) => {
  // All media are preloaded. A successful response alone cannot prove playback.
  await page.addInitScript(() => {
    window.completedBuffers = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const { context, buffer } = this;
      const started = context.currentTime;
      this.addEventListener("ended", () => {
        if (context.state === "running" && context.currentTime - started >= buffer.duration - 0.05) {
          window.completedBuffers.push(buffer);
        }
      }, { once: true });
      return start.apply(this, args);
    };
  });
  const victory = page.waitForResponse(response =>
    decodeURI(new URL(response.url()).pathname) === "/media/победа.webm");
  await page.goto("/route.html");
  await layout(page, "ПазлСтраница");
  const clip = await victory;
  expect(clip.status()).toBe(200);
  await page.locator(".route-forward-arrow").click();
  await layout(page, "ПазлСтр2");
  const [, badge, moves] = exercises[0];
  for (const move of moves.slice(0, -1)) await play(page, move);
  expect(await page.evaluate(() => window.completedBuffers.some(b => b.duration > 1))).toBe(false);
  await play(page, moves.at(-1));
  await expect.poll(() => solved(page, badge)).toBe(true);
  await page.waitForFunction(() => window.completedBuffers.some(b => b.duration > 1));
  // Compare decoded samples to the actual victory response at the output rate.
  const matched = await page.evaluate(async bytes => {
    const played = window.completedBuffers.find(b => b.duration > 1);
    const decoder = new OfflineAudioContext(1, 1, played.sampleRate);
    const reference = await decoder.decodeAudioData(Uint8Array.from(bytes).buffer);
    const samples = reference.getChannelData(0);
    const output = played.getChannelData(0);
    return samples.length === output.length && samples.some(s => Math.abs(s) > 0.001)
      && samples.every((s, i) => Math.abs(s - output[i]) < 0.0001);
  }, Array.from(await clip.body()));
  expect(matched).toBe(true);
});

test("return from the book puzzle, repeat it and reach every task from the menu", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const menu = page.getByRole("button", { name: "Меню заданий" });
  const button = name => page.getByRole("button", { name, exact: true });
  const status = page.getByRole("status");
  await page.goto("/");
  await layout(page, "Главное меню");
  await expect(menu).toBeHidden();
  await page.mouse.click(704, 400);
  await layout(page, "ПазлСтраница");
  await page.mouse.click(208, 217);
  await layout(page, "ПазлСтр12");
  const [, badge, moves] = exercises.find(([number]) => number === 12);
  for (const move of moves) await play(page, move);
  await expect(status).toHaveText("Задание выполнено");
  await menu.click();
  await button("Повторить задание").click();
  await expect.poll(() => solved(page, badge)).toBe(false);
  await expect(status).toHaveText("");
  await expect(page.locator(".route-forward-arrow")).not.toHaveClass(/route-ready-next/);
  await menu.click();
  await button("К списку заданий").click();
  await layout(page, "ПазлСтраница");
  for (const number of [2, 6, 13]) {
    await menu.click();
    const choose = page.getByRole("combobox", { name: "Выбрать задание" });
    await expect(choose.locator("option")).toHaveCount(20);
    await choose.selectOption("ПазлСтр" + number);
    await layout(page, "ПазлСтр" + number);
  }
  await expect(button("Клавиатура")).toBeVisible();
  await menu.click();
  await button("Главное меню").click();
  await layout(page, "Главное меню");
  await expect(menu).toBeHidden();
  expect(errors).toEqual([]);
});

test("native replay clears the result on layouts 7 and 10 without leaving the exercise", async ({ page }) => {
  await page.goto("/route.html");
  await layout(page, "ПазлСтраница");
  const menu = page.getByRole("button", { name: "Меню заданий" });
  const status = page.getByRole("status");
  for (const [number, x, y] of [[7, 63, 150], [10, 69, 146]]) {
    await menu.click();
    await page.getByRole("combobox").selectOption("ПазлСтр" + number);
    await layout(page, "ПазлСтр" + number);
    const [, badge, moves] = exercises.find(([n]) => n === number);
    for (const move of moves) await play(page, move);
    await expect(status).toHaveText("Задание выполнено");
    await page.mouse.click(x, y);
    await expect.poll(() => solved(page, badge)).toBe(false);
    await layout(page, "ПазлСтр" + number);
    await expect(status).toHaveText("");
    await expect(page.locator(".route-forward-arrow")).not.toHaveClass(/route-ready-next/);
  }
  await menu.click();
  await page.getByRole("button", { name: "Главное меню" }).click();
  await page.waitForURL("/");
  await layout(page, "Главное меню");
  await expect(menu).toBeHidden();
});
