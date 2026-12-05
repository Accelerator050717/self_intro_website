import { expect, test } from '@playwright/test';

test('the original soles and their contact shadows remain on the ice at desktop and narrow widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/zh/?webgl=0');
  const exhibit = page.locator('.avatar-exhibit');
  await expect(exhibit).toHaveAttribute('data-rig', 'ready');
  const measure = () => exhibit.evaluate(root => {
    const shoe = root.querySelector<SVGGElement>('[data-part="body"]')!.getScreenCTM()!;
    const shadow = root.querySelector<SVGSVGElement>('.sole-shadow')!.getScreenCTM()!;
    const face = root.querySelector<SVGPolygonElement>('[data-ice-landing]')!;
    const screenToFace = face.getScreenCTM()!.inverse();
    return [251, 286, 325, 413, 454, 490].map(x => {
      const sole = new DOMPoint(x, 920).matrixTransform(shoe);
      const contact = new DOMPoint(x, 920).matrixTransform(shadow);
      return { onIce: face.isPointInFill(sole.matrixTransform(screenToFace)),
        error: Math.hypot(sole.x - contact.x, sole.y - contact.y), x: sole.x, y: sole.y };
    });
  });
  for (const size of [{width:1440,height:900}, {width:320,height:670}]) {
    await page.setViewportSize(size);
    const button = exhibit.locator('.person-button');
    await button.scrollIntoViewIfNeeded();
    const idle = await measure();
    expect(idle.every(sole => sole.onIce && sole.error < .1)).toBe(true);
    await button.click();
    await expect(exhibit).toHaveAttribute('data-state','waving');
    expect(await measure()).toEqual(idle);
    await expect(exhibit).toHaveAttribute('data-state','idle');
  }
});
