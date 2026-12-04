import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { STUDY_PREFS_KEY, STUDY_THEME_VERSION, createStudyThemeBoot, resolveStudyTheme } from '../src/lib/qb-study-theme.js';

function boot(pathname, value) {
  let attr;
  runInNewContext(createStudyThemeBoot(), {
    location: { pathname },
    localStorage: { getItem: key => { assert.equal(key, STUDY_PREFS_KEY); if (value instanceof Error) throw value; return value; } },
    document: { documentElement: { setAttribute: (key, theme) => { assert.equal(key, 'data-qb-theme'); attr = theme; } } },
  });
  return attr;
}

test('starts in light before React with no preferences, invalid storage or legacy dark', () => {
  for (const stored of [null, 'invalid', new Error('storage unavailable'), JSON.stringify({ prefs: { theme: 'dark' } })]) {
    assert.equal(boot('/treinar', stored), 'light');
  }
  assert.equal(resolveStudyTheme(undefined, STUDY_THEME_VERSION), 'light');
});

test('keeps high contrast and preserves dark after the learner selects it again', () => {
  for (const [prefs, expected] of [[{ theme: 'contrast' }, 'contrast'], [{ theme: 'dark', themeVersion: STUDY_THEME_VERSION }, 'dark'], [{ theme: 'unknown' }, 'light']]) {
    assert.equal(resolveStudyTheme(prefs, STUDY_THEME_VERSION), expected);
    assert.equal(boot('/', JSON.stringify({ prefs })), expected);
  }
});

test('does not retheme the separate authentication pages', () => {
  for (const path of ['/boas-vindas', '/login/', '/register', '/forgot-password', '/reset-password', '/mfa']) assert.equal(boot(path, null), undefined);
});
