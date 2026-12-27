import servicesData from './data/servicesData.js';

const clinic = 'Active Learning CDC';
const page = (title, description) => ({ title: title + ' | ' + clinic, description });
const staticPages = {
  '/': page('Pediatric Physiotherapy in Noida', 'Active Learning Child Development Centre in Sector 46, Noida. Explore pediatric physiotherapy, child development therapy and appointment options.'),
  '/about': page('About our child development centre', 'Meet the team and learn about the approach to pediatric therapy at Active Learning CDC in Noida.'),
  '/services': page('Child therapy services in Noida', 'Explore pediatric physiotherapy, occupational therapy, speech therapy and other child development services.'),
  '/conditions': page('Conditions we support', 'Learn about the conditions and developmental needs supported by Active Learning CDC.'),
  '/blogs': page('Parent resources and clinic updates', 'Read parent resources and child development information from Active Learning CDC.'),
  '/gallery': page('Clinic gallery', 'Explore the Active Learning CDC clinic gallery.'),
  '/contact': page('Contact our Noida clinic', 'Find contact details and directions to Active Learning CDC in Sector 46, Noida.'),
  '/appointment': page('Request a therapy appointment', 'Contact Active Learning CDC to request a pediatric therapy appointment at the clinic or discuss home visits.'),
  '/privacy': page('Privacy information', 'Information about the use of details submitted through this website.'),
};
export const adminPaths = ['/admin','/admin/login','/admin/dashboard','/admin/blogs','/admin/testimonials','/admin/gallery','/admin/contacts','/admin/appointments','/admin/seo','/admin/services','/admin/settings'];
export const publicPaths = [...Object.keys(staticPages), ...servicesData.map(s => '/services/' + s.slug)];
export function getMetadata(path, saved) {
  const service = servicesData.find(s => '/services/' + s.slug === path);
  const base = staticPages[path] || (service && page(service.title, service.intro.slice(0, 260))) || page('Page not found', 'Return to the clinic website.');
  if (path.startsWith('/admin')) return { title: 'Clinic administration', description: '', noindex: true };
  const meta = {...base, noindex: !publicPaths.includes(path)};
  if (path === '/' && saved?.metaTitle && saved?.metaDescription) {
    meta.title = saved.metaTitle.slice(0, 100);
    meta.description = saved.metaDescription.slice(0, 300);
    meta.ogTitle = saved.openGraph?.title || meta.title;
    meta.ogDescription = saved.openGraph?.description || meta.description;
  }
  return meta;
}
export function siteOrigin(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash) return url.origin;
  } catch { /* not configured */ }
  return '';
}
export function metadataFor(path, saved) {
  const meta = getMetadata(path, saved);
  const origin = siteOrigin(import.meta.env.VITE_SITE_URL);
  return { ...meta, canonical: origin && publicPaths.includes(path) ? origin + path : '', robots: meta.noindex || !origin || import.meta.env.VITE_ALLOW_INDEXING !== 'true' ? 'noindex, follow' : 'index, follow' };
}
