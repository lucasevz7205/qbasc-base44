export const STUDY_PREFS_KEY = 'qb-uikit-v2';
export const STUDY_THEME_VERSION = 1;

// Old preferences stored dark automatically, so an unversioned dark value
// cannot be distinguished from the previous default. Keep light and contrast.
export function resolveStudyTheme(prefs, version) {
  if (prefs?.theme === 'contrast') return 'contrast';
  if (prefs?.theme === 'dark' && prefs.themeVersion === version) return 'dark';
  return 'light';
}

export function createStudyThemeBoot() {
  return `(function(){var p=location.pathname.replace(/\\/+$/,'')||'/';if(/^\\/(boas-vindas|login|register|forgot-password|reset-password|mfa)$/.test(p))return;var prefs;try{prefs=JSON.parse(localStorage.getItem('${STUDY_PREFS_KEY}'))?.prefs}catch{}document.documentElement.setAttribute('data-qb-theme',(${resolveStudyTheme.toString()})(prefs,${STUDY_THEME_VERSION}))})()`;
}
