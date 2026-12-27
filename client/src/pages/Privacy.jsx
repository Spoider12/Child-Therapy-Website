import { Link } from 'react-router-dom';
export default function Privacy() {
  return <section className="max-w-3xl mx-auto px-6 py-16 text-slate-800 space-y-6">
    <h1 className="text-4xl font-bold">Privacy information</h1>
    <p>Active Learning Child Development Centre uses this website to receive and respond to enquiries and appointment requests.</p>
    <h2 className="text-xl font-semibold">Information you provide</h2>
    <p>The forms request contact details and, for appointments, basic information about the child and preferred therapy and date. Please only provide information needed to arrange an appointment. A parent or authorized guardian should submit a child's details.</p>
    <h2 className="text-xl font-semibold">How information is used</h2>
    <p>Submitted details are stored for review by authorized clinic staff so they can respond to your enquiry or arrange an appointment. This website is not a medical-record submission portal. Do not upload or enter medical reports or other unnecessary sensitive information.</p>
    <h2 className="text-xl font-semibold">External services</h2>
    <p>Map, review and external booking links may open services operated by other providers, which have their own privacy policies.</p>
    <h2 className="text-xl font-semibold">Questions about your information</h2>
    <p>Contact the clinic to ask how your details are handled, or to request correction or deletion. <Link className="text-blue-700 underline" to="/contact">Contact the clinic.</Link></p>
  </section>;
}
