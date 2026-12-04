import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL || 'http://127.0.0.1:4442';
const output = path.resolve(process.env.SCREENSHOT_DIRECTORY || '.verification/portfolio-dec/after');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const findings = [];
try {
  for (const mobile of [false, true]) {
    const lang = mobile ? 'zh' : 'en';
    const label = mobile ? 'mobile-zh' : 'desktop-en';
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
    const context = await browser.newContext({
      viewport, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1,
      reducedMotion: 'no-preference', colorScheme: mobile ? 'dark' : 'light',
      recordVideo: { dir: output, size: viewport },
    });
    try {
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      const home = await page.goto(`${base}/${lang}/`);
      assert.equal(home.status(), 200);
      const avatar = page.locator('.avatar-exhibit');
      await page.locator('.avatar-exhibit[data-action-ready="true"][data-rig="ready"][data-scene-settled="true"]').waitFor();
      await page.locator('.gradient-waves-container[data-state="ready"]').waitFor();
      await page.screenshot({ path: path.join(output, label + '-home.jpg'), quality: 86 });
      assert.equal(await avatar.getAttribute('data-greeting-count'), '0');
      const person = page.locator('.person-button');
      const input = mobile ? () => person.tap() : () => person.click();
      await input();
      await page.locator('.avatar-exhibit[data-state="waving"]').waitFor();
      await page.screenshot({ path: path.join(output, label + '-wave.jpg'), quality: 86 });
      await page.locator('.avatar-exhibit[data-state="idle"]').waitFor();
      assert.equal(await avatar.getAttribute('data-greeting-count'), '1');
      const pose = await avatar.locator('[data-joint]').evaluateAll(nodes =>
        Object.fromEntries(nodes.map(n => [n.dataset.joint, getComputedStyle(n).transform])));
      assert(Object.values(pose).every(value => value === 'none' || value === 'matrix(1, 0, 0, 1, 0, 0)'));
      const workStart = await page.locator('.selected-grid').evaluate(el => el.offsetTop);
      if (mobile) {
        const cdp = await context.newCDPSession(page);
        try {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{x: 170, y: 740}] });
          for (let y = 700; y >= 260; y -= 40) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{x: 170, y}] });
            await page.waitForTimeout(22);
          }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } finally { await cdp.detach(); }
      } else {
        await page.mouse.wheel(0, workStart - 100);
      }
      await page.waitForFunction(() => scrollY > 250);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(output, label + '-selected.jpg'), quality: 86 });
      findings.push({ label, viewport, workStart, pose });
      const video = page.video();
      await page.close();
      await video.saveAs(path.join(output, label + '-greeting.webm'));
      await video.delete();
    } finally {
      await context.close();
    }
  }
  // Record the case separately so the greeting clips stay short.
  const page = await browser.newPage({ viewport: {width:1280,height:900}, reducedMotion:'reduce' });
  await page.goto(base + '/en/work/overcooked-ai/');
  await page.locator('table').scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(output,'overcooked-evidence.jpg'),quality:86});
  await page.close();
  assert.deepEqual(errors, []);
  await writeFile(path.join(output,'capture.json'), JSON.stringify({base,browser:browser.version(),findings,errors},null,2));
} finally { await browser.close(); }
