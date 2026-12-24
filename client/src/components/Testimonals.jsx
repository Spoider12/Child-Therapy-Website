import { useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaExternalLinkAlt, FaStar } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { apiRequest } from "../api/http";

const DEFAULT_GOOGLE_MAPS_URL = "https://maps.app.goo.gl/Agmg7MwYb7p7xfG48";

const gmbReviews = [
  {
    id: "gmb-ginny-jain",
    name: "Ginny Jain",
    time: "5 months ago",
    rating: 5,
    source: "google",
    authorUrl: DEFAULT_GOOGLE_MAPS_URL,
    text: "My son had been referred by Dr. Nagresh to Dr Akshay for physiotherapy. In the first visit itself I knew this place would help my son. He has been so patient and motivating during our journey. It's a long road a head but with Dr. Akshay's help we would be able to travel it. He is in Noida. So if you are searching for a pediatric physiotherapist he is the one.",
  },
  {
    id: "gmb-manu-jain",
    name: "Manu Jain",
    time: "Edited 5 months ago",
    rating: 5,
    source: "google",
    authorUrl: DEFAULT_GOOGLE_MAPS_URL,
    text: `When our son was diagnosed with left-side hemiplegia, our family went through a very difficult and emotional phase. As parents, it was heartbreaking to see our little child struggle, and we were constantly worried about his development, movement, and future milestones. Since he is now 2 years old, we wanted to make sure he received the right support, guidance, and therapy at the right time. That is when we came across Active Learning Child Development Center, and it has truly made a positive difference in our journey.

The team at Active Learning Child Development Center has been extremely supportive, patient, and knowledgeable. They understood our concerns as parents and guided us with a lot of care and compassion. What we appreciated the most was that they did not just focus on therapy sessions, but also helped us understand our child’s developmental needs, what activities we could do at home, and how we could support him in everyday routines. Their approach gave us confidence and helped reduce a lot of our anxiety.

Over time, we have seen encouraging progress in our son. His movement, balance, and overall confidence have improved, and we can see that he is responding well to the therapy and structured activities. The therapists handle children with kindness and patience, which makes a big difference, especially for parents who are already emotionally overwhelmed. Every small improvement feels like a big achievement for us, and Active Learning Child Development Center has played an important role in that progress.

We are still continuing this journey, but we feel much more hopeful and positive now. I would sincerely recommend Active Learning Child Development Center to any parent whose child needs early intervention, physiotherapy, occupational therapy, or developmental support. Please do not wait if you feel your child needs help. With the right guidance, patience, and consistent effort, children can improve a lot. We are truly grateful to the entire team for their support, and the way they are caring for children.`,
  },
  {
    id: "gmb-girish-advani",
    name: "Girish Advani",
    time: "7 months ago",
    rating: 5,
    source: "google",
    authorUrl: DEFAULT_GOOGLE_MAPS_URL,
    text: `I travelled from Kanpur to Noida for my son Ekagra’s therapy, and meeting Akshay sir has been truly life-changing.

Ekagra was a bottom shuffler for 6 years, and despite trying different therapies, we didn’t see the progress we hoped for. But within just 3 months of starting with Akshay sir, he began crawling — and now he has even started walking with just finger support.

What truly sets Akshay sir apart is how he connects with and understands each child so deeply. His approach is patient, personalized, and result-oriented.

I highly recommend him — he is truly one of the best pediatric physiotherapists in Noida.`,
  },
  {
    id: "gmb-nikunj-bansal",
    name: "Nikunj Bansal",
    time: "Edited 8 months ago",
    rating: 5,
    source: "google",
    authorUrl: DEFAULT_GOOGLE_MAPS_URL,
    text: `It has been a truly wonderful experience working with Dr. Akshay (Paediatric Physiotherapist at Active Learning Child Development Centre). Our journey with him began about 2.5 years ago, when our child had very limited developmental milestones such as neck holding and sitting, even after nearly 3 years of continuous therapy at various centres across Noida and Delhi.

However, within a short span of starting therapy with Dr. Akshay, we began to notice visible and encouraging improvements. Our child gradually achieved important milestones like crawling, transitioning from lying to sitting, standing, and eventually walking.

What truly sets Dr. Chandra apart is the strong emphasis on transitional movements—the critical connecting phases between milestones. This approach significantly boosted our child’s confidence and ability to perform movements more independently and effectively.

Beyond physical development, Dr. Chandra also guided us in areas like learning, daily living activities (ADLs), and overall developmental support, which made a meaningful difference in our child’s progress.

Based on our experience, I highly recommend Dr. Akshay to parents of children with developmental delays, cerebral palsy, or other neurological conditions. His expertise, dedication, and holistic approach make him an exceptional therapist.`,
  },
  {
    id: "gmb-sachin-singh",
    name: "sachin singh",
    time: "9 months ago",
    rating: 5,
    source: "google",
    authorUrl: DEFAULT_GOOGLE_MAPS_URL,
    text: "We are beyond grateful for dr. Akshay sir ! Their patience, compassion, and genuine care for children are unmatched. Our kids diagnosed with spastic muscles tone and delay milestone.They’ve created such a safe and nurturing environment for our child,and we’ve seen incredible progress thanks to their expertise. It’s clear they truly love what they do, and it shows in every session. And pinki mam, she also a good & experienced therapist, she helped very much to our kids.. we thank them for positive impact. This Therapy centre is awesome.",
  },
];

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "P";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Testimonials() {
  const [reviews, setReviews] = useState(gmbReviews);
  const [summary, setSummary] = useState({
    rating: 5,
    totalReviews: 66,
    googleMapsUrl: DEFAULT_GOOGLE_MAPS_URL,
    isLiveGoogle: false,
  });
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let ignore = false;

    apiRequest("/testimonials")
      .then((data) => {
        if (ignore || !data) return;
        const incoming = Array.isArray(data.reviews) ? data.reviews : [];
        if (incoming.length > 0) {
          setReviews(incoming);
          setIndex(0);
        }
        setSummary((prev) => ({
          rating: data.rating || prev.rating,
          totalReviews: data.totalReviews || prev.totalReviews,
          googleMapsUrl: data.googleMapsUrl || prev.googleMapsUrl,
          isLiveGoogle: Boolean(data.configured),
        }));
      })
      .catch(() => {
        // Use imported GMB reviews when backend API is offline
      });

    return () => {
      ignore = true;
    };
  }, []);

  const current = reviews[index] || reviews[0];
  const fullText = current?.text || "";
  const isLong = fullText.length > 220;
  const displayedText =
    isLong && !expanded ? `${fullText.slice(0, 220).trimEnd()}...` : fullText;

  const nextSlide = () => {
    setExpanded(false);
    setIndex((prev) => (prev + 1) % reviews.length);
  };

  const prevSlide = () => {
    setExpanded(false);
    setIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const ratingLabel = Number(summary.rating || 5).toFixed(1);
  const countLabel = `${summary.totalReviews || 66} Google reviews`;

  return (
    <section
      id="testimonials"
      className="bg-gradient-to-br from-slate-900 via-[#151b26] to-slate-950 text-white py-20 px-4 sm:px-6"
    >
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        {/* LEFT SIDE */}
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 mb-5">
            <FcGoogle size={16} />
            <span>
              {summary.isLiveGoogle
                ? "Live Google Business Reviews"
                : "Verified on Google Business Profile"}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
            Why parents trust <br />
            Active Learning Child <br />
            Development Centre
          </h2>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar key={star} className="w-5 h-5" />
              ))}
            </div>
            <p className="text-base sm:text-lg text-slate-300">
              <span className="text-white font-bold">{ratingLabel}</span> / 5 from{" "}
              <span className="text-amber-400 font-semibold">{countLabel}</span>
            </p>
          </div>

          {/* Initials / Verified Reviewer Badges */}
          <div className="flex items-center gap-3 mt-6">
            <div className="flex -space-x-2.5">
              {reviews.slice(0, 5).map((item, i) => (
                <div
                  key={item.id || `${item.name}-${i}`}
                  title={item.name}
                  className="w-10 h-10 rounded-full border-2 border-slate-900 bg-blue-600 text-white text-xs font-bold flex items-center justify-center overflow-hidden"
                >
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(item.name)
                  )}
                </div>
              ))}
            </div>
            <span className="text-sm text-slate-300">
              Real feedback from families in Noida
            </span>
          </div>

          {/* Direct GMB Link */}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={summary.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 transition shadow-sm"
            >
              <FcGoogle size={18} />
              <span>View All {summary.totalReviews || 66} Reviews on Google</span>
              <FaExternalLinkAlt className="w-3 h-3 text-slate-500" />
            </a>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="relative px-2 sm:px-6">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous review"
            className="absolute left-0 sm:-left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg hover:bg-slate-100 transition"
          >
            <FaChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next review"
            className="absolute right-0 sm:-right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg hover:bg-slate-100 transition"
          >
            <FaChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* Review Card */}
          <div className="border border-white/10 p-6 sm:p-8 rounded-2xl bg-white/5 backdrop-blur-sm shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center overflow-hidden shrink-0">
                  {current?.photoUrl ? (
                    <img
                      src={current.photoUrl}
                      alt={current.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(current?.name)
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">
                    {current?.name}
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    {current?.time || "Google Review"}
                  </p>
                </div>
              </div>

              <a
                href={current?.authorUrl || summary.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Verify review on Google Maps"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 transition shrink-0"
              >
                <FcGoogle size={15} />
                <span>{current?.source === "google" ? "Google" : "Clinic"}</span>
              </a>
            </div>

            <div className="flex items-center gap-1 mt-5 text-amber-400">
              {Array.from({ length: Number(current?.rating || 5) }).map((_, idx) => (
                <FaStar key={idx} className="w-4 h-4" />
              ))}
            </div>

            <p className="mt-4 text-slate-200 leading-relaxed text-sm sm:text-base whitespace-pre-line">
              &ldquo;{displayedText}&rdquo;
            </p>

            {isLong && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="mt-3 text-sm font-semibold text-blue-400 hover:text-blue-300 transition"
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            )}
          </div>

          {/* Dots */}
          <div className="flex justify-center mt-6 gap-2">
            {reviews.map((item, i) => (
              <button
                key={item.id || i}
                type="button"
                aria-label={`Show review ${i + 1}`}
                onClick={() => {
                  setExpanded(false);
                  setIndex(i);
                }}
                className={`h-2.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-white" : "w-2.5 bg-slate-600 hover:bg-slate-500"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
