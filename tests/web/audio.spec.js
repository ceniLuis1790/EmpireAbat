const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

// Expected clip IDs in visual order on the alphabet and animal grids.
const letters = [
  "а", "аь", "б", "в", "г", "г1", "д", "е", "ё", "ж",
  "з", "и", "й", "к", "кх", "къ", "к1", "л", "м", "н",
  "о", "оь", "п", "п1", "р", "с", "т", "т1", "у", "уь",
  "ф", "х", "хь", "х1", "ц", "ц1", "ч", "ч1", "ш", "щ",
  "ъ", "ы", "ь", "э", "ю", "юь", "я", "яь", "1"
];
const animals = ["кошка", "собака", "волк", "лошадь"];
const expectedClips = [...letters, ...animals, "щелчок", "победа"].sort();

function playbackReferences(project) {
  const audio = project[3].findIndex(object => object[0] === "Аудио");
  const references = [];
  function visit(events) {
    for (const event of events) {
      if (event[0] === 0) {
        for (const action of event[7]) {
          if (action[0] !== audio) continue;
          expect(action[1]).toBe(24); // Audio.Acts.Play in scripts/objRefTable.js
          references.push([action[3], action[6][0][1][0]]);
        }
      }
      if (Array.isArray(event[8])) visit(event[8]);
    }
  }
  for (const [, events] of project[6]) visit(events);
  return references;
}

test("match every adapted audio action and bank entry to the desktop export", async ({ page }) => {
  const root = path.join(__dirname, "../../abat-web");
  const desktop = JSON.parse(fs.readFileSync(path.join(root, "../abat-nw-extracted/data.json"))).project;
  const expected = playbackReferences(desktop);
  expect(expected).toHaveLength(443);
  const files = fs.readdirSync(path.join(root, "media")).map(file => path.basename(file, ".webm"));
  expect(files.sort()).toEqual([...expectedClips, "звук выигрыша", "проигрыш"].sort());
  expect(expected.filter(([, name]) => name === "звук выигрыша")).toHaveLength(33);
  expect(expected.filter(([, name]) => name === "победа")).toHaveLength(20);
  expect([...new Set(expected.map(([, id]) => id))].sort()).toEqual([...expectedClips, "звук выигрыша"].sort());

  await page.goto("/");
  await layout(page, "Главное меню");
  for (const filename of ["data.json", "data-route.json"]) {
    const { project } = JSON.parse(fs.readFileSync(path.join(root, filename)));
    const raw = playbackReferences(project);
    expect(raw.filter(([, id]) => id === "победа")).toHaveLength(53);
    // Direct requests after startup must still see the unmodified exports.
    const result = await page.evaluate(async file => {
      const { restoreGameAudio } = await import("/scripts/project-data.js");
      const { project } = await (await fetch(file)).json();
      const changed = restoreGameAudio(project);
      const repeated = restoreGameAudio(project);
      return { changed, repeated, sheets: project[6], bank: project[7] };
    }, filename);
    expect(result.changed).toBe(true);
    expect(result.repeated).toBe(false);
    expect(result.bank).toEqual(desktop[7]);
    project[6] = result.sheets;
    expect(playbackReferences(project)).toEqual(expected);
  }
});

async function layout(page, name) {
  await page.waitForFunction(expected => {
    try {
      const runtime = window.c3_runtimeInterface?._GetLocalRuntime()?.GetIRuntime();
      return runtime?.layout.name === expected && runtime.tickCount > 2;
    } catch {
      return false;
    }
  }, name, { timeout: 90_000 });
}

// Compare the completed source to a separate decode at the same sample rate.
// Only the result leaves the page. A different recording of equal length fails.
async function expectPlayback(page, name) {
  await page.waitForFunction(() => window.audioCompletions.length > 0, null, { timeout: 15_000 });
  const result = await page.evaluate(async clip => {
    const { buffer, elapsed, running } = window.audioCompletions.shift();
    if (!running || elapsed < buffer.duration - 0.05) return "interrupted";
    const response = await fetch("/media/" + encodeURIComponent(clip) + ".webm");
    if (!response.ok) return "unavailable";
    const decoder = new OfflineAudioContext(1, 1, buffer.sampleRate);
    const reference = await decoder.decodeAudioData(await response.arrayBuffer());
    if (buffer.length !== reference.length || buffer.numberOfChannels !== reference.numberOfChannels) {
      return "different duration or channel count";
    }
    for (let channel = 0; channel < reference.numberOfChannels; channel++) {
      const samples = reference.getChannelData(channel);
      const played = buffer.getChannelData(channel);
      if (!samples.every((sample, i) => Math.abs(sample - played[i]) < 0.0001)) return "different samples";
    }
    return "matched";
  }, name);
  expect(result, name).toBe("matched");
}

test.use({ viewport: { width: 640, height: 360 }, hasTouch: true });

test("play all 49 letters, four animal sounds, a menu click and a game victory", async ({ page }) => {
  test.setTimeout(360_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("requestfailed", request => errors.push(request.url()));
  page.on("response", response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.addInitScript(() => {
    window.audioCompletions = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const { context, buffer } = this;
      const started = context.currentTime;
      this.addEventListener("ended", () => {
        window.audioCompletions.push({
          buffer, elapsed: context.currentTime - started, running: context.state === "running"
        });
      }, { once: true });
      return start.apply(this, args);
    };
  });

  expect((await page.goto("/")).status()).toBe(200);
  await layout(page, "Главное меню");
  // Convert the stable 1920 × 1080 layout to the 640 × 360 test viewport.
  const point = (x, y) => [x / 3, y / 3];
  async function navigate(x, y, scene) {
    await page.mouse.click(...point(x, y));
    await layout(page, scene);
    await expectPlayback(page, "щелчок");
  }
  await navigate(384, 320, "Элпаш");
  await page.mouse.dblclick(...point(1088, 736));
  await layout(page, "ЦI");
  await navigate(1796, 122, "Игра_Ц1");

  for (const [index, name] of animals.entries()) {
    await test.step(`tap animal sound ${index + 1}`, async () => {
      await page.touchscreen.tap(...point(576 + 256 * index, 448));
      await expectPlayback(page, name);
    });
  }
  // Match each animal to the sound button above it to earn the victory.
  for (const [column, sourceX] of [832, 1088, 1344, 576].entries()) {
    await page.mouse.move(...point(sourceX, 864));
    await page.mouse.down();
    await page.mouse.move(...point(576 + 256 * column, 448), { steps: 4 });
    await page.mouse.up();
  }
  await expectPlayback(page, "звук выигрыша");
  await navigate(115, 83, "ЦI");
  await navigate(120, 498, "Элпаш");

  for (const [index, name] of letters.entries()) {
    await test.step(`hold alphabet cell ${index + 1}`, async () => {
      await page.mouse.move(...point(288 + 160 * (index % 10), 160 + 192 * Math.floor(index / 10)));
      await page.mouse.down();
      try {
        await expectPlayback(page, name);
      } finally {
        await page.mouse.up();
      }
    });
  }
  await layout(page, "Элпаш");
  expect(errors).toEqual([]);
});
