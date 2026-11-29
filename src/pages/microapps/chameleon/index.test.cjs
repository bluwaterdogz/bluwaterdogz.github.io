const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

// Run with Vite running locally. All game-service traffic is intercepted;
// these tests never create or change real rooms.
for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 1000 }]) {
for (const scenario of [
  { name: 'returning host', create: false, host: true },
  { name: 'new host', create: true, host: true },
  { name: 'regular player', create: false, host: false },
  { name: 'server revokes host role', create: true, host: false },
  { name: 'legacy server omits host flag', create: true, host: undefined },
]) {
  test(`${scenario.name} at ${viewport.width}px`, async () => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ viewport });
      page.setDefaultTimeout(5000);
      await page.route("https://cdn.jsdelivr.net/**", route => route.abort());
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(theme => localStorage.setItem('theme', theme),
        viewport.width === 390 ? 'light' : 'dark');
      const actions = [];
      let phase = 'lobby';
      const settings = {
        topic: 'Animals', chameleonCount: 1, chameleonCountMin: 1,
        chameleonCountMax: 1, allowZeroChameleons: false,
        chameleonVotesCount: true, scoring: {},
      };
      await page.route('https://script.google.com/**', async route => {
        const request = route.request();
        if (request.method() === 'POST') {
          const action = JSON.parse(new URLSearchParams(request.postData()).get('payload'));
          actions.push(action);
          if (action.action === 'startRound') phase = 'playing';
          await route.fulfill({ status: 200, body: '' });
        } else {
          const callback = new URL(request.url()).searchParams.get('callback');
          const result = { ok: true, game: { roomId: 'ABCD', phase, round: 1,
            settings, players: [{ id: 'me', name: 'Alice', score: 0, isHost: scenario.host },
              { id: 'other', name: 'Bob', score: 0 }] },
            me: { isHost: scenario.host, isChameleon: false, word: 'Giraffe' } };
          await route.fulfill({ contentType: 'application/javascript',
            body: `${callback}(${JSON.stringify(result)});` });
        }
      });
      await page.goto(`${process.env.TEST_BASE_URL || 'http://127.0.0.1:5180'}/microapps/chameleon`, { waitUntil: 'domcontentloaded' });
      await page.getByPlaceholder('Name', { exact: true }).fill('Alice');
      if (!scenario.create) await page.getByPlaceholder('ABCD').fill('ABCD');
      await page.getByRole('button', { name: scenario.create ? 'Create game' : 'Join game', exact: true }).click();
      await page.getByRole('heading', { name: 'Players', exact: true }).waitFor();
      const start = page.getByRole('button', { name: 'Start game', exact: true });
      const host = scenario.host ?? scenario.create;
      assert.equal(await start.count(), host ? 1 : 0, 'Only the current host can start');
      if (host) {
        const position = await start.boundingBox();
        assert.ok(position.y + position.height <= viewport.height, 'Start is visible before settings on mobile');
        await start.click();
        await page.getByRole('heading', { name: 'Giraffe', exact: true }).waitFor();
        const action = actions.find(action => action.action === 'startRound');
        assert.ok(action?.options.includes('Giraffe'), 'Starting sends the selected topic words');
        assert.ok(action.token && action.room, 'Starting retains room credentials');
        assert.equal(await page.getByRole('button', { name: 'Vote', exact: true }).count(), 1,
          'Host retains controls after starting');
      }
      assert.deepEqual(errors, [], "No browser runtime errors");
    } finally {
      await browser.close();
    }
  });
}
}
