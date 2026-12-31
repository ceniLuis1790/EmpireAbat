const { test, expect } = require("@playwright/test");

const pieces = [
  ["аж", "роз"], ["кемс", "голуб"], ["ког", "фиол"], ["шаптал2", "черн"],
  ["к1орни3", "зел4"], ["туьрка2", "жел"], ["етта3", "син"], ["Хьамц2", "кра"]
];

async function openBook(page, path, dataFile) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  page.on("requestfailed", request => {
    errors.push(`${request.failure().errorText} ${request.url()}`);
  });
  const data = page.waitForResponse(`**/${dataFile}`);
  const document = await page.goto(path);
  expect(document.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", path === "/" ? "ce" : "ru");
  await expect(page.locator('meta[name="viewport"]')).not.toHaveAttribute("content", /maximum-scale|user-scalable=no/);
  expect((await data).status()).toBe(200);
  await expect(page.locator("canvas")).toBeVisible();
  return errors;
}

// Read the same layout interface as route.html. Construct temporarily throws
// between layouts, so wait for the requested scene and an active game loop.
async function expectLayout(page, name) {
  await page.waitForFunction(expected => {
    try {
      const runtime = window.c3_runtimeInterface?._GetLocalRuntime()?.GetIRuntime();
      return runtime?.layout.name === expected && runtime.tickCount > 2;
    } catch {
      return false;
    }
  }, name, { timeout: 90_000 });
}

test("open the alphabet from the main menu and return home", async ({ page }) => {
  const errors = await openBook(page, "/", "data.json");
  await expectLayout(page, "Главное меню");
  // Construct handles pointer events above the rendering canvas.
  await page.mouse.click(192, 160);
  await expectLayout(page, "Элпаш");
  await page.mouse.click(40, 48);
  await expectLayout(page, "Главное меню");
  expect(errors).toEqual([]);
});

test("solve the first word puzzle and navigate the route", async ({ page }) => {
  const errors = await openBook(page, "/route.html", "data-route.json");
  await expectLayout(page, "ПазлСтраница");
  const next = page.getByRole("button", { name: "Следующее задание" });
  const back = page.getByRole("button", { name: "Предыдущее задание" });
  await expect(back).toHaveCSS("pointer-events", "none");
  await next.click();
  await expectLayout(page, "ПазлСтр2");

  // Three arbitrary drags used to trigger a victory without matching a piece.
  for (let i = 0; i < 3; i++) {
    await page.mouse.move(400, 270);
    await page.mouse.down();
    await page.mouse.move(460, 270, { steps: 4 });
    await page.mouse.up();
  }

  // Only a solved puzzle should show both the runtime sprite and arrow pulse.
  for (const [piece, target] of pieces) {
    await expect(next).not.toHaveClass(/route-ready-next/);
    await test.step(`place ${piece}`, async () => {
      const [from, to] = await page.evaluate(keys => {
        const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
        return keys.map(key => {
          const object = objects[key].getFirstInstance();
          // 1920 × 1080 layout at half scale in this viewport.
          return { x: object.x / 2, y: object.y / 2 };
        });
      }, [piece, target]);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(to.x, to.y, { steps: 4 });
      await page.mouse.up();
      await expect.poll(() => page.evaluate(key => {
        const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
        return objects[key].getAllInstances().length;
      }, piece)).toBe(0);
    });
  }
  await expect.poll(() => page.evaluate(() => {
    const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
    const sprite = objects.Отлично14.getFirstInstance();
    return sprite.isVisible && sprite.y > 0 && sprite.y < 1080;
  })).toBe(true);
  await expect(next).toHaveClass(/route-ready-next/);
  await next.click();
  await expectLayout(page, "ПазлСтр3");
  await back.click();
  await expectLayout(page, "ПазлСтр2");
  await back.click();
  await expectLayout(page, "ПазлСтраница");
  await expect(back).toHaveCSS("pointer-events", "none");
  expect(errors).toEqual([]);
});

test.describe("touch navigation", () => {
  const portrait = { width: 390, height: 844 };
  const landscape = { width: 844, height: 390 };
  // Chromium can report 0.9999997 for a fully visible element after rotation.
  const inView = { ratio: 0.99999 };
  test.use({ isMobile: true, hasTouch: true, viewport: portrait });

  test("keep the canvas and route buttons in view after rotation", async ({ page }) => {
    const errors = await openBook(page, "/route.html", "data-route.json");
    await expectLayout(page, "ПазлСтраница");
    const canvas = page.locator("canvas");
    const next = page.getByRole("button", { name: "Следующее задание" });
    const back = page.getByRole("button", { name: "Предыдущее задание" });
    await expect(canvas).toBeInViewport(inView);
    await expect.poll(async () => (await canvas.boundingBox()).width).toBe(portrait.width);
    await expect(next).toBeInViewport(inView);
    await next.tap();
    await expectLayout(page, "ПазлСтр2");
    await page.setViewportSize(landscape);
    await expect.poll(async () => (await canvas.boundingBox()).height).toBe(landscape.height);
    await expect(canvas).toBeInViewport(inView);
    await expect(next).toBeInViewport(inView);
    await expect(back).toBeInViewport(inView);
    // Playwright's touchscreen.tap cannot drag. Feed a single touch through
    // Chromium's input API, using the canvas position after rotation.
    const input = await page.context().newCDPSession(page);
    const box = await canvas.boundingBox();
    for (const [piece, target] of pieces) {
      await test.step(`drag ${piece} with one finger`, async () => {
        const [from, to] = await page.evaluate(({ keys, box }) => {
          const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
          return keys.map(key => {
            const o = objects[key].getFirstInstance();
            return { x: box.x + o.x * box.width / 1920, y: box.y + o.y * box.height / 1080 };
          });
        }, { keys: [piece, target], box });
        await expect(next).not.toHaveClass(/route-ready-next/);
        await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
        for (const t of [0.25, 0.5, 0.75, 1]) {
          const x = from.x + t * (to.x - from.x);
          const y = from.y + t * (to.y - from.y);
          await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
        }
        await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await expect.poll(() => page.evaluate(key => {
          const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
          return objects[key].getAllInstances().length;
        }, piece)).toBe(0);
      });
    }
    await input.detach();
    await expect(next).toHaveClass(/route-ready-next/);
    await back.tap();
    await expectLayout(page, "ПазлСтраница");
    expect(errors).toEqual([]);
  });
});

