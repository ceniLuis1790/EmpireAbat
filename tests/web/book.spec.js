const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const home = "Главное меню";
const alphabet = "Элпаш";

// Observe the active layout. All navigation must come from browser input.
async function layout(page, name) {
  // Construct's tickCount is global. A new layout can already have its
  // name while its first frame and input handlers are still loading.
  let enteredAt;
  await expect.poll(async () => {
    const tick = await page.evaluate(expected => {
      try {
        const runtime = window.c3_runtimeInterface?._GetLocalRuntime()?.GetIRuntime();
        return runtime?.layout.name === expected ? runtime.tickCount : null;
      } catch {
        return null;
      }
    }, name);
    if (tick === null) enteredAt = undefined;
    else if (enteredAt === undefined) enteredAt = tick;
    return tick !== null && tick > enteredAt;
  }, {
    message: `Wait for a live frame of ${name}`,
    intervals: [25, 50, 100, 250],
    timeout: name === home ? 90_000 : 20_000
  }).toBe(true);
}

async function open(page) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  page.on("requestfailed", request => errors.push(request.url()));
  expect((await page.goto("/")).status()).toBe(200);
  await layout(page, home);
  await expect(page.locator("canvas")).toBeVisible();
  return errors;
}

// Convert coordinates on the original 1920 × 1080 layout to CSS pixels,
// accounting for letterboxing in both portrait and landscape.
async function point(page, x, y) {
  const box = await page.locator("canvas").boundingBox();
  return [box.x + x * box.width / 1920, box.y + y * box.height / 1080];
}

const lastClick = new WeakMap();

async function click(page, x, y, target, twice = false) {
  await test.step(`open ${target} at ${x}, ${y}`, async () => {
    const [left, top] = await point(page, x, y);
    // Construct groups taps within 25 CSS pixels and 666 ms across layouts.
    // Two successive Back buttons often occupy the very same position.
    // Space those gestures apart without splitting actual double taps.
    const previous = lastClick.get(page);
    if (previous && Math.hypot(previous.left - left, previous.top - top) < 25) {
      await page.waitForTimeout(700);
    }
    await page.mouse.click(left, top, { clickCount: twice ? 2 : 1 });
    lastClick.set(page, { left, top });
    await layout(page, target);
  });
}

test("open all 49 alphabet pages and their 31 linked letter games", async ({ page }) => {
  // Over 160 transitions, each loading new textures on software WebGL.
  test.setTimeout(420_000);
  const errors = await open(page);
  await click(page, 384, 320, alphabet);
  // Match exact layout IDs in visual grid order, including Latin A and I.
  const letters = [
    "A", "Aь", "Б", "В", "Г", "ГI", "Д", "Е", "Ё", "Ж",
    "З", "И", "Й", "К", "Кх", "Къ", "КI", "Л", "М", "Н",
    "О", "Оь", "П", "ПI", "Р", "С", "Т", "ТI", "У", "Уь",
    "Ф", "Х", "Хь", "ХI", "Ц", "ЦI", "Ч", "ЧI", "Ш", "Щ",
    "Ъ", "Ы", "Ь", "Э", "Ю", "Юь", "Я", "Яь", "I"
  ];
  const games = {
    A: "Игра_А", Aь: "Игра_Аь", Б: "Игра_Б", В: "Игра_В", Г: "Игра_Г",
    ГI: "Игра_ГI", Д: "Игра Д", Ж: "Игра_Ж", З: "Игра_З", И: "Игра_И",
    Й: "Игра_Й", К: "Игра_К", Къ: "Игра_Къ", КI: "Игра_КI", Л: "Игра_Л",
    М: "Игра_М", Н: "Игра_Н", О: "Игра_О", Оь: "Игра_Оь", П: "Игра_П",
    Р: "Игра_Р", С: "Игра_С", Т: "Игра_Т", У: "Игра_У", Уь: "Игра_Уь",
    Ф: "Игра_Ф", Х: "Игра_Х", ХI: "Игра_ХI", Ц: "Игра_Ц", ЦI: "Игра_Ц1",
    Э: "Игра_Э"
  };
  for (const [index, letter] of letters.entries()) {
    await click(page, 288 + 160 * (index % 10), 160 + 192 * Math.floor(index / 10), letter, true);
    if (games[letter]) {
      await click(page, 1810, 115, games[letter]);
      await click(page, 100, 90, letter);
    }
    const back = await page.evaluate(() => {
      const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
      const button = objects.КнопкаНазадВМеню.getFirstInstance();
      return [button.x, button.y];
    });
    await click(page, ...back, alphabet);
  }
  await click(page, 78, 93, home);
  expect(errors).toEqual([]);
});

