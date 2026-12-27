import { useEffect, useState } from 'react';
import { apiRequest } from '../api/http';
import { FaStar } from 'react-icons/fa';
const maps = 'https://maps.app.goo.gl/Agmg7MwYb7p7xfG48';

export default function Testimonials() {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    let active = true;
    apiRequest('/testimonials').then(data => {
      if (active) setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  return <section id="testimonials" className="bg-slate-900 py-20 px-6 text-white">
    <div className="max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold">What families say</h2>
      <p className="mt-3 text-slate-300">Read genuine feedback from families and learn more about our centre.</p>
      {reviews.length > 0 && <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {reviews.slice(0, 6).map(item => <article key={item.id} className="bg-slate-800 rounded-2xl p-5">
          <div className="flex gap-1 text-amber-400" aria-label={item.rating + ' out of 5 stars'}>{Array.from({length: Math.max(0, Math.min(5, Number(item.rating) || 0))}, (_, i) => <FaStar key={i}/>)}</div>
          <p className="mt-3 whitespace-pre-wrap break-words">{item.text}</p>
          <p className="mt-4 text-sm font-semibold">{item.name}</p>
          {item.source === 'google' && <p className="text-xs text-slate-300">Google review</p>}
        </article>)}
      </div>}
      <a className="inline-block mt-6 rounded-lg bg-white text-slate-900 px-5 py-3 font-semibold" href={maps} target="_blank" rel="noopener noreferrer">Read reviews on Google Maps</a>
    </div>
  </section>;
}
