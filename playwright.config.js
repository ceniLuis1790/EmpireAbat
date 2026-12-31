const { defineConfig } = require("@playwright/test");

const host = "127.0.0.1";
const port = process.env.ABAT_TEST_PORT || "4460";
const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const baseURL = `http://${host}:${port}`;

module.exports = defineConfig({
  testDir: "./tests/web",
  forbidOnly: !!process.env.CI,
  reporter: process.env.GITHUB_ACTIONS ? [["list"], ["github"]] : "list",
  // Both entry points load the full Construct export, including on software WebGL.
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    browserName,
    actionTimeout: 15_000,
    viewport: { width: 960, height: 540 },
    launchOptions: {
      executablePath: browserName === "chromium" ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH : undefined
    }
  },
  webServer: {
    command: "node abat-web/server.js",
    env: { HOST: host, PORT: port },
    url: baseURL,
    reuseExistingServer: false
  }
});
