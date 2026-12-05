import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

// Use the same wall-clock cue sheet for both production previews. The page
// clock, animations, background and device pixel ratio stay at their real rate.
const [origin, directory, ...requested] = process.argv.slice(2);
if (!origin || !directory) throw new Error('Usage: node scripts/capture-avatar-polish.mjs <origin> <directory> [desktop-light mobile-dark desktop-dark mobile-light]');
const profiles = requested.length ? requested : ['desktop-light', 'mobile-dark', 'desktop-dark', 'mobile-light'];
const output = path.resolve(directory);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const profile of profiles) {
    assert.match(profile, /^(desktop|mobile)-(light|dark)$/);
    const [device, theme] = profile.split('-');
    const mobile = device === 'mobile';
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
    const context = await browser.newContext({
      viewport, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1,
      colorScheme: theme, reducedMotion: 'no-preference',
    });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
      assert.equal((await page.goto(new URL(mobile ? '/zh/' : '/en/', origin).href)).status(), 200);
      const exhibit = page.locator('.avatar-exhibit');
      const person = page.locator('.person-button');
      await page.locator('.avatar-exhibit[data-action-ready=true][data-rig=ready][data-scene-settled=true]').waitFor();
      await page.locator('.gradient-waves-container[data-state=ready]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      assert.equal(await exhibit.getAttribute('data-greeting-count'), '0');
      const rect = await person.boundingBox();
      assert(rect && rect.y >= 0 && rect.y + rect.height <= viewport.height);
      const file = path.join(output, profile);
      await page.screenshot({ path: file + '.jpg', quality: 90 });
      const rig = await page.locator('.avatar-rig').boundingBox();
      await page.evaluate(() => {
        const character = document.querySelector('.person-button');
        const exhibit = character.closest('.avatar-exhibit');
        window.__captureCues = [];
        const log = (type, detail) => window.__captureCues.push({
          time: performance.now(), type, detail,
        });
        character.addEventListener('click', event => {
          log('input', event.isTrusted);
          const chest = character.querySelector('[data-breath="chest"]');
          const head = character.querySelector('[data-breath="head"]');
          if (chest && head) log('breath-at-input', {
            chest: getComputedStyle(chest).transform, head: getComputedStyle(head).transform,
            time: chest.getAnimations()[0]?.currentTime,
          });
        }, { capture: true });
        new MutationObserver(() => log('phase', exhibit.dataset.state)).observe(exhibit, {
          attributes: true, attributeFilter: ['data-state'],
        });
      });
      // Let the real breath clock reach a repeatable starting point without
      // pausing it or changing playbackRate. Where the baseline has no idle
      // animation the fixed camera still follows the very same input schedule.
      await page.evaluate(async () => {
        const breath = document.querySelector('[data-breath="chest"]')?.getAnimations()[0];
        const period = Number(breath?.effect?.getTiming().duration);
        if (!breath || !Number.isFinite(period)) return;
        const delay = (300 - Number(breath.currentTime) % period + period) % period;
        await new Promise(resolve => setTimeout(resolve, delay));
      });
      await page.screencast.start({ path: file + '.webm', size: viewport });
      const start = await page.evaluate(() => performance.now());
      const waitUntil = async ms => {
        const now = await page.evaluate(() => performance.now());
        await page.waitForTimeout(Math.max(0, start + ms - now));
      };
      for (const [index, target] of [12950, 20850].entries()) {
        await waitUntil(target);
        if (mobile) await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
        else if (index === 0 || theme === 'light') await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
        else { await person.focus(); await page.keyboard.press('Space'); }
        await page.waitForFunction(count => {
          const el = document.querySelector('.avatar-exhibit');
          return +el.dataset.greetingCount === count && el.dataset.state === 'idle';
        }, index + 1);
      }
      await waitUntil(25300);
      await page.screencast.stop();
      const cues = (await page.evaluate(() => window.__captureCues)).map(cue => ({
        ...cue, time: Math.round(cue.time - start),
      }));
      assert.deepEqual(cues.filter(cue => cue.type === 'input').map(cue => cue.detail), [true, true]);
      assert.deepEqual(errors, []);
      await writeFile(file + '.json', JSON.stringify({ origin, profile, viewport, rig, person: rect,
        browser: browser.version(), cues, errors }, null, 2) + '\n');
      console.log(profile, cues.filter(cue => cue.type === 'input').map(cue => cue.time));
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
