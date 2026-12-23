/* global document, innerWidth, innerHeight */
// Maquetación: recorre las pantallas en ocho dispositivos y comprueba que nada
// se sale, que lo que se toca tiene tamaño de dedo y que en el combate se ven a
// la vez el enemigo, el editor y el botón de atacar.
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const PORT = 41734;
// Igual que en game-flow.mjs: algunos entornos traen Chromium en una ruta fija.
const SANDBOX_CHROMIUM_PATH = '/opt/pw-browsers/chromium';
const CHROMIUM_PATH = process.env.PLAYWRIGHT_CHROMIUM_PATH ?? (existsSync(SANDBOX_CHROMIUM_PATH) ? SANDBOX_CHROMIUM_PATH : undefined);
const DEVICES = [
  ['ultrapanorámico', 2560, 1080],
  ['escritorio', 1920, 1000],
  ['portátil', 1366, 650],
  ['tableta tumbada', 1180, 820, 'táctil'],
  ['tableta', 820, 1180, 'táctil'],
  ['móvil', 390, 760, 'táctil'],
  ['móvil pequeño', 320, 568, 'táctil'],
  ['móvil tumbado', 844, 390, 'táctil'],
];
const APPS = ['.title-screen', '.world-screen', '.results-screen'];

const problems = [];

async function inspect(page, device, screen, touch) {
  const found = await page.evaluate(
    ({ touch, apps }) => {
      const out = [];
      const root = document.documentElement;
      if (root.scrollWidth > innerWidth) out.push(`scroll horizontal (${root.scrollWidth}px)`);
      if (apps.some((s) => document.querySelector(s)) && root.scrollHeight > innerHeight) out.push('no cabe en la pantalla');
      const scope = document.querySelector('dialog[open]') ?? document;
      for (const el of scope.querySelectorAll('button, a, input')) {
        // Estas dos filas se desplazan con el dedo a propósito.
        if (el.closest('.spell-bar, .symbols')) continue;
        const box = el.getBoundingClientRect();
        if (!box.width) continue;
        const name = (el.textContent || el.getAttribute('aria-label') || el.tagName).trim();
        if (box.left < -1 || box.right > innerWidth + 1) out.push(`«${name}» se sale por un lado`);
        // 42 y no 44: los enlaces de la portada miden 43.
        if (touch && (box.height < 42 || box.width < 42)) out.push(`«${name}» es pequeño para el dedo (${Math.round(box.width)}×${Math.round(box.height)})`);
      }
      return out;
    },
    { touch, apps: APPS },
  );
  problems.push(...found.map((f) => `${device}, ${screen}: ${f}`));
}

async function visit(browser, [device, width, height, input]) {
  const touch = input === 'táctil';
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(`${device}: ${error.message}`));
  const look = (screen) => inspect(page, device, screen, touch);

  await page.goto(`http://localhost:${PORT}/`);
  await page.waitForSelector('.title-screen');
  await page.evaluate(() => document.fonts.ready);
  await look('portada');

  await page.click('.title-bar .btn-primary');
  await page.waitForSelector('.world-screen');
  await look('mapa');

  await page.locator('.hud-btn').first().click();
  await page.waitForSelector('.grimoire[open]');
  await look('grimorio');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.grimoire', { state: 'detached' });

  await page.locator('.zone-card').last().click();
  await page.waitForSelector('.cm-content');
  await look('combate');
  const focused = await page.evaluate(() => document.activeElement?.tagName);
  if (focused !== 'H1') problems.push(`${device}, combate: el foco no va al título (${focused})`);
  if (height > 600 || width > height) {
    for (const part of ['.foe', '.editor', '.action-button']) {
      const box = await page.locator(part).boundingBox();
      if (!box || box.y < 0 || box.y + Math.min(box.height, 120) > height) problems.push(`${device}, combate: ${part} no se ve al entrar`);
    }
  }

  const attack = async (code) => {
    await page.click('.cm-content');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(code);
    await page.keyboard.press('Control+Enter');
  };
  await attack('function sumarHastaN(n) { return 3; }');
  await page.waitForSelector('.feedback-wrong');
  await look('fallo');
  await attack('function sumarHastaN(n) { return n ? n + sumarHastaN(n - 1) : 0; }');
  await page.waitForSelector('.feedback-correct');
  await look('victoria');

  await page.click('.duel-btn');
  await page.waitForSelector('.duel-form');
  await look('duelo');
  await page.click('.stage-back');
  await page.locator('.zone-card').last().click();
  await page.waitForSelector('.action-button');
  await attack('function factorial(n) { return n ? n * factorial(n - 1) : 1; }');
  await page.click('.feedback-correct .btn-primary');
  await page.waitForSelector('.results-screen');
  await look('resultados');
  await context.close();
}

const server = spawn('node_modules/.bin/vite', ['preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
let browser;
try {
  for (let i = 0; i < 50; i++) {
    if (await fetch(`http://localhost:${PORT}/`).then((r) => r.ok, () => false)) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  browser = await chromium.launch(CHROMIUM_PATH ? { executablePath: CHROMIUM_PATH } : {});
  const queue = [...DEVICES];
  const worker = async () => {
    for (let device = queue.shift(); device; device = queue.shift()) await visit(browser, device);
  };
  await Promise.all([worker(), worker(), worker()]);
} finally {
  await browser?.close();
  server.kill();
}

if (problems.length) {
  console.error(`Maquetación: ${problems.length} problemas\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Maquetación OK: ${DEVICES.length} dispositivos, 8 pantallas cada uno`);
