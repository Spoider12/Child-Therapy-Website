import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import {
  FaInstagram,
  FaWhatsapp,
  FaLinkedin,
  FaGoogle,
  FaPhoneAlt,
} from "react-icons/fa";

export default function Header() {
  const navigate = useNavigate();
  const dropdownRef = useRef();

  const [active, setActive] = useState("Home");
  const [showServices, setShowServices] = useState(false);
  const [mobileSubMenu, setMobileSubMenu] = useState(null);

  const [mobileServices, setMobileServices] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  const menuItems = [
    "Home",
    "About Us",
    "Services",
    "Conditon We Treat",
    "Contact Us",
    "Blog",
    "Gallery",
    "Success Stories",
    
    
  ];

  /* ================= SCROLL HIDE HEADER ================= */
  useEffect(() => {
  let lastScrollY = window.scrollY;

  const handleScroll = () => {
    if (mobileMenu) {
      setShowHeader(true);
      return;
    }

    const currentScrollY = window.scrollY;

    // Always show at top
    if (currentScrollY < 60) {
      setShowHeader(true);
    } 
    // Scroll down → hide
    else if (currentScrollY > lastScrollY) {
      setShowHeader(false);
    } 
    // Scroll up → show
    else {
      setShowHeader(true);
    }

    lastScrollY = currentScrollY;
  };

  window.addEventListener("scroll", handleScroll);

  return () => window.removeEventListener("scroll", handleScroll);
}, [mobileMenu]);
  /* ================= CLOSE DROPDOWN WHEN CLICK OUTSIDE ================= */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowServices(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= NAVIGATION ================= */
  const handleNavigation = (item) => {
    setActive(item);

    if (item === "Services") {
      const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      setShowServices((isOpen) => supportsHover || !isOpen);
      return;
    }

    setShowServices(false);
    setMobileMenu(false);

    if (item === "Home") navigate("/");
    if (item === "About Us") navigate("/about");
    if (item === "Why Choose Us") {
      navigate("/");
      setTimeout(() => {
        document
          .getElementById("why-choose-us")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
      return;
    }
    if (item === "Contact Us") navigate("/contact");
    if (item === "Gallery") navigate("/gallery");
    if (item === "Blog") navigate("/blog");
    if (item === "Conditon We Treat") navigate("/conditions");
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-transform duration-300 ${
        showHeader ? "translate-y-0" : "-translate-y-full"
      }`}
      style={{
        background:
          "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('/NavBackground.png') center/cover",
      }}
    >
      <div className="site-header-inner max-w-7xl mx-auto px-6 flex items-center justify-between py-4">
        {/* LOGO */}
        <img
          src="/NewLogo2.png"
          alt="Logo"
          className="site-logo h-14 md:h-20 object-contain cursor-pointer"
          onClick={() => navigate("/")}
        />

        {/* ================= DESKTOP MENU ================= */}
        <nav
          ref={dropdownRef}
          className="site-desktop-nav hidden items-center gap-10 relative"
        >
          {menuItems.map((item) => (
            <div
              key={item}
              className={`relative ${item === "Services" ? "site-service-item" : ""}`}
              onMouseEnter={() => {
                if (item === "Services" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
                  setShowServices(true);
                }
              }}
              onMouseLeave={() => {
                if (item === "Services") setShowServices(false);
              }}
            >
              <button
                onClick={() => handleNavigation(item)}
                aria-haspopup={item === "Services" ? "true" : undefined}
                aria-expanded={item === "Services" ? showServices : undefined}
                aria-controls={item === "Services" ? "desktop-services-menu" : undefined}
                className={`text-sm font-medium ${
                  active === item ? "text-white" : "text-gray-300"
                } hover:text-white transition-colors`}
              >
                {item}
              </button>

              {/* ===== DESKTOP SERVICES DROPDOWN ===== */}
              {item === "Services" && showServices && (
                <div id="desktop-services-menu" className="absolute left-1/2 -translate-x-1/2
                                w-[750px] bg-white text-black site-services-menu
                                rounded-2xl shadow-2xl p-10 
                                grid grid-cols-3 gap-10">
                  
                  {/* Therapies */}
                  <div>
                    <h3 className="text-blue-600 font-semibold mb-4 text-lg">
                      Therapies
                    </h3>
                    <ul className="space-y-3 text-gray-700">
                      <li>
                        <a href="/services/occupational-therapy" className="hover:text-blue-600 transition">  
                        Occupational Therapy</a>
                      </li>
                      <li >
                        <a href="/services/paediatric-physiotherapy" className="hover:text-blue-600 transition">
                          Paediatric Physiotherapy
                        </a>
                      </li>
                      <li className="hover:text-blue-600 cursor-pointer">Special Education Therapy</li>
                      <li className="hover:text-blue-600 cursor-pointer">Speech & Language Therapy</li>
                    </ul>
                  </div>

                  {/* Programs */}
                  <div>
                    <h3 className="text-blue-600 font-semibold mb-4 text-lg">
                      Programs
                    </h3>
                    <ul className="space-y-3 text-gray-700">
                      <li className="hover:text-blue-600 cursor-pointer">Early Intervention</li>
                      <li className="hover:text-blue-600 cursor-pointer">Sensory Integration</li>
                      <li className="hover:text-blue-600 cursor-pointer">Special Education</li>
                      <li className="hover:text-blue-600 cursor-pointer">Parent Training</li>
                      <li className="hover:text-blue-600 cursor-pointer">Developmental Delay Therapy</li>
                      <li className="hover:text-blue-600 cursor-pointer">Speech Therapy</li>
                      <li className="hover:text-blue-600 cursor-pointer">Neuro Developmental Therapy</li>
                      <li className="hover:text-blue-600 cursor-pointer">Home Access Program</li>
                    </ul>
                  </div>

                  {/* Support */}
                  <div>
                    <h3 className="text-blue-600 font-semibold mb-4 text-lg">
                      Support
                    </h3>
                    <ul className="space-y-3 text-gray-700">
                      <li className="hover:text-blue-600 cursor-pointer">Assessment</li>
                      <li className="hover:text-blue-600 cursor-pointer">Counselling</li>
                      <li className="hover:text-blue-600 cursor-pointer">Group Therapy</li>
                      <li className="hover:text-blue-600 cursor-pointer">Tele Therapy</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* ================= DESKTOP ICONS ================= */}
        <div className="site-desktop-social hidden items-center gap-4 text-gray-300 text-lg">
          <a href="tel:+917827068869"><FaPhoneAlt /></a>
          <a href="https://wa.me/917827068869" target="_blank" rel="noreferrer"><FaWhatsapp /></a>
          <a href="https://maps.app.goo.gl/MDCF7pGss8hTgKH7A" target="_blank" rel="noreferrer"><FaGoogle /></a>
          <a href="https://www.instagram.com/drchandrapt" target="_blank" rel="noreferrer"><FaInstagram /></a>
          <a href="https://www.linkedin.com/in/akshay-raj-chandra-b62707ab" target="_blank" rel="noreferrer"><FaLinkedin /></a>
        </div>

        {/* ================= MOBILE BUTTON ================= */}
        <div className="site-menu-toggle md:hidden text-white text-2xl">
          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label={mobileMenu ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* ================= MOBILE MENU ================= */}
      {mobileMenu && (
        <div className="site-mobile-menu md:hidden bg-black text-white px-6 py-6 space-y-6">

          {menuItems.map((item) => (
            <div key={item}>
              <div
                onClick={() => {
                  if (item === "Services") {
                    setMobileServices(!mobileServices);
                  } else {
                    handleNavigation(item);
                  }
                }}
                className="cursor-pointer text-lg flex justify-between items-center"
              >
                {item}
                {item === "Services" && <span>{mobileServices ? "▲" : "▼"}</span>}
              </div>

              {/* Mobile Services Dropdown */}
                                {item === "Services" && mobileServices && (
                    <div className="pl-4 mt-4 space-y-4 text-gray-300">

                      {/* ===== Therapies ===== */}
                      <div>
                        <div
                          onClick={() =>
                            setMobileSubMenu(
                              mobileSubMenu === "therapies" ? null : "therapies"
                            )
                          }
                          className="flex justify-between items-center cursor-pointer"
                        >
                          <span>Therapies</span>
                          <span>{mobileSubMenu === "therapies" ? "▲" : "▼"}</span>
                        </div>

                        {mobileSubMenu === "therapies" && (
                          <div className="pl-4 mt-3 space-y-2 text-sm">
                            <p className="cursor-pointer hover:text-blue-400">Occupational Therapy</p>
                            <p className="cursor-pointer hover:text-blue-400">Paediatric Physiotherapy</p>
                            <p className="cursor-pointer hover:text-blue-400">Special Education Therapy</p>
                            <p className="cursor-pointer hover:text-blue-400">Speech & Language Therapy</p>
                          </div>
                        )}
                      </div>

                      {/* ===== Programs ===== */}
                      <div>
                        <div
                          onClick={() =>
                            setMobileSubMenu(
                              mobileSubMenu === "programs" ? null : "programs"
                            )
                          }
                          className="flex justify-between items-center cursor-pointer"
                        >
                          <span>Programs</span>
                          <span>{mobileSubMenu === "programs" ? "▲" : "▼"}</span>
                        </div>

                        {mobileSubMenu === "programs" && (
                          <div className="pl-4 mt-3 space-y-2 text-sm">
                            <p className="cursor-pointer hover:text-blue-400">Early Intervention</p>
                            <p className="cursor-pointer hover:text-blue-400">Sensory Integration</p>
                            <p className="cursor-pointer hover:text-blue-400">Parent Training</p>
                          </div>
                        )}
                      </div>

                      {/* ===== Support ===== */}
                      <div>
                        <div
                          onClick={() =>
                            setMobileSubMenu(
                              mobileSubMenu === "support" ? null : "support"
                            )
                          }
                          className="flex justify-between items-center cursor-pointer"
                        >
                          <span>Support</span>
                          <span>{mobileSubMenu === "support" ? "▲" : "▼"}</span>
                        </div>

                        {mobileSubMenu === "support" && (
                          <div className="pl-4 mt-3 space-y-2 text-sm">
                            <p className="cursor-pointer hover:text-blue-400">Assessment</p>
                            <p className="cursor-pointer hover:text-blue-400">Counselling</p>
                            <p className="cursor-pointer hover:text-blue-400">Group Therapy</p>
                            <p className="cursor-pointer hover:text-blue-400">Tele Therapy</p>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

            </div>
          ))}
                    {/* ================= MOBILE SOCIAL ICONS ================= */}
          <div className="flex justify-center gap-6 pt-6 border-t border-gray-700 text-xl">
            <a href="tel:+917827068869">
              <FaPhoneAlt className="hover:text-green-400 transition" />
            </a>

            <a
              href="https://wa.me/917827068869"
              target="_blank"
              rel="noreferrer"
            >
              <FaWhatsapp className="hover:text-green-500 transition" />
            </a>

            <a
              href="https://maps.app.goo.gl/MDCF7pGss8hTgKH7A"
              target="_blank"
              rel="noreferrer"
            >
              <FaGoogle className="hover:text-red-500 transition" />
            </a>

            <a
              href="https://www.instagram.com/drchandrapt"
              target="_blank"
              rel="noreferrer"
            >
              <FaInstagram className="hover:text-pink-400 transition" />
            </a>

            <a
              href="https://www.linkedin.com/in/akshay-raj-chandra-b62707ab"
              target="_blank"
              rel="noreferrer"
            >
              <FaLinkedin className="hover:text-blue-500 transition" />
            </a>
          </div>


        </div>
      )}
    </header>
  );
}
