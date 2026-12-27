import { useEffect, useRef, useState } from 'react';
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
export const turnstileEnabled = Boolean(siteKey);
let scriptPromise;
function loadScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => window.turnstile?.ready(() => resolve(window.turnstile));
    script.onerror = () => { script.remove(); scriptPromise = undefined; reject(new Error('Verification unavailable')); };
    document.head.appendChild(script);
  });
  return scriptPromise;
}
export default function Turnstile({ action, onToken, resetKey }) {
  const element = useRef(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!siteKey) return;
    let active = true;
    let widget;
    onToken('');
    setError(false);
    loadScript().then(api => {
      if (!active || !element.current) return;
      widget = api.render(element.current, { sitekey: siteKey, action, callback: onToken, 'expired-callback': () => onToken(''), 'error-callback': () => { onToken(''); setError(true); } });
    }).catch(() => active && setError(true));
    return () => { active = false; if (widget != null) window.turnstile?.remove(widget); };
  }, [action, resetKey, onToken]);
  return siteKey ? <div><div ref={element}/>{error && <p role="alert">Verification could not load. Please refresh or contact the clinic.</p>}</div> : null;
}
