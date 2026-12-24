import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Activity,
  Bone,
  Brain,
  Calendar,
  ChevronDown,
  Hand,
  Menu,
  MessageCircle,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import {
  FaGoogle,
  FaInstagram,
  FaLinkedin,
  FaPhoneAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { conditionCategories } from "../data/conditionsData";

const serviceGroups = [
  {
    heading: "Core Therapies",
    items: [
      { label: "Paediatric Physiotherapy", slug: "paediatric-physiotherapy" },
      { label: "Occupational Therapy", slug: "occupational-therapy" },
      { label: "Speech Therapy", slug: "Speech-Therapy" },
      { label: "Special Education", slug: "Special-Education" },
    ],
  },
  {
    heading: "Specialized Programs",
    items: [
      { label: "Early Intervention (0–6 Yrs)", slug: "Early-Intervention" },
      { label: "DMI Therapy", slug: "dmi-therapy" },
      { label: "Cerebral Palsy Rehab", slug: "cerebral-palsy-rehabilitation" },
      { label: "Gait Training", slug: "gait-training-for-children" },
      { label: "Hand Function & Fine Motor", slug: "Hand-Function" },
    ],
  },
];

const conditionIcons = {
  neurological: Brain,
  "motor-balance": Activity,
  "hand-sensory": Hand,
  "attention-behavior": Sparkles,
  "speech-feeding": MessageCircle,
  orthopedic: Bone,
};

const navLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services", dropdown: "services" },
  {
    label: "Conditions",
    fullLabel: "Conditions We Treat",
    to: "/conditions",
    dropdown: "conditions",
  },
  { label: "Gallery", to: "/gallery" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

const socialLinks = [
  {
    label: "Call Active Learning CDC",
    href: "tel:+917827068869",
    icon: FaPhoneAlt,
    hoverClass: "hover:text-emerald-600 hover:bg-emerald-50",
  },
  {
    label: "Chat on WhatsApp",
    href: "https://wa.me/917827068869",
    icon: FaWhatsapp,
    external: true,
    hoverClass: "hover:text-emerald-600 hover:bg-emerald-50",
  },
  {
    label: "View on Google Maps",
    href: "https://maps.app.goo.gl/Agmg7MwYb7p7xfG48",
    icon: FaGoogle,
    external: true,
    hoverClass: "hover:text-blue-600 hover:bg-blue-50",
  },
  {
    label: "Follow on Instagram",
    href: "https://www.instagram.com/drchandrapt",
    icon: FaInstagram,
    external: true,
    hoverClass: "hover:text-pink-600 hover:bg-pink-50",
  },
  {
    label: "Connect on LinkedIn",
    href: "https://www.linkedin.com/in/akshay-raj-chandra-b62707ab",
    icon: FaLinkedin,
    external: true,
    hoverClass: "hover:text-sky-700 hover:bg-sky-50",
  },
];

export default function Header() {
  const location = useLocation();
  const navRef = useRef(null);
  const openedByHoverRef = useRef(null);

  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const isServicesActive = location.pathname.startsWith("/services");
  const isConditionsActive = location.pathname.startsWith("/conditions");

  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleDropdownEnter = (key) => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      if (openDropdown !== key) openedByHoverRef.current = key;
      setOpenDropdown(key);
    }
  };

  const handleDropdownLeave = (key) => {
    if (openedByHoverRef.current === key) openedByHoverRef.current = null;
    setOpenDropdown((curr) => (curr === key ? null : curr));
  };

  const handleDropdownClick = (key) => {
    if (openedByHoverRef.current === key) {
      openedByHoverRef.current = null;
      setOpenDropdown(key);
      return;
    }
    setOpenDropdown((curr) => (curr === key ? null : key));
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm"
          : "bg-white/95 backdrop-blur-sm border-b border-slate-200/70"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[76px] flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <div className="w-11 h-11 rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs overflow-hidden shrink-0">
            <img
              src="/newLogo.png"
              alt="Active Learning Child Development Centre logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="leading-tight">
            <span className="block text-base sm:text-lg font-bold tracking-tight text-slate-900 group-hover:text-blue-700 transition-colors whitespace-nowrap">
              Active Learning
            </span>
            <span className="block text-[10px] sm:text-[11px] font-medium text-slate-500 tracking-wide uppercase whitespace-nowrap">
              Child Development Centre
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1"
        >
          {navLinks.map((item) => {
            if (item.dropdown === "services") {
              const isOpen = openDropdown === "services";
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => handleDropdownEnter("services")}
                  onMouseLeave={() => handleDropdownLeave("services")}
                >
                  <button
                    type="button"
                    onClick={() => handleDropdownClick("services")}
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    aria-controls="desktop-services-menu"
                    className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isServicesActive || isOpen
                        ? "text-blue-700 bg-blue-50"
                        : "text-slate-700 hover:text-blue-700 hover:bg-slate-100/80"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id="desktop-services-menu"
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[560px] max-w-[calc(100vw-2rem)] z-50"
                    >
                      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6">
                        <div className="grid grid-cols-2 gap-6">
                          {serviceGroups.map((group) => (
                            <div key={group.heading}>
                              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-3">
                                {group.heading}
                              </p>
                              <ul className="space-y-1">
                                {group.items.map((service) => (
                                  <li key={service.slug}>
                                    <Link
                                      to={`/services/${service.slug}`}
                                      onClick={() => setOpenDropdown(null)}
                                      className="block px-2.5 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                                    >
                                      {service.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-500">
                            Not sure which therapy fits best?
                          </span>
                          <Link
                            to="/services"
                            onClick={() => setOpenDropdown(null)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                          >
                            View All Services →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (item.dropdown === "conditions") {
              const isOpen = openDropdown === "conditions";
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => handleDropdownEnter("conditions")}
                  onMouseLeave={() => handleDropdownLeave("conditions")}
                >
                  <button
                    type="button"
                    onClick={() => handleDropdownClick("conditions")}
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    aria-controls="desktop-conditions-menu"
                    className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isConditionsActive || isOpen
                        ? "text-blue-700 bg-blue-50"
                        : "text-slate-700 hover:text-blue-700 hover:bg-slate-100/80"
                    }`}
                  >
                    <span className="hidden xl:inline">{item.fullLabel}</span>
                    <span className="xl:hidden">{item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id="desktop-conditions-menu"
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[640px] max-w-[calc(100vw-2rem)] z-50"
                    >
                      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              Conditions We Treat
                            </p>
                            <p className="text-xs text-slate-500">
                              Specialized pediatric &amp; developmental care
                            </p>
                          </div>
                          <Link
                            to="/conditions"
                            onClick={() => setOpenDropdown(null)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                          >
                            View All Conditions →
                          </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          {conditionCategories.map((cat) => {
                            const Icon = conditionIcons[cat.id] || Activity;
                            return (
                              <Link
                                key={cat.id}
                                to={`/conditions#${cat.id}`}
                                onClick={() => setOpenDropdown(null)}
                                className="flex items-start gap-3 p-3 rounded-xl border border-transparent hover:border-blue-100 hover:bg-blue-50/70 transition-colors group"
                              >
                                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 truncate">
                                      {cat.shortTitle}
                                    </span>
                                    <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                                      {cat.items.length}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                    {cat.summary}
                                  </p>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `px-2.5 xl:px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isActive
                      ? "text-blue-700 bg-blue-50"
                      : "text-slate-700 hover:text-blue-700 hover:bg-slate-100/80"
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <a
            href="tel:+917827068869"
            aria-label="Call +91 78270 68869"
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors whitespace-nowrap"
          >
            <Phone className="w-4 h-4 text-emerald-600" />
            <span>+91 78270 68869</span>
          </a>

          <a
            href="https://wa.me/917827068869"
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 transition-colors"
          >
            <FaWhatsapp className="w-4 h-4" />
          </a>

          <Link
            to="/appointment"
            className="inline-flex items-center gap-2 px-3.5 xl:px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Appointment</span>
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            to="/appointment"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-xl max-h-[calc(100dvh-76px)] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="px-4 py-4 space-y-1">
            {navLinks.map((item) => {
              if (item.dropdown === "services") {
                const expanded = mobileAccordion === "services";
                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-100 bg-slate-50/70"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMobileAccordion((prev) =>
                          prev === "services" ? null : "services"
                        )
                      }
                      aria-expanded={expanded}
                      className={`w-full flex items-center justify-between px-3.5 py-3 text-left text-base font-semibold rounded-xl ${
                        isServicesActive ? "text-blue-700" : "text-slate-800"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {expanded && (
                      <div className="px-3.5 pb-3 space-y-3">
                        {serviceGroups.map((group) => (
                          <div key={group.heading}>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1.5">
                              {group.heading}
                            </p>
                            <div className="space-y-1">
                              {group.items.map((service) => (
                                <Link
                                  key={service.slug}
                                  to={`/services/${service.slug}`}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="block py-1.5 px-2 rounded-lg text-sm font-medium text-slate-700 hover:text-blue-700 hover:bg-white transition-colors"
                                >
                                  {service.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                        <Link
                          to="/services"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block pt-2 border-t border-slate-200 text-sm font-semibold text-blue-600"
                        >
                          View All Services →
                        </Link>
                      </div>
                    )}
                  </div>
                );
              }

              if (item.dropdown === "conditions") {
                const expanded = mobileAccordion === "conditions";
                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-100 bg-slate-50/70"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMobileAccordion((prev) =>
                          prev === "conditions" ? null : "conditions"
                        )
                      }
                      aria-expanded={expanded}
                      className={`w-full flex items-center justify-between px-3.5 py-3 text-left text-base font-semibold rounded-xl ${
                        isConditionsActive ? "text-blue-700" : "text-slate-800"
                      }`}
                    >
                      <span>{item.fullLabel}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {expanded && (
                      <div className="px-3.5 pb-3 space-y-1">
                        {conditionCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/conditions#${cat.id}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between py-2 px-2.5 rounded-lg text-sm font-medium text-slate-700 hover:text-blue-700 hover:bg-white transition-colors"
                          >
                            <span>{cat.shortTitle}</span>
                            <span className="text-xs font-semibold text-slate-500">
                              {cat.items.length}
                            </span>
                          </Link>
                        ))}
                        <Link
                          to="/conditions"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block pt-2 border-t border-slate-200 text-sm font-semibold text-blue-600"
                        >
                          View All Conditions →
                        </Link>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-3.5 py-3 rounded-xl text-base font-semibold transition-colors ${
                      isActive
                        ? "text-blue-700 bg-blue-50"
                        : "text-slate-800 hover:bg-slate-50"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              );
            })}

            <div className="pt-3 mt-3 border-t border-slate-200 space-y-3">
              <Link
                to="/appointment"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </Link>

              <div className="flex items-center justify-center gap-3 pt-1">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target={social.external ? "_blank" : undefined}
                      rel={social.external ? "noreferrer" : undefined}
                      aria-label={social.label}
                      className={`w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 transition-colors ${social.hoverClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
