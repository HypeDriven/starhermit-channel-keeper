// Localization coverage: every English key the engine client (native/*.ts)
// and the content show is translated in every locale (en-GB → en-US, es-ES →
// es-419, fr-CA → fr-FR inherit), with its placeholders, and no table keeps a
// key nothing shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { codeKeys, audit, LOCALES } from './i18n-common.mjs';
import { TUTORIALS, CHALLENGES, PRACTICE_DIFFICULTIES, ACHIEVEMENTS } from '../js/content.js';

const ROOT = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');

export function usedKeys() {
  const keys = new Set();
  for (const f of readdirSync(new URL('native/', ROOT)).filter((n) => n.endsWith('.ts'))) {
    codeKeys(read('native/' + f), ['tr']).forEach((k) => keys.add(k));
  }
  for (const t of TUTORIALS) { keys.add(t.name); if (t.goal) keys.add(t.goal); for (const s of t.tutorial.steps) keys.add(s.text); }
  for (const c of CHALLENGES) { keys.add(c.name); keys.add(c.goal); }
  for (const p of PRACTICE_DIFFICULTIES) keys.add(p.name);
  for (const a of ACHIEVEMENTS) { keys.add(a.name); keys.add(a.desc); }
  ['none', 'Fill the same well with a tighter dig budget.', 'Plan the whole route before releasing the water.'].forEach((k) => keys.add(k));
  return [...keys].filter((k) => /[A-Za-z]/.test(k) && !k.startsWith('starhermit.')).sort();
}

test('every used key is translated in every locale; placeholders and markup intact', () => {
  assert.deepEqual(audit(JSON.parse(read('assets/strings.json')), usedKeys()), []);
});

test('new flow, marker, rush, and replay copy ships in every playable locale', () => {
  const tables = JSON.parse(read('assets/strings.json'));
  const keys = [
    ...CHALLENGES.filter((level) => level.markers?.length || level.aux).flatMap((level) => [level.name, level.goal]),
    'Markers', 'Spring left', 'Vapor', 'Amber flow', 'Channels mixed', 'Marker missed',
    'Time left {n}s', 'Rule replay', 'Original plot', 'Rule replay cleared',
    'The two flows met and spoiled the well.', 'Time ran out before the spring dried. Each collected marker scores one point.',
  ];
  for (const locale of LOCALES) {
    const runtime = JSON.parse(read(`assets/l10n/strings/${locale}.json`));
    for (const key of keys) {
      assert.ok(tables[locale][key], `${locale}: ${key}`);
      assert.equal(runtime[key], tables[locale][key], `${locale}: runtime copy for ${key}`);
    }
  }
});
