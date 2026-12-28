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
    let tasksAvailable = !upload;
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
        if (!tasksAvailable)
          return route.fulfill({ status: 400, json: { code: "42703" } });
        if (req.method() === "POST") {
          assert.equal(u.searchParams.get("on_conflict"), "user_id,task_id");
          const batch = req.postDataJSON();
          if (Array.isArray(batch)) assert.equal(batch.length, 1);
          task = Array.isArray(batch) ? batch[0] : batch;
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
      await page.getByText("Task progress is saved only on this device.").waitFor();
      await click("Mark as completed");
      await page.getByText("Mark as incomplete").first().waitFor();
      const key = "finguide_completedTasks:" + id;
      assert.ok(await page.evaluate(k => localStorage.getItem(k), key));
      tasksAvailable = true;
      await page.reload();
      await page.getByText("Mark as incomplete").first().waitFor();
      assert.equal(await page.evaluate(k => localStorage.getItem(k), key), null);
      await click("Mark as incomplete");
      await page.getByText("Mark as incomplete").first().waitFor({ state: "hidden" });
      assert.equal(task.status, "pending");
      await click("Mark as completed");
      await page.getByText("Mark as incomplete").first().waitFor();
      await rent.fill("830");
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

      const reviewer = { ...session.user, app_metadata: { finguide_role: "reviewer" } };
      await page.route(origin.origin + "/auth/v1/user", route =>
        route.fulfill({ json: reviewer }),
      );
      const reports = Array.from({ length: 20 }, (_, i) => ({
        id: String(i), topic: "Services", message: "Report " + i,
        created_at: "2026-01-01T00:00:00Z", resolved: false,
      }));
      let retry = false;
      await page.route(origin.origin + "/rest/v1/feedback**", route => {
        if (route.request().method() === "GET")
          return route.fulfill({ json: reports });
        assert.equal(route.request().method(), "PATCH");
        assert.deepEqual(route.request().postDataJSON(), { resolved: true });
        return retry
          ? route.fulfill({ json: { resolved: true } })
          : route.fulfill({ status: 403, json: { code: "42501" } });
      });
      await page.goto(site + "/admin");
      await page.getByText("Report 19").waitFor();
      assert.ok(await page.getByRole("button", { name: "Next", exact: true }).isDisabled());
      await click("Resolve");
      await page.getByText("Could not save.").waitFor();
      retry = true;
      await click("Resolve");
      await page.getByRole("button", { name: "Reopen" }).waitFor();
      assert.equal(await page.getByText("Could not save.").count(), 0);
    }
    if (!upload) {
      await page.route(origin.origin + "/auth/v1/user", route =>
        route.fulfill({ json: session.user }),
      );
      await page.goto(site + "/admin");
      await page.waitForURL(site + "/");
    }
    await page.context().close();
  }
  console.log("Simulated planner, task recovery, feedback retry and reviewer checks passed");
} finally {
  await browser.close();
}
