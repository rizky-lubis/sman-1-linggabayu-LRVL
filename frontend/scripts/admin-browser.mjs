import assert from "node:assert/strict";
import { createRequire } from "node:module";
import sharp from "sharp";

export default async function runBrowser({ base, key }) {
  const { chromium } = createRequire(import.meta.url)(process.env.PW);
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        isMobile: width === 390,
        hasTouch: width === 390,
      });
      const errors = [];
      p.setDefaultTimeout(30000);
      p.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
      await p.route("**/kunjungan", (r) => r.fulfill({ status: 204 }));
      const go = async (path) => {
        await p.goto(base + path);
        await p.waitForTimeout(350);
      };
      const send = async (button, status) => {
        await button.click();
        await p.waitForURL((u) => u.searchParams.get("status") === status);
        await p.waitForTimeout(200);
      };
      await go("/admin");
      await p.fill("#loginKey", key);
      await send(p.locator("form:has(#loginKey) button[type=submit]"), "masuk");
      await p.locator(".dashboard").waitFor();
      console.log("Browser login", width);
      await go("/admin/fasilitas");
      const form = p.locator("form:has([name=description])");
      await form.locator("[name=name]").fill("FasilitasTes" + width);
      await form.locator("[name=description]").fill("Deskripsi pengujian");
      const type = width === 390 ? "png" : "jpeg";
      const buffer = await sharp({
        create: { width: 520, height: 320, channels: 4, background: "#1479be" },
      })
        .toFormat(type)
        .toBuffer();
      const picker = form.locator("[type=file]");
      await picker.setInputFiles({
        name: "uji." + type,
        mimeType: "image/" + type,
        buffer,
      });
      await form.locator('img[alt="Pratinjau pilihan"]').waitFor();
      await send(form.locator("button").last(), "added");
      const row = p
        .locator(".facilityEntry")
        .filter({ hasText: "FasilitasTes" + width });
      await row.locator("img").waitFor();
      await row.locator("img").evaluate((im) => im.decode());
      await row.locator("a").click();
      await p.waitForURL(/edit=/);
      await form.locator("textarea").fill("Perubahan deskripsi");
      await send(form.locator("button").last(), "edited");
      await row.getByText("Perubahan deskripsi").waitFor();
      await row.locator("summary").click();
      await row.locator("input[name=confirm]").check();
      await send(row.locator("details button"), "deleted");
      await row.waitFor({ state: "detached" });
      console.log("Browser upload, preview, edit and delete", width, type);
      await go("/admin");
      const news = p.locator("form:has([name=body])");
      await news.locator("[name=title]").fill("BeritaTes" + width);
      await news.locator("[name=body]").fill("Contoh tulisan untuk pengujian");
      await send(news.locator("button[value=publish]"), "terbit");
      await p
        .getByText("BeritaTes" + width, { exact: true })
        .first()
        .click();
      await p.waitForURL(/edit=/);
      const remove = p.locator("details:has(input[value=delete])");
      await remove.locator("summary").click();
      await remove.locator("[name=confirm]").check();
      await send(remove.locator("button"), "deleted");
      assert.equal(
        await p.getByText("BeritaTes" + width, { exact: true }).count(),
        0,
      );
      const old = (await p.context().cookies(base + "/admin")).find(
        (c) => c.name === "linggabayu_api_session",
      );
      assert.ok(old?.httpOnly);
      await p.locator(".adminTop button").click();
      await p.locator("#loginKey").waitFor();
      const response = await fetch(base + "/admin", {
        headers: { cookie: old.name + "=" + old.value },
      });
      assert.ok((await response.text()).includes('id="loginKey"'));
      assert.deepEqual(errors, []);
      console.log(
        "Browser publish, delete, logout and session revocation",
        width,
      );
      await p.context().close();
    }
  } finally {
    await browser.close();
  }
}
