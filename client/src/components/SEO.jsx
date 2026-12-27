import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { metadataFor } from '../seo';
import { apiRequest } from '../api/http';

function setTag(selector, tag, attrs) {
  let node = document.head.querySelector(selector);
  if (!node) { node = document.createElement(tag); document.head.appendChild(node); }
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key, value);
}
export default function SEO() {
  const { pathname } = useLocation();
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    if (pathname !== '/') return;
    let active = true;
    apiRequest('/seo').then(data => { if (active) setSaved(data); }).catch(() => {});
    return () => { active = false; };
  }, [pathname]);
  useEffect(() => {
    const m = metadataFor(pathname, saved);
    document.title = m.title;
    setTag('meta[name="description"]', 'meta', { name:'description', content:m.description });
    setTag('meta[name="robots"]', 'meta', { name:'robots', content:m.robots });
    setTag('meta[property="og:title"]', 'meta', { property:'og:title', content:m.ogTitle || m.title });
    setTag('meta[property="og:description"]', 'meta', { property:'og:description', content:m.ogDescription || m.description });
    if (m.canonical) setTag('link[rel="canonical"]', 'link', { rel:'canonical', href:m.canonical });
    else document.head.querySelector('link[rel="canonical"]')?.remove();
    if (m.canonical) setTag('meta[property="og:url"]','meta',{property:'og:url',content:m.canonical});
    else document.head.querySelector('meta[property="og:url"]')?.remove();
  }, [pathname, saved]);
  return null;
}
