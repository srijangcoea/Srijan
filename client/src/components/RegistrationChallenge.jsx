import React, { useEffect, useRef, useState } from 'react';

export default function RegistrationChallenge({ submitting }) {
  const container = useRef(null);
  const widget = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    if (!sitekey) { setFailed(true); return; }
    const render = () => {
      if (!container.current || widget.current != null) return;
      widget.current = window.turnstile.render(container.current, {
        sitekey, action: 'registration', theme: 'dark', size: 'flexible',
        'error-callback': () => setFailed(true),
        callback: () => setFailed(false),
      });
    };
    const fail = () => setFailed(true);
    let script = document.getElementById('registration-challenge');
    if (!script) {
      script = document.createElement('script');
      script.id = 'registration-challenge';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      document.head.appendChild(script);
    }
    if (window.turnstile) render();
    else script.addEventListener('load', render);
    script.addEventListener('error', fail);
    return () => {
      script.removeEventListener('load', render);
      script.removeEventListener('error', fail);
      if (widget.current != null) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, []);
  useEffect(() => {
    if (!submitting && widget.current != null) window.turnstile.reset(widget.current);
  }, [submitting]);
  return <>
    <div ref={container} />
    {failed && <p role="alert">Verification unavailable. Please reload and try again.</p>}
  </>;
}