test.describe("touch navigation without a physical keyboard", () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  test("solve layout 13 with the on-screen keys and verify accessible controls", async ({ page }) => {
    const errors = await openBook(page, "/route.html", "data-route.json");
    await expectLayout(page, "ПазлСтраница");
    const back = page.getByRole("button", { name: "Предыдущее задание" });
    const next = page.getByRole("button", { name: "Следующее задание" });
    const keyboard = page.getByRole("group", { name: "Экранная клавиатура" });
    const toggle = page.getByRole("button", { name: "Клавиатура", exact: true });
    await expect(back).toBeDisabled();
    await expect(toggle).not.toBeVisible();
    for (let n = 2; n <= 13; n++) {
      await next.tap();
      await expectLayout(page, "ПазлСтр" + n);
    }
    await expect(keyboard).toBeVisible();
    await expect(keyboard.getByRole("button")).toHaveCount(33);
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(keyboard).not.toBeVisible();
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    for (const [width, height] of [[360, 800], [768, 1024], [844, 390], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await expect(keyboard).toBeInViewport({ ratio: 0.999 });
      const usable = await keyboard.locator("button").evaluateAll(buttons => buttons.every(button => {
        const r = button.getBoundingClientRect();
        return r.width >= 24 && r.height >= 24 &&
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === button;
      }));
      expect(usable).toBe(true);
    }
    for (const key of ["Я", "Г", "О", "В", "Р"]) {
      await expect(next).not.toHaveClass(/route-ready-next/);
      await keyboard.getByRole("button", { name: key, exact: true }).tap();
    }
    await expect(page.getByRole("status")).toHaveText("Задание выполнено");
    await expect(next).toHaveClass(/route-ready-next/);
    await expect(next).toHaveCSS("animation-name", "none");
    await expect(keyboard).not.toBeVisible();
    await next.tap();
    await expectLayout(page, "ПазлСтр14");
    await expect(page.getByRole("status")).toHaveText("");
    await back.tap();
    await expectLayout(page, "ПазлСтр13");
    await expect(keyboard).toBeVisible();
    await expect(next).not.toHaveClass(/route-ready-next/);
    expect(errors).toEqual([]);
  });
});

test.describe("touch navigation in the school lesson", () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 844, height: 390 } });
  test("solve the separate school activity without a hardware keyboard", async ({ page }) => {
    const errors = await openBook(page, "/route.html", "data-route.json");
    await expectLayout(page, "ПазлСтраница");
    async function tap(x, y) {
      const box = await page.locator("canvas").boundingBox();
      await page.touchscreen.tap(box.x + x * box.width / 1920, box.y + y * box.height / 1080);
    }
    await tap(672, 160);
    await expectLayout(page, "Школа");
    const toggle = page.getByRole("button", { name: "Клавиатура", exact: true });
    await expect(toggle).toBeVisible();
    const letters = ["с7", "у8", "р7", "т7", "э5", "л9", "п6", "а20", "ш7"];
    const board = () => page.evaluate(names => {
      const { objects } = window.c3_runtimeInterface._GetLocalRuntime().GetIRuntime();
      const onScreen = name => {
        const o = objects[name].getFirstInstance();
        return !!o && o.isVisible && o.x > 0 && o.y > 0 && o.x < 1920 && o.y < 1080;
      };
      return { start: onScreen("кнопка"), placed: names.filter(onScreen), won: onScreen("ПЗДР") };
    }, letters);
    await expect.poll(board).toEqual({ start: true, placed: [], won: false });
    await tap(968, 382);
    await expect.poll(board).toEqual({ start: false, placed: [], won: false });
    const keyboard = page.getByRole("group", { name: "Экранная клавиатура" });
    await toggle.tap();
    // At this viewport Ш overlaps the canvas restart control. Each tap must
    // keep the previous letters on the board, including the final key.
    for (const [i, key] of ["С", "У", "Р", "Т", "Э", "Л", "П", "А", "Ш"].entries()) {
      await expect(page.getByRole("status")).toHaveText("");
      await keyboard.getByRole("button", { name: key, exact: true }).tap();
      await expect.poll(board, { message: `Place ${key} without restarting the lesson` }).toEqual({
        start: false, placed: letters.slice(0, i + 1), won: i + 1 === letters.length
      });
    }
    await expect(page.getByRole("status")).toHaveText("Задание выполнено");
    await expect(keyboard).toBeHidden();
    await page.getByRole("button", { name: "Меню заданий" }).tap();
    await page.getByRole("button", { name: "К списку заданий" }).tap();
    await expectLayout(page, "ПазлСтраница");
    expect(errors).toEqual([]);
  });
});
