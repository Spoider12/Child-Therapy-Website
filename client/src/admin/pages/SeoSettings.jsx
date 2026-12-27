import { useEffect, useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../api/http';
const defaults = { metaTitle: 'Pediatric Physiotherapy in Noida | Active Learning CDC', metaDescription: 'Explore pediatric physiotherapy and child development services at Active Learning CDC in Sector 46, Noida.', openGraph: { title: '', description: '' } };
export default function SeoSettings() {
  const { notify } = useToast();
  const [seo, setSeo] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    apiRequest('/settings/seo').then(data => {
      if (active && data?.metaTitle) setSeo({...defaults, ...data, openGraph: {...defaults.openGraph, ...data.openGraph}});
    }).catch(error => notify(error.message, 'error')).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);
  const save = async event => {
    event.preventDefault();
    setSaving(true);
    try {
      const data = await apiRequest('/settings/seo', { method: 'PUT', body: JSON.stringify({ metaTitle: seo.metaTitle, metaDescription: seo.metaDescription, openGraph: seo.openGraph }) });
      setSeo(data);
      notify('SEO saved. Redeploy to update pre-rendered HTML.');
    } catch (error) { notify(error.message, 'error'); }
    finally { setSaving(false); }
  };
  return <section className="panel form-panel wide-form">
    <div className="panel-heading"><h2>Homepage SEO</h2><span>Save search and social metadata. A frontend rebuild updates the initial HTML.</span></div>
    <form onSubmit={save} className="form-grid">
      <label>Search title<input required maxLength={100} value={seo.metaTitle} onChange={event => setSeo({...seo, metaTitle:event.target.value})}/></label>
      <label>Description<textarea required maxLength={300} value={seo.metaDescription} onChange={event => setSeo({...seo, metaDescription:event.target.value})}/></label>
      <label>Social title<input maxLength={100} value={seo.openGraph?.title || ''} onChange={event => setSeo({...seo, openGraph:{...seo.openGraph, title:event.target.value}})}/></label>
      <label>Social description<textarea maxLength={300} value={seo.openGraph?.description || ''} onChange={event => setSeo({...seo, openGraph:{...seo.openGraph, description:event.target.value}})}/></label>
      <button className="primary-btn" disabled={loading || saving}>{saving ? 'Saving...' : 'Save SEO settings'}</button>
    </form>
  </section>;
}
