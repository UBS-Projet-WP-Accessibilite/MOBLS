import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { firefox } from 'playwright';

const execFileAsync = promisify(execFile);

const baseUrl = process.env.A11Y_WORDPRESS_URL;
const logPath = process.env.A11Y_NVDA_LOG;

if (!baseUrl) {
  throw new Error('A11Y_WORDPRESS_URL is required; NVDA tests must never pass by skipping.');
}

if (!logPath) {
  throw new Error('A11Y_NVDA_LOG is required and must point to the active NVDA debug log.');
}

const initialLog = await readFile(logPath, 'utf8');
const browser = await firefox.launch({ headless: false });

async function bringFirefoxToForeground() {
  const script = [
    `Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class NativeWindow { [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, IntPtr processId); [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId(); [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint source, uint target, bool attach); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int command); [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd); }';`,
    '$process = Get-Process firefox | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle } | Sort-Object StartTime -Descending | Select-Object -First 1;',
    'if (-not $process) { throw "Firefox window not found" };',
    '$currentThread = [NativeWindow]::GetCurrentThreadId();',
    '$foregroundThread = [NativeWindow]::GetWindowThreadProcessId([NativeWindow]::GetForegroundWindow(), [IntPtr]::Zero);',
    '[NativeWindow]::AttachThreadInput($currentThread, $foregroundThread, $true) | Out-Null;',
    '[NativeWindow]::ShowWindow($process.MainWindowHandle, 9) | Out-Null;',
    '[NativeWindow]::BringWindowToTop($process.MainWindowHandle) | Out-Null;',
    '$focused = [NativeWindow]::SetForegroundWindow($process.MainWindowHandle);',
    '[NativeWindow]::AttachThreadInput($currentThread, $foregroundThread, $false) | Out-Null;',
    'if (-not $focused) { throw "Unable to focus Firefox" }',
  ].join(' ');
  await execFileAsync('powershell.exe', ['-NoProfile', '-Command', script]);
}

try {
  const context = await browser.newContext({ viewport: null });
  try {
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(90000);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await bringFirefoxToForeground();
    await page.waitForTimeout(3000);

    const launcher = page.locator('#a11y-launcher');
    const panel = page.locator('#a11y-panel');
    await launcher.waitFor({ state: 'visible' });
    await launcher.focus();
    await page.waitForTimeout(750);
    await page.keyboard.press('Enter');
    await panel.waitFor({ state: 'visible' });
    await page.waitForFunction(() => (
      globalThis.document.querySelector('#a11y-widget-root')?.getAttribute('aria-busy') === 'false'
    ));

    assert.equal(await launcher.getAttribute('aria-expanded'), 'true', 'NVDA flow must expose the open state.');
    assert.equal(await panel.getAttribute('aria-hidden'), 'false', 'NVDA flow must expose the panel.');
    assert.equal(
      await panel.evaluate(element => element.contains(globalThis.document.activeElement)),
      true,
      'Opening must move focus inside the panel.',
    );

    const search = page.locator('#a11y-search');
    await search.focus();
    await page.waitForTimeout(500);
    await page.keyboard.type('qzxwjvkp');
    await page.waitForTimeout(1000);
    assert.equal(await search.inputValue(), 'qzxwjvkp', 'NVDA focus mode must allow typing in search.');
    const emptySearchState = await page.evaluate(() => {
      const results = globalThis.document.querySelector('[data-role="search-results"]');
      const empty = globalThis.document.querySelector('[data-role="search-empty"]');
      const list = globalThis.document.querySelector('[data-role="search-list"]');
      return {
        resultsHidden: results?.hidden,
        resultsAriaHidden: results?.getAttribute('aria-hidden'),
        emptyHidden: empty?.hidden,
        emptyDisplay: empty ? globalThis.getComputedStyle(empty).display : null,
        resultCount: list?.children.length,
      };
    });
    assert.equal(
      emptySearchState.emptyHidden,
      false,
      `Empty search feedback must be exposed: ${JSON.stringify(emptySearchState)}.`,
    );

    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('lecture');
    await page.waitForTimeout(1000);
    const populatedSearchState = await page.evaluate(() => ({
      resultsHidden: globalThis.document.querySelector('[data-role="search-results"]')?.hidden,
      resultsAriaHidden: globalThis.document.querySelector('[data-role="search-results"]')?.getAttribute('aria-hidden'),
      resultCount: globalThis.document.querySelector('[data-role="search-list"]')?.children.length,
    }));
    assert.equal(populatedSearchState.resultsHidden, false, 'Search results must be exposed.');
    assert.equal(populatedSearchState.resultsAriaHidden, 'false', 'Search results must be exposed to assistive technology.');
    assert(populatedSearchState.resultCount > 0, 'A populated search must expose at least one result.');

    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.equal(
      await launcher.evaluate(element => element === globalThis.document.activeElement),
      true,
      'Escape must restore focus to the launcher.',
    );
    await page.waitForTimeout(1000);
  } finally {
    await context.close();
  }
} finally {
  await browser.close();
}

await new Promise(resolve => setTimeout(resolve, 1500));
const completeLog = await readFile(logPath, 'utf8');
const sessionLog = completeLog.slice(initialLog.length);
const speechLines = sessionLog
  .split(/\r?\n/)
  .filter(line => line.includes('Speaking') || /Ouvrir le module|Rechercher une fonctionnalité|Aucun résultat|contraste|Fermer le panneau/i.test(line));

assert.match(sessionLog, /Ouvrir le module d[’']accessibilité/i, 'NVDA must announce the launcher accessible name.');
assert.match(sessionLog, /Rechercher une fonctionnalité/i, 'NVDA must announce the search field.');
assert.match(sessionLog, /Aucun résultat/i, 'NVDA must announce the empty search result.');
assert.match(sessionLog, /lecture/i, 'NVDA must announce a populated search result.');

console.log(JSON.stringify({
  result: 'PASS',
  browser: 'Firefox',
  nvdaEvidence: speechLines,
}, null, 2));
