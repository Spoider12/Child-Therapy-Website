import { Link } from 'react-router-dom';

export default function PrivacyNotice({ checked, onChange, appointment = false, dark = false }) {
  return (
    <div className={`space-y-2 text-sm ${dark ? 'text-white' : 'text-slate-700'}`}>
      <label className="flex gap-3 items-start">
        <input type="checkbox" required checked={checked} onChange={event => onChange(event.target.checked)} className="mt-1 shrink-0" />
        <span>{appointment ? 'I am the child’s parent or authorized guardian and agree to the clinic using these details to arrange care.' : 'I agree to the clinic using my contact details to respond to this enquiry.'}</span>
      </label>
      <p>Please do not include medical records or detailed health histories. <Link to="/privacy" className="underline font-semibold">Privacy information</Link>.</p>
    </div>
  );
}