test("navigate both reading menus, numbers, calendar, help, credits and school", async ({ page }) => {
  test.setTimeout(240_000);
  const errors = await open(page);
  const clickTo = (x, y, name) => click(page, x, y, name);
  const reading = [
    [992, 192, "Вайн Турпалхойн"], [384, 544, "Вайн Йаздархой"],
    [800, 544, "Баркаллин дешнаш"], [1216, 544, "Байташ"],
    [1632, 544, "Динах Лаьцна"], [384, 896, "Дийцарш"],
    [800, 896, "Даймохк"], [1216, 896, "Беркат"], [1632, 896, "Карладаккхар"]
  ];
  await clickTo(896, 320, "Т1еч1аг1дар");
  for (const topic of reading) {
    await clickTo(...topic);
    await clickTo(78, 93, "Т1еч1аг1дар");
  }
  await clickTo(78, 93, home);

  const topics = [
    "Акха дийнаташ", "Стоьмаш", "Хасстоьмаш", "Вкладка Новкъахь", "Акха Стоьмаш",
    "Ахархойн Г1ирсаш", "1алам", "ЦIера Дийнаташ", "Вкладка Школехь", "Дийнан Раж",
    "Сагалматаш", "Сурсаташ", "З1акардаьхни", "Вайн Махкара Олхазарш", "Йалташ"
  ];
  await clickTo(1408, 320, "Къамел кхиор");
  for (const [index, topic] of topics.entries()) {
    await clickTo(285 + 352 * (index % 5), 186 + 352 * Math.floor(index / 5), topic);
    await clickTo(78, 93, "Къамел кхиор");
  }
  await clickTo(78, 93, home);

  await clickTo(384, 800, "ЧислаМеню");
  await clickTo(585, 546, "ЧислаПорядковые");
  await clickTo(108, 86, "ЧислаМеню");
  await clickTo(1397, 548, "Числа100");
  await clickTo(117, 274, "Числа20");
  await clickTo(110, 89, "Числа100");
  await clickTo(119, 96, "ЧислаМеню");
  await clickTo(128, 96, home);

  await clickTo(896, 800, "Времена");
  await clickTo(352, 527, "Времена года");
  await clickTo(128, 128, "Времена");
  await clickTo(960, 512, "месяца");
  await clickTo(110, 101, "Времена");
  await clickTo(1568, 512, "Неделя");
  await clickTo(96, 96, "Времена");
  await clickTo(96, 96, home);

  await clickTo(112, 976, "Макет 1");
  await clickTo(128, 96, home);
  await clickTo(1792, 992, "Разработчики");
  await clickTo(78, 93, home);
  await clickTo(1408, 800, "ПазлСтраница");
  await clickTo(672, 160, "Школа");
  await clickTo(103, 92, home);
  expect(errors).toEqual([]);
});

test("decode every shipped image and audio clip in the browser", async ({ page }) => {
  const files = dir => fs.readdirSync(path.join(__dirname, "../../abat-web", dir))
    .map(name => `/${dir}/${encodeURIComponent(name)}`);
  const images = ["images", "icons", "assets"].flatMap(files);
  const audio = files("media");
  expect(images).toHaveLength(212);
  expect(audio).toHaveLength(57);
  // Give the decoder an HTTP origin without loading the Construct app twice.
  await page.goto("/style.css");
  await page.evaluate(async ({ images, audio }) => {
    // Limit memory usage on software-rendered CI runners.
    for (const url of images) {
      const image = new Image();
      image.src = url;
      await image.decode().catch(() => { throw new Error(`Invalid image ${url}`); });
      if (!image.naturalWidth || !image.naturalHeight) throw new Error(`Empty image ${url}`);
    }
    const decoder = new OfflineAudioContext(1, 1, 44100);
    for (const url of audio) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Missing audio ${url}`);
      const bytes = await response.arrayBuffer();
      const clip = await decoder.decodeAudioData(bytes).catch(() => {
        throw new Error(`Invalid audio ${url}`);
      });
      if (!clip.getChannelData(0).some(sample => Math.abs(sample) > 0.001)) {
        throw new Error(`Silent audio ${url}`);
      }
    }
  }, { images, audio });
});

test("play a menu click and a letter pronunciation at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  // Observe actual Web Audio completion without replacing playback or triggering it from JS.
  await page.addInitScript(() => {
    window.completedClips = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const { context, buffer } = this;
      const started = context.currentTime;
      this.addEventListener("ended", () => {
        if (context.state === "running" && context.currentTime - started >= buffer.duration - 0.05) {
          window.completedClips.push(buffer.duration);
        }
      }, { once: true });
      return start.apply(this, args);
    };
  });
  const errors = await open(page);
  await expect(page.locator("canvas")).toHaveCSS("width", "1920px");
  await click(page, 384, 320, alphabet);
  await expect.poll(() => page.evaluate(() => window.completedClips.some(d => d > 0 && d < 0.5))).toBe(true);
  await page.mouse.move(...await point(page, 288, 160));
  await page.mouse.down();
  try {
    await expect.poll(() => page.evaluate(() => window.completedClips.some(d => d > 1))).toBe(true);
  } finally {
    await page.mouse.up();
  }
  await layout(page, alphabet);
  expect(errors).toEqual([]);
});

test.describe("touchscreen book at 2× pixel density", () => {
  test.use({ hasTouch: true, deviceScaleFactor: 2, viewport: { width: 360, height: 800 } });

  test("keep targets usable through phone and tablet rotation", async ({ page }) => {
    const errors = await open(page);
    const canvas = page.locator("canvas");
    async function fit(width, height) {
      await page.setViewportSize({ width, height });
      const scale = Math.min(width / 1920, height / 1080);
      await expect.poll(async () => {
        const box = await canvas.boundingBox();
        return Math.max(Math.abs(box.width - 1920 * scale), Math.abs(box.height - 1080 * scale));
      }).toBeLessThanOrEqual(1);
      await expect(canvas).toBeInViewport({ ratio: 0.99999 });
    }
    for (const [width, height] of [[360, 800], [390, 844], [768, 1024]]) {
      await test.step(`${width} × ${height} and rotated`, async () => {
        await fit(width, height);
        await page.touchscreen.tap(...await point(page, 384, 320));
        await layout(page, alphabet);
        await fit(height, width);
        await layout(page, alphabet);
        await page.touchscreen.tap(...await point(page, 78, 93));
        await layout(page, home);
      });
    }
    expect(errors).toEqual([]);
  });
});
