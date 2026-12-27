export function badRequest(message = 'Invalid request') {
  return Object.assign(new Error(message), { statusCode: 400 });
}
export function textField(value, label, max = 120, required = true) {
  if (value == null || value === '') {
    if (!required) return '';
    throw badRequest(label + ' is required.');
  }
  if (typeof value !== 'string') throw badRequest(label + ' must be text.');
  const clean = value.trim();
  if ((required && !clean) || clean.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(clean)) {
    throw badRequest(label + ' is invalid or too long.');
  }
  return clean;
}
export function emailField(value) {
  const email = textField(value, 'Email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw badRequest('Enter a valid email address.');
  return email;
}
function phoneField(value) {
  const phone = textField(value, 'Phone', 25);
  if (!/^\+?[\d ()-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) throw badRequest('Enter a valid phone number.');
  return phone;
}
function bodyObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw badRequest();
  return body;
}
export function loginInput(body) {
  bodyObject(body);
  const email = emailField(body.email);
  if (typeof body.password !== 'string' || !body.password || body.password.length > 128) throw badRequest('Enter a valid password.');
  return { email, password: body.password };
}
export function contactInput(body) {
  bodyObject(body);
  if (body.consent !== true) throw badRequest('Please confirm that you understand how your enquiry will be used.');
  return {
    name: textField(body.name, 'Name', 100),
    email: emailField(body.email),
    phone: phoneField(body.phone),
    service: textField(body.service, 'Service', 100, false),
    message: textField(body.message, 'Message', 1500),
    consentAt: new Date(), consentVersion: "2026-12-launch-v1",
  };
}
export function appointmentInput(body, today = new Date()) {
  bodyObject(body);
  if (body.consent !== true) throw badRequest('Parent or guardian confirmation is required.');
  if ((typeof body.age !== 'number' && typeof body.age !== 'string') || String(body.age).trim() === '') throw badRequest('Enter a valid age.');
  const age = Number(body.age);
  if (!Number.isInteger(age) || age < 0 || age > 120) throw badRequest('Enter a valid age.');
  const date = textField(body.appointmentDate || body.preferredDate, 'Preferred date', 10);
  const timestamp = new Date(date + 'T00:00:00Z');
  const todayLocal = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(today);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(timestamp) || timestamp.toISOString().slice(0,10) !== date || date < todayLocal) throw badRequest('Choose a valid date today or later.');
  const visitType = body.visitType || 'unspecified';
  if (!['clinic','home','unspecified'].includes(visitType)) throw badRequest('Invalid visit type.');
  const therapy = textField(body.therapyType || body.therapy, 'Therapy', 100);
  return { parentName: textField(body.parentName, 'Parent name', 100), childName: textField(body.childName || body.patientName, 'Child name', 80), age, phone: phoneField(body.phone), email: emailField(body.email), therapyType: therapy, appointmentDate: timestamp, visitType, consentAt: new Date(), consentVersion: "2026-12-launch-v1" };
}
// Only explicitly allowed top-level fields can reach administrative writes.
// Reject Mongo operators, dotted paths and prototype keys at every nesting level.
export function safeFields(body, allowed) {
  bodyObject(body);
  function check(value) {
    if (!value || typeof value !== 'object') return;
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.') || ['__proto__','constructor','prototype'].includes(key)) throw badRequest('Invalid field.');
      check(value[key]);
    }
  }
  check(body);
  return Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)));
}
