import { useState } from 'react';
import Turnstile, { turnstileEnabled } from "../components/Turnstile";
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/http';
import PrivacyNotice from '../components/PrivacyNotice';

const therapies = [
  'Pediatric Physiotherapy',
  'Occupational Therapy',
  'Speech Therapy',
  'DMI Therapy',
  'Special Education',
  'Sensory Integration Therapy',
  'Behavior Therapy',
];

export default function Appointment() {
  const [query] = useSearchParams();
  const visit = ['clinic','home'].includes(query.get('visit')) ? query.get('visit') : 'unspecified';
  const [form, setForm] = useState({
    visitType: visit,
    patientName: '',
    parentName: '',
    age: '',
    phone: '',
    email: '',
    therapy: therapies[0],
    preferredDate: '',
  });
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [website, setWebsite] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify({ ...form, consent, turnstileToken, website }),
      });
      setConsent(false);
      setStatus('success');
      setMessage('Appointment request submitted. Our team will contact you soon.');
      setForm({ visitType: visit, patientName: '', parentName: '', age: '', phone: '', email: '', therapy: therapies[0], preferredDate: '' });
    } catch (error) {
      setStatus('error');
      setMessage(error.message);
    } finally { setResetKey(v => v + 1); }
  };

  return (
    <section className="px-6 py-16 min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-10 items-start">
        <div>
          <p className="text-blue-600 font-semibold uppercase tracking-wide text-sm">Book a visit</p>
          <h1 className="text-4xl font-bold text-slate-900 mt-2">Appointment</h1>
          <p className="text-slate-600 mt-4 leading-relaxed">Tell us a little about your child and your preferred date. Our team will contact you to discuss availability.</p>
        </div>

        <form onSubmit={submit} className="bg-white border border-slate-200 rounded-lg p-6 grid md:grid-cols-2 gap-4 shadow-sm">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Child’s first name<input name="patientName" maxLength={80} value={form.patientName} onChange={update} required className="border border-slate-300 rounded-lg px-3 py-3" /></label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Parent name<input name="parentName" maxLength={100} value={form.parentName} onChange={update} required className="border border-slate-300 rounded-lg px-3 py-3" /></label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Age<input name="age" type="number" min="0" max="120" value={form.age} onChange={update} required className="border border-slate-300 rounded-lg px-3 py-3" /></label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Phone<input name="phone" type="tel" maxLength={25} value={form.phone} onChange={update} required className="border border-slate-300 rounded-lg px-3 py-3" /></label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Email<input name="email" type="email" maxLength={254} value={form.email} onChange={update} required className="border border-slate-300 rounded-lg px-3 py-3" /></label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Preferred date<input name="preferredDate" type="date" min={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })} value={form.preferredDate} onChange={update} required className="border border-slate-300 rounded-lg px-3 py-3" /></label>
          <label className="md:col-span-2 grid gap-2 text-sm font-semibold text-slate-700">Therapy<select name="therapy" value={form.therapy} onChange={update} className="border border-slate-300 rounded-lg px-3 py-3">{therapies.map((therapy) => <option key={therapy}>{therapy}</option>)}</select></label>
          <label className="md:col-span-2 grid gap-2 text-sm font-semibold text-slate-700">Preferred visit type<select name="visitType" value={form.visitType} onChange={update} className="border border-slate-300 rounded-lg px-3 py-3"><option value="unspecified">Discuss with us</option><option value="clinic">At the clinic</option><option value="home">At home</option></select></label>
          <div hidden><input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} /></div>
          <div className="md:col-span-2"><Turnstile action="appointment" onToken={setTurnstileToken} resetKey={resetKey}/></div>
          <div className="md:col-span-2"><PrivacyNotice checked={consent} onChange={setConsent} appointment /></div>
          {message && <p role="status" className={`md:col-span-2 ${status === 'error' ? 'text-red-600' : 'text-green-700'}`}>{message}</p>}
          <button disabled={status === 'loading' || (turnstileEnabled && !turnstileToken)} className="md:col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition">{status === 'loading' ? 'Submitting...' : 'Submit Appointment'}</button>
        </form>
      </div>
    </section>
  );
}
