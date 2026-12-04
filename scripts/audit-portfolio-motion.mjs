import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

// Paired local-preview probe. Run without other browser tests. Run Lighthouse separately.
const [mode = 'paired', oldBase = 'http://127.0.0.1:4441', newBase = 'http://127.0.0.1:4442'] = process.argv.slice(2);
const directory = process.env.REPORT_DIRECTORY || '.verification/portfolio-dec/performance';
mkdirSync(directory, { recursive: true });
const results = [];
const launch = () => chromium.launch({ channel: process.env.PERF_CHANNEL || 'chrome', headless: true });
const inspection = await launch();
const browserCdp = await inspection.newBrowserCDPSession();
const hardware = await browserCdp.send('SystemInfo.getInfo');
const metadata = {
  browser: inspection.version(),
  gpu: hardware.gpu.auxAttributes.glRenderer,
  devices: hardware.gpu.devices.map(device => device.deviceString),
  viewport: { desktop: '1440x900', mobile: '390x844' },
  deviceScaleFactor: 1,
  throttling: 'none; local loopback',
  mode,
};
await inspection.close();

async function measure(base, version, profile, round, isolate = 'complete') {
  const mobile = profile === 'mobile';
  const browser = await launch();
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
    reducedMotion: 'no-preference', colorScheme: 'light',
  });
  try {
    // Reuse the prior continuous-motion audit's native draw counters and rAF intervals.
    await context.addInitScript(isolate => {
      const data = { frames: [], tasks: [], scripts: [], input: null, transform: null, ready: null, lock: null, reset: null, marks: {}, waves: 0, ice: 0 };
      window.__portfolioPerf = data;
      addEventListener('pageshow', event => {
        data.shown = { time: performance.now(), scrollY, persisted: event.persisted };
      });
      let watchPose = false;
      let previous;
      const frame = time => {
        if (previous !== undefined) data.frames.push([time, time - previous]);
        previous = time;
        if (watchPose) {
          const joint = document.querySelector('[data-joint=shoulder]');
          const transform = joint && getComputedStyle(joint).transform;
          if (transform && transform !== 'none' && transform !== 'matrix(1, 0, 0, 1, 0, 0)') {
            data.transform = performance.now(); watchPose = false;
          }
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
      for (const type of ['longtask', 'long-animation-frame']) {
        if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
        new PerformanceObserver(entries => {
          for (const entry of entries.getEntries()) {
            if (type === 'longtask') data.tasks.push([entry.startTime, entry.duration]);
            else for (const script of entry.scripts) data.scripts.push([script.sourceURL.split('/').pop(), script.duration, script.startTime]);
          }
        }).observe({ type, buffered: true });
      }
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, options, ...args) {
        if (kind === 'webgl2' && ((isolate === 'no-waves' && options?.depth === false) || (isolate === 'no-ice' && options?.failIfMajorPerformanceCaveat))) return null;
        return getContext.call(this, kind, options, ...args);
      };
      for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
        const original = WebGL2RenderingContext.prototype[method];
        WebGL2RenderingContext.prototype[method] = function (...args) {
          if (this.canvas.hasAttribute('data-waves-canvas')) data.waves++;
          else data.ice++;
          return original.apply(this, args);
        };
      }
      if (isolate === 'no-joints' || isolate === 'no-decoration') {
        const nativeAnimate = Element.prototype.animate;
        Element.prototype.animate = function (frames, options) {
          const joint = this.hasAttribute('data-joint');
          if ((isolate === 'no-joints' && joint) || (isolate === 'no-decoration' && !joint)) return nativeAnimate.call(this, [], options);
          return nativeAnimate.call(this, frames, options);
        };
        if (isolate === 'no-decoration') document.addEventListener('DOMContentLoaded', () => {
          const style = document.createElement('style');
          style.textContent = 'body, body *:not(.avatar-rig *), body *::before, body *::after { animation: none !important; transition: none !important; backdrop-filter: none !important }';
          document.head.append(style);
        });
      }
      document.addEventListener('pointerdown', event => {
        if (!data.firstDown && event.target.closest('.person-button')) data.firstDown = event.timeStamp;
      }, true);
      document.addEventListener('click', event => {
        if (!event.target.closest('.person-button')) return;
        if (data.input !== null) {
          data.warmInput = performance.now(); data.warmStartDraws = data.waves;
          return;
        }
        data.input = performance.now(); data.inputTimestamp = event.timeStamp; data.firstStartDraws = data.waves; watchPose = true;
      }, true);
      new MutationObserver(records => {
        for (const record of records) {
          const el = record.target;
          if (el.dataset.actionReady === 'true' && !data.ready) {
            data.ready = performance.now();
            data.readyScrollY = scrollY;
          }
          if (record.attributeName !== 'data-state' || !el.matches('.avatar-exhibit')) continue;
          if (el.dataset.state !== 'idle' && data.input && !data.lock) data.lock = performance.now();
          if (el.dataset.state === 'idle' && data.lock && !data.reset) {
            data.reset = performance.now(); data.firstEndDraws = data.waves;
          }
          if (el.dataset.state === 'idle' && data.warmInput && !data.warmReset) {
            data.warmReset = performance.now(); data.warmEndDraws = data.waves;
          }
        }
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-action-ready','data-state'] });
    }, isolate);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/en/', { waitUntil: 'domcontentloaded' });
    const person = page.locator('.person-button');
    await person.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.avatar-exhibit')?.dataset.actionReady === 'true');
    // Trusted first input as soon as the rig reports readiness; no wait for optional ice.
    if (mobile) await person.tap(); else await person.click();
    await page.waitForFunction(() => !!window.__portfolioPerf.reset, undefined, { timeout: 14000 });
    await page.waitForFunction(() => {
      const waves = document.querySelector('.gradient-waves-container');
      return ['ready', 'fallback'].includes(waves?.dataset.state) && document.querySelector('.avatar-exhibit')?.dataset.sceneSettled === 'true';
    });
    if (mobile) await person.tap(); else await person.click();
    await page.waitForFunction(() => !!window.__portfolioPerf.warmReset);
    const mark = key => page.evaluate(key => {
      const data = window.__portfolioPerf;
      data.marks[key] = { time: performance.now(), waves: data.waves, ice: data.ice };
    }, key);
    await mark('onScreen');
    await page.waitForTimeout(1800);
    await mark('scroll');
    await page.mouse.wheel(0, 1700);
    await page.waitForTimeout(550);
    await mark('offScreen');
    await page.waitForTimeout(1200);
    await mark('end');
    const raw = await page.evaluate(() => ({
      ...window.__portfolioPerf, y: scrollY, canvases: [...document.querySelectorAll('canvas')].map(c => [c.width,c.height]), scale: document.querySelector('.gradient-waves-container')?.dataset.resolutionScale,
      rig: document.querySelector('.avatar-exhibit')?.dataset.rig,
      resources: performance.getEntriesByType('resource').map(e => ({ name: new URL(e.name).pathname, transfer: e.transferSize, start: e.startTime, end: e.responseEnd })),
    }));
    await page.goto(base + '/en/work/', { waitUntil: 'load' });
    const requestedAt = await page.evaluate(() => performance.timeOrigin + performance.now());
    await page.goBack({ waitUntil: 'domcontentloaded' });
    const beforeScroll = await page.evaluate(() => ({ time: performance.now(), scrollY }));
    await person.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.avatar-exhibit')?.dataset.actionReady === 'true');
    const revisit = await page.evaluate(({ requestedAt, beforeScroll }) => {
      const data = window.__portfolioPerf;
      return {
        navigation: performance.getEntriesByType('navigation')[0].type,
        durationMs: performance.now(), // Driver observation after scrolling and waiting.
        readyMutationMs: data.ready, readyScrollY: data.readyScrollY, beforeScroll,
        shown: data.shown,
        requestToReadyMs: performance.timeOrigin + (data.shown?.persisted ? data.shown.time : data.ready) - requestedAt,
        canvases: document.querySelectorAll('[data-waves-canvas]').length,
        count: document.querySelector('.avatar-exhibit').dataset.greetingCount,
      };
    }, { requestedAt, beforeScroll });
    function summarize(start, end) {
      const values = raw.frames.filter(([t]) => t >= start && t <= end).map(([,v]) => v).sort((a,b) => a-b);
      const tasks = raw.tasks.filter(([t]) => t >= start && t <= end);
      const at = q => values.length ? Math.round(values[Math.ceil(q * values.length) - 1] * 10) / 10 : null;
      return { samples: values.length, median: at(.5), p95: at(.95), max: at(1), longTasks: tasks.length, taskMs: tasks.reduce((sum,[,d]) => sum+d, 0) };
    }
    const result = { version, profile, round, isolate, errors, readyMs: raw.ready, inputAtMs: raw.input, clickDispatchWaitMs: raw.input - raw.inputTimestamp, lockMs: raw.lock - raw.input,
      firstJointResponseMs: raw.transform ? raw.transform - raw.input : null, resetMs: raw.reset - raw.input, cold: summarize(0,raw.input), gesture: summarize(raw.input,raw.reset), warmGesture: summarize(raw.warmInput,raw.warmReset),
      foreground: summarize(raw.marks.onScreen.time,raw.marks.scroll.time), offscreen: summarize(raw.marks.offScreen.time,raw.marks.end.time),
      steadyIceDraws: raw.marks.scroll.ice - raw.marks.onScreen.ice, offscreenIceDraws: raw.marks.end.ice - raw.marks.offScreen.ice, steadyWaveDraws: raw.marks.scroll.waves - raw.marks.onScreen.waves,
      firstGestureWaveDraws: raw.firstEndDraws - raw.firstStartDraws, warmGestureWaveDraws: raw.warmEndDraws - raw.warmStartDraws,
      pointerDownToJointMs: raw.transform ? raw.transform - raw.firstDown : null,
      drawTotals: { ice: raw.ice, waves: raw.waves }, buffers: raw.canvases, scale: raw.scale, revisit, scrollY: raw.y,
      longScript: raw.scripts.sort((a,b)=>b[1]-a[1]).slice(0,3),
      load: { totalKB: Math.round(raw.resources.reduce((s,r)=>s+r.transfer,0)/1024), iceStartMs: raw.resources.find(r=>r.name.includes('/IceScene.'))?.start, avatarDecodeReadyMs: raw.ready } };
    const tag = [mode,version,profile,round,isolate].join('-');
    writeFileSync(directory + '/' + tag + '.json', JSON.stringify({metadata,result,raw},null,2));
    results.push(result);
    writeFileSync(directory + '/' + mode + '.json', JSON.stringify({metadata,results},null,2));
    console.log(JSON.stringify(result));
    if (mode === 'paired' && (errors.length || !raw.transform || result.warmGestureWaveDraws === 0 || !raw.y || result.offscreenIceDraws !== 0)) {
      throw new Error(`Invalid active or offscreen sample: ${tag}; inspect the saved observations.`);
    }
  } finally { await browser.close(); }
}

if (mode === 'isolate') {
  for (const isolate of ['complete','no-waves','no-ice','no-joints','no-decoration']) await measure(oldBase,'old','desktop',1,isolate);
} else if (mode === 'single') {
  await measure(newBase, 'trial', 'desktop',1);
} else {
  for (let round = 1; round <= 3; round++) {
    for (const profile of ['desktop','mobile']) {
      const order = round === 2 ? [['new',newBase],['old',oldBase]] : [['old',oldBase],['new',newBase]];
      for (const [version,base] of order) await measure(base,version,profile,round);
    }
  }
}
