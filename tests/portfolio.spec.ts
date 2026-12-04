import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { featuredProjects, resumeProjects, workProjects } from '../src/data/content';

for (const lang of ['en', 'zh'] as const) {
  test(`${lang} independently curates the homepage, archive, and printable résumé`, async ({ page }) => {
    for (const [path, selector, selection] of [
      ['', '.selected-grid .project-art-link', featuredProjects],
      ['work/', '.work-grid .project-art-link', workProjects],
      ['resume/', '.resume-project .resume-screen-link', resumeProjects],
    ] as const) {
      await page.goto(`/${lang}/${path}`);
      expect(await page.locator(selector).evaluateAll(links => links.map(a => a.getAttribute('href'))))
        .toEqual(selection.map(project => `/${lang}/work/${project.slug}/`));
    }
    await page.emulateMedia({ media: 'print' });
    expect(await page.locator('.resume-project a:visible').evaluateAll(links => links.map(link => link.getAttribute('href'))))
      .toEqual(resumeProjects.map(project => `https://self-intro-website.pages.dev/${lang}/work/${project.slug}/`));
  });

  test(`${lang} archive covers load at narrow width with localized descriptions`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`/${lang}/work/`);
    const cards = page.locator('.work-grid article');
    for (const [index, project] of workProjects.entries()) {
      const cover = cards.nth(index).getByRole('img', { name: project.coverAlt[lang], exact: true }).first();
      await cover.scrollIntoViewIfNeeded();
      await expect(cover).toBeVisible();
      const asset = cover.locator('img');
      for (const image of await asset.all()) {
        await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    }
  });
}

test('a filtered archive survives reading the case in the other language and returning', async ({ page }) => {
  await page.goto('/en/work/');
  await page.getByRole('button', { name: 'Software', exact: true }).click();
  await page.locator('.work-grid .project-art-link[href^="/en/work/backtoit/"]').click();
  await expect(page).toHaveURL('/en/work/backtoit/?filter=software');
  await page.locator('[data-language-switch]').click();
  await expect(page).toHaveURL('/zh/work/backtoit/?filter=software');
  await page.locator('[data-back-work]').click();
  await expect(page).toHaveURL('/zh/work/?filter=software');
  await expect(page.locator('[data-filter="software"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.work-grid article:visible')).toHaveCount(workProjects.filter(p => p.categories.includes('software')).length);
});

test('the Overcooked case separates evaluation protocols and plays a real replay on request', async ({ page }) => {
  const mediaRequests: string[] = [];
  page.on('request', req => { if (req.url().endsWith('.mp4')) mediaRequests.push(req.url()); });
  await page.goto('/en/work/overcooked-ai/');
  const rows = page.locator('table.score-table tbody tr');
  expect(await rows.evaluateAll(items => items.map(row => Array.from(row.querySelectorAll('td'), cell => cell.textContent))))
    .toEqual([['30','120','18'], ['218','180','171'], ['218.0','180.0','170.8']]);
  const video = page.locator('video[controls][preload="none"]');
  await video.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  expect(mediaRequests).toHaveLength(0);
  await expect(video).toHaveAttribute('poster', /\.webp$/);
  await video.focus();
  await page.keyboard.press('Space');
  await expect.poll(() => video.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(0.15);
  expect(mediaRequests.length).toBeGreaterThan(0);
  const decoded = await video.evaluate(el => {
    const clip = el as HTMLVideoElement;
    return [clip.videoWidth, clip.videoHeight, clip.duration];
  });
  expect(decoded[0]).toBe(804);
  expect(decoded[1]).toBe(400);
  expect(decoded[2]).toBeGreaterThan(39);
});

test('the replay seeks and keeps playing when the host serves only complete files', async ({ page }) => {
  const clip = await readFile('public/media/projects/overcooked-greedy.mp4');
  let requests = 0;
  await page.route('**/overcooked-greedy.mp4', async route => {
    requests++;
    await route.fulfill({ status: 200, contentType: 'video/mp4', body: clip });
  });
  await page.goto('/zh/work/overcooked-ai/');
  const video = page.locator('video');
  await video.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  expect(requests).toBe(0);
  await video.focus();
  await page.keyboard.press('Space');
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(.15);
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) =>
    el.seekable.length ? el.seekable.end(el.seekable.length - 1) : 0)).toBeGreaterThan(25);
  await video.evaluate((el: HTMLVideoElement) => { el.currentTime = 25; });
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(25.2);
  expect(requests).toBe(1);
});
