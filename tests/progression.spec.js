const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/progression/index.html');
});

test('staged build starts with Greenwake content and no runtime errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await expect(page.getByRole('button', { name: '10× XP and Pack Points: Off' })).toBeVisible();
  const state = await page.evaluate(() => ({ mode: CARDBOUND_ORIGINAL_MODE, ready: cbOriginalContentReady, ids: A.map(a => a.id), kinds: A.map(a => a.kind) }));
  expect(state.mode && state.ready).toBeTruthy();
  expect(state.ids).toContain('thornshell_matriarch');
  expect(state.kinds).not.toContain('Mining');
  expect(state.kinds).not.toContain('Fishing');
  expect(state.kinds).not.toContain('Huntsmanship');
  expect(errors).toEqual([]);
});

test('a player can start a Woodcutting activity from the mobile layout', async ({ page }) => {
  await page.locator('.v44-nav button').filter({ hasText: 'Activities' }).click();
  await page.getByRole('button', { name: /Skilling/ }).click();
  await page.getByRole('button', { name: /Woodcutting/ }).last().click();
  await page.getByRole('button', { name: /Woodcutting/ }).last().click();
  await page.locator("button[onclick=\"startIdle('greenwake_sapling')\"]").click();
  expect(await page.evaluate(() => s.idle.activityId)).toBe('greenwake_sapling');
});

test('saved screens reload after original content is ready without legacy image requests', async ({ page }) => {
  const errors = [], external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:4173/')) external.push(request.url()); });
  for (const tab of ['World', 'Collection']) {
    await page.evaluate(value => { s.tab = value; save(); }, tab);
    await page.reload();
    expect(await page.evaluate(() => s.tab)).toBe(tab);
  }
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('boost multiplies idle points and XP exactly once and persists', async ({ page }) => {
  const sample = () => page.evaluate(() => {
    const a = A.find(x => x.id === 'greenwake_sapling');
    s.skills.Gathering = 1; s.xp.Gathering = 0; s.subsetProgress.Woodcutting = 0;
    const previous = s.points;
    s.idle = { activityId: a.id, lastTick: Date.now() - cycleSeconds(a) * 1000 - 5, totalPoints: 0 };
    const result = settleIdle(false);
    s.idle.activityId = null; s.idle.lastTick = null; save();
    return { cycles: result.cycles, points: s.points - previous, xp: s.subsetProgress.Woodcutting };
  });
  const normal = await sample();
  await page.getByRole('button', { name: '10× XP and Pack Points: Off' }).click();
  const boosted = await sample();
  expect(normal.cycles).toBe(1);
  expect(boosted.cycles).toBe(1);
  expect(boosted.points).toBe(normal.points * 10);
  expect(boosted.xp).toBe(normal.xp * 10);
  await page.reload();
  await expect(page.getByRole('button', { name: '10× XP and Pack Points: On' })).toHaveAttribute('aria-pressed', 'true');
});

test('switching rates settles completed actions at the previous rate', async ({ page }) => {
  const before = await page.evaluate(() => {
    const a = A.find(x => x.id === 'greenwake_sapling');
    s.idle = { activityId: a.id, lastTick: Date.now() - cycleSeconds(a) * 1000 - 5, totalPoints: 0 };
    return { points: s.points, reward: rewardFor(a) };
  });
  await page.getByRole('button', { name: '10× XP and Pack Points: Off' }).click();
  const after = await page.evaluate(() => ({ points: s.points, enabled: s.testingBoost10x }));
  expect(after.points - before.points).toBe(before.reward);
  expect(after.enabled).toBe(true);
});

test('saved boost applies to offline progress after reload', async ({ page }) => {
  await page.getByRole('button', { name: '10× XP and Pack Points: Off' }).click();
  const before = await page.evaluate(() => {
    const a = A.find(x => x.id === 'greenwake_sapling');
    s.idle = { activityId: a.id, lastTick: Date.now() - cycleSeconds(a) * 1000 - 5, totalPoints: 0 };
    const value = { points: s.points, reward: rewardFor(a), mastery: s.subsetProgress.Woodcutting };
    save(); return value;
  });
  await page.reload();
  const after = await page.evaluate(() => ({ points: s.points, mastery: s.subsetProgress.Woodcutting, id: s.idle.activityId }));
  expect(after.id).toBe('greenwake_sapling');
  expect(after.points - before.points).toBe(before.reward);
  expect(after.mastery - before.mastery).toBe(20);
});

test('staged save does not overwrite the illustrated playtest save', async ({ page }) => {
  await page.goto('/index.html?content=original');
  await page.evaluate(() => { localStorage.setItem('cardbound-isolation-sentinel', 'untouched'); });
  await page.goto('/progression/index.html');
  await page.evaluate(() => { localStorage.setItem('cardbound-isolation-sentinel', 'staged'); s.points = 12345; save(); });
  await page.reload();
  expect(await page.evaluate(() => [localStorage.getItem('cardbound-isolation-sentinel'), s.points])).toEqual(['staged', 12345]);
  await page.goto('/index.html?content=original');
  expect(await page.evaluate(() => localStorage.getItem('cardbound-isolation-sentinel'))).toBe('untouched');
});
