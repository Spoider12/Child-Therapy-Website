import { useEffect, useState } from 'react';
import { apiRequest } from '../api/http';
export default function Gallery() {
  const [images,setImages] = useState([]);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    let active=true;
    apiRequest('/gallery').then(data => { if(active) setImages(data.items || []); }).catch(()=>{}).finally(()=>active && setLoading(false));
    return () => {active=false};
  },[]);
  return <section className="px-6 py-16 min-h-screen bg-white">
    <div className="max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold text-slate-900">Clinic gallery</h1>
      {loading && <p className="mt-4 text-slate-600">Loading gallery…</p>}
      {!loading && !images.length && <p className="mt-4 text-slate-600">Gallery photos are not currently available.</p>}
      <div className="grid md:grid-cols-3 gap-6 mt-8">
        {images.filter(image=>image.image?.url).map(image => <article key={image._id} className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
          <img src={image.image.url} alt={image.title || 'Clinic photograph'} loading="lazy" className="w-full h-64 object-cover"/>
          <div className="p-4"><h2 className="text-lg font-bold">{image.title}</h2><p className="text-slate-600">{image.category}</p></div>
        </article>)}
      </div>
    </div>
  </section>;
}
