// Nome e concurso informados no cadastro. A conta só existe depois do código por e-mail
// (e, às vezes, do segundo fator), então os dados esperam na aba até o primeiro acesso.
export const SIGNUP_KEY = 'qbasc:cadastro';
export const NAME_MAX = 120;
export const EXAM_MAX = 160;

const text = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export function cleanSignupDetails(raw) {
  return { name: text(raw?.name, NAME_MAX), exam: text(raw?.exam, EXAM_MAX) };
}

export function stashSignupDetails(storage, raw) {
  const details = cleanSignupDetails(raw);
  if (!details.name && !details.exam) return false;
  storage.setItem(SIGNUP_KEY, JSON.stringify(details));
  return true;
}

export function takeSignupDetails(storage) {
  const stored = storage.getItem(SIGNUP_KEY);
  if (!stored) return null;
  try {
    const details = cleanSignupDetails(JSON.parse(stored));
    return details.name || details.exam ? details : null;
  } catch {
    return null;
  }
}

export function clearSignupDetails(storage) {
  storage.removeItem(SIGNUP_KEY);
}
