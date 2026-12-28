import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(10000);
  page.setDefaultNavigationTimeout(90000);
  await page.addInitScript(() => {
    localStorage.setItem(
      "finguide_guest",
      JSON.stringify({
        userType: "student",
        arrivalStatus: "not-arrived",
        registration: { personalId: "no", address: "no", bank: "no" },
        interests: ["housing"],
      }),
    );
    window.alerts = [];
    window.Notification = class {
      static async requestPermission() {
        return "granted";
      }
      constructor(title, options) {
        window.alerts.push(options.tag);
      }
    };
  });
  const label = (s) => page.getByLabel(s, { exact: true });
  const click = (s) => page.getByText(s, { exact: true }).first().click();
  const url = process.env.TEST_URL || "http://127.0.0.1:3000";
  await page.goto(url + "/personal-guide/dashboard");
  await label("Monthly income").fill("1200");
  await label("Rent").fill("750,50");
  await label("Passport").check();
  await label("Arrival date").fill("2030-01-01");
  await page
    .locator("input[type=datetime-local]")
    .first()
    .fill("2020-01-01T10:00");
  await page.reload();
  assert.equal(await label("Rent").inputValue(), "750.50");
  assert(await label("Passport").isChecked());
  assert.equal(await label("Arrival date").inputValue(), "2030-01-01");
  assert.match(await page.innerText("body"), /449.50/);
  await click("Enable browser alerts");
  await page.waitForFunction(() => window.alerts.length === 1);
  const reminder = page.locator("input[type=datetime-local]").first();
  await reminder.clear();
  await reminder.fill("2020-01-01T10:00");
  await page.waitForFunction(() => window.alerts.length === 2);
  await page.reload();
  await click("Enable browser alerts");
  await page.getByText("Disable alerts", { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.alerts.length), 0);
  await click("Calendar reminder");
  await page.locator("input[name=date]").first().fill("2030-01-01T10:00");
  const download = page.waitForEvent("download");
  await click("Download calendar event");
  assert.match(
    readFileSync(await (await download).path(), "utf8"),
    /BEGIN:VALARM/,
  );
  const links = page.locator('a[href^="#task-"]');
  const count = await links.count();
  await click("Mark as completed");
  await page.getByText("Mark as incomplete").first().waitFor();
  assert.equal(await links.count(), count - 1);
  await click("Mark as incomplete");
  await page.route("https://www.google.com/maps**", (route) =>
    route.fulfill({ body: "" }),
  );
  await click("Office map");
  await label("City").fill("Lahti");
  await click("Show map");
  assert.match(
    await page.locator("iframe").first().getAttribute("src"),
    /DVV.*Lahti/,
  );
  await click("Explain a document");
  const file = page.locator("[type=file]");
  await file.setInputFiles("docs/FinGuide.pdf");
  await page.waitForFunction(
    () =>
      document.querySelector('[aria-label="Document excerpt"]').value.length >
      1700,
  );
  assert(
    await page.getByRole("button", { name: "Review in chat" }).isDisabled(),
  );
  await file.setInputFiles({
    name: "sample.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Test document"),
  });
  await click("Review in chat");
  assert.match(
    await page.locator("textarea").last().inputValue(),
    /Explain this Finnish.*[^]*Test document/,
  );
  await page.reload();
  await click("Plan my next steps with AI");
  const draft = await page.locator("textarea").last().inputValue();
  assert.match(draft, /student.*Unfinished tasks/);
  assert(!draft.includes("750.50"));
  for (const language of ["en", "fi", "sv", "ne"]) {
    await page.evaluate(
      (lang) => localStorage.setItem("finguide-language", lang),
      language,
    );
    await page.reload();
    await page.locator("input[type=date]").first().waitFor();
    await page.waitForFunction(
      (lang) => document.documentElement.lang === lang,
      language,
    );
    assert.equal(
      await page.evaluate(() => document.body.scrollWidth),
      375,
      language,
    );
  }
  assert.deepEqual(errors, []);
  console.log("Dashboard smoke checks passed");
} finally {
  await browser.close();
}
