import { useState } from "react";
import Turnstile, { turnstileEnabled } from "./Turnstile";
import bgImage from "../assets/contact-background.webp";
import { apiRequest } from "../api/http";
import PrivacyNotice from "./PrivacyNotice";

const services = [
  "Pediatric Physiotherapy",
  "Occupational Therapy",
  "Speech Therapy",
  "DMI Therapy",
  "Special Education",
  "Sensory Integration Therapy",
  "Behavior Therapy",
];

export default function ContactForm() {
  const [service, setService] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [website, setWebsite] = useState("");
  const [consent, setConsent] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitState, setSubmitState] = useState("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState("loading");
    setFeedback("");

    try {
      const data = await apiRequest("/contacts", {
        method: "POST",
        body: JSON.stringify({ name, phone, email, service, message, consent, turnstileToken, website }),
      });

      setConsent(false);
      setName("");
      setPhone("");
      setEmail("");
      setService("");
      setMessage("");
      setSubmitState("success");
      setFeedback(data.message || "Message submitted. Our team will contact you soon.");
    } catch (error) {
      setSubmitState("error");
      setFeedback(error.message || "Failed to send message");
    } finally { setResetKey(v => v + 1); }
  };

  return (
    <section
      className="relative min-h-screen flex items-center bg-cover bg-center"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="absolute inset-0 bg-black/75"></div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 w-full grid md:grid-cols-2 gap-10 md:gap-16 items-center">
        <div className="text-white">
          <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
            Early Support Can <br /> Make a Big Difference.
          </h2>

          <p className="text-gray-300 text-lg leading-relaxed">
            Our experts guide you with the right therapy programs for your
            child's physical, emotional and cognitive development.
          </p>
        </div>

        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="relative">
            <input
              id="contact-name" type="text" maxLength={100}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="peer w-full bg-transparent border-b-2 border-gray-400 text-white py-3 focus:outline-none focus:border-blue-500"
            />

            <label htmlFor="contact-name" className="absolute left-0 top-3 text-gray-400 transition-all peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blue-400 peer-valid:-top-3 peer-valid:text-sm">
              Your Name
            </label>
          </div>

          <div className="relative">
            <input
              id="contact-phone" type="tel" maxLength={25}
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="peer w-full bg-transparent border-b-2 border-gray-400 text-white py-3 focus:outline-none focus:border-blue-500"
            />

            <label htmlFor="contact-phone" className="absolute left-0 top-3 text-gray-400 transition-all peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blue-400 peer-valid:-top-3 peer-valid:text-sm">
              Phone Number
            </label>
          </div>

          <div className="relative">
            <input
              id="contact-email" type="email" maxLength={254}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="peer w-full bg-transparent border-b-2 border-gray-400 text-white py-3 focus:outline-none focus:border-blue-500"
            />

            <label htmlFor="contact-email" className="absolute left-0 top-3 text-gray-400 transition-all peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blue-400 peer-valid:-top-3 peer-valid:text-sm">
              Email Address
            </label>
          </div>

          <label className="block text-white">
            <span className="sr-only">Select service</span>
            <select value={service} onChange={event => setService(event.target.value)} className="w-full bg-slate-900 border-b-2 border-gray-400 py-3 text-white">
              <option value="">Select service (optional)</option>
              {services.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>

          <div className="relative">
            <textarea
              id="contact-message" rows="4" maxLength={1500}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="peer w-full bg-transparent border-b-2 border-gray-400 text-white py-3 focus:outline-none focus:border-blue-500 resize-none"
            ></textarea>

            <label htmlFor="contact-message" className="absolute left-0 top-3 text-gray-400 transition-all peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blue-400 peer-valid:-top-3 peer-valid:text-sm">
              Your Message
            </label>
          </div>

          <div hidden><input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} /></div>
          <Turnstile action="contact" onToken={setTurnstileToken} resetKey={resetKey} />
          <PrivacyNotice checked={consent} onChange={setConsent} dark />
          {feedback && (
            <p role="status" className={submitState === "error" ? "text-red-300" : "text-green-300"}>
              {feedback}
            </p>
          )}

          <button
            type="submit"
            disabled={submitState === "loading" || (turnstileEnabled && !turnstileToken)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 font-semibold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitState === "loading" ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </section>
  );
}