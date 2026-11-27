// Pure admission policy: no network or private data.
const allowedCountries = new Set(['BE','NL','FR','DE','LU']);
export function normalizePhone(value) {
  if (typeof value !== 'string' || value.length > 32 || !/^[+0-9 ()-]+$/.test(value)) return null;
  const n = value.trim().replace(/[ ()-]/g, '').replace(/^00/, '+');
  return /^\+[1-9]\d{6,14}$/.test(n) ? n : null;
}
function clean(value, max) {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(value)) return null;
  const s = value.trim();
  return s.length >= 2 ? s : null;
}
export function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (Object.keys(data).some(k => !['name','phone','city','group','rules','token'].includes(k))) return null;
  const name = clean(data.name,60), phone = normalizePhone(data.phone), city = clean(data.city,80);
  if (!name || !phone || !city || !['brothers','sisters'].includes(data.group) || data.rules !== true || typeof data.token !== 'string' || !data.token || data.token.length > 2048) return null;
  return {name,phone,city,group:data.group,token:data.token};
}
export function reviewLane(phone,country) {
  return /^\+(32|31|33|49|352)/.test(phone) && allowedCountries.has(country) ? 'standard' : 'manual';
}
export function captchaAccepted(result,hostname) {
  return result?.success === true && result.hostname === hostname && result.action === 'whatsapp_join';
}
