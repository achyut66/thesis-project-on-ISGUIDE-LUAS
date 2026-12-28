// Two isolated browser contexts sharing a simulated Supabase REST endpoint.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd());
const origin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
const site = process.env.TEST_URL || "http://127.0.0.1:3000";
const id = "00000000-0000-0000-0000-000000000001";
const profile = {
  id,
  user_type: "student",
  arrival_status: "not-arrived",
  personal_id_status: "no",
  address_status: "no",
  bank_status: "no",
  interests: ["housing"],
};
const session = {
  access_token: "fixture",
  refresh_token: "fixture",
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id, user_metadata: {}, app_metadata: {} },
};
let task;
const browser = await chromium.launch();
try {
  for (const upload of [true, false]) {
    const page = await browser.newPage();
    page.setDefaultTimeout(7000);
    await page.context().addCookies([
      {
        name: "sb-" + origin.hostname.split(".")[0] + "-auth-token",
        value:
          "base64-" +
          Buffer.from(JSON.stringify(session)).toString("base64url"),
        url: site,
      },
    ]);
    let feedbackAvailable = false;
    await page.route(origin.origin + "/**", async (route) => {
      const req = route.request(),
        u = new URL(req.url());
      if (u.pathname === "/rest/v1/feedback") {
        assert.equal(req.method(), "POST");
        assert.deepEqual(req.postDataJSON(), { topic: "Services", message: "Sample" });
        return feedbackAvailable
          ? route.fulfill({ status: 201, body: "" })
          : route.fulfill({ status: 404, json: { code: "PGRST205" } });
      }
      if (u.pathname === "/rest/v1/profiles") {
        if (req.method() === "PATCH")
          profile.planner = req.postDataJSON().planner;
        return route.fulfill({
          json: req.headers().accept?.includes("vnd.pgrst.object")
            ? profile
            : [profile],
        });
      }
      if (u.pathname === "/rest/v1/user_tasks") {
        if (req.method() === "POST") {
          assert.equal(u.searchParams.get("on_conflict"), "user_id,task_id");
          task = req.postDataJSON();
        }
        return route.fulfill({ json: task ? [task] : [] });
      }
      return route.fulfill({ status: 404, json: {} });
    });
    page.on("dialog", (dialog) => dialog.accept());
    await page.goto(site + "/personal-guide/dashboard");
    const rent = page.getByLabel("Rent", { exact: true });
    const click = (s) =>
      page.getByRole("button", { name: s, exact: true }).first().click();
    if (upload) {
      await rent.fill("830");
      await click("Mark as completed");
      await page.getByText("Mark as incomplete").first().waitFor();
      await click("Save planner to account");
    } else {
      assert.equal(await rent.inputValue(), "");
      await page.getByText("Mark as incomplete").first().waitFor();
      await click("Load account planner");
    }
    await page.getByText("Planner copied.").waitFor();
    assert.equal(await rent.inputValue(), "830");
    assert.equal(task.user_id, id);
    assert.equal(task.status, "completed");
    if (!upload) {
      profile.planner = ["invalid"];
      await click("Load account planner");
      await page.getByText("Account sync unavailable.", { exact: false }).waitFor();
      assert.equal(await rent.inputValue(), "830");
    }
    if (upload) {
      await page.goto(site + "/feedback");
      const message = page.getByLabel("Message", { exact: true });
      await page.getByRole("combobox", { name: "Topic" }).selectOption("Services");
      await message.fill("Sample");
      await click("Send feedback");
      await page.getByText("Feedback is unavailable.", { exact: false }).waitFor();
      assert.equal(await message.inputValue(), "Sample");
      feedbackAvailable = true;
      await click("Send feedback");
      await page.getByText("Thank you for your feedback.").waitFor();
      assert.equal(await message.inputValue(), "");
    }
    await page.context().close();
  }
  console.log("Simulated cross-device planner, task sync and feedback retry passed");
} finally {
  await browser.close();
}
