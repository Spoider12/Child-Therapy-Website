import { lazy, Suspense } from "react";
import SEO from "./components/SEO";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Header from "./components/Header";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
import Services from "./components/Services";
import ServiceDetails from "./pages/ServiceDetails";
import Contact from "./pages/Contact";
import Conditions from "./pages/Conditions";
import Blog from "./pages/Blog";
import Gallery from "./pages/Gallery";
import Appointment from "./pages/Appointment";

const AdminConsole = lazy(() => import("./admin/AdminConsole"));
const Login = lazy(() => import("./admin/pages/Login"));

function AdminLayoutProvider() {
  return <AuthProvider><Suspense fallback={<main className="p-8">Loading administration…</main>}><Outlet /></Suspense></AuthProvider>;
}

function PublicLayout() {
  return (
    <>
      <Header />
      <main className="public-main">
        <Outlet />
      </main>
    </>
  );
}

function AdminRoute() {
  const { checkingAuth, isAdmin } = useAuth();
  const location = useLocation();

  if (checkingAuth) {
    return <main className="login-screen"><div className="login-card">Checking admin session...</div></main>;
  }

  if (!isAdmin) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return <Outlet />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:slug" element={<ServiceDetails />} />
        <Route path="/blogs" element={<Blog />} />
        <Route path="/blog" element={<Navigate to="/blogs" replace />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/conditions" element={<Conditions />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route element={<AdminLayoutProvider />}>
      <Route path="/admin/login" element={<Login />} />
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/:section" element={<AdminConsole />} />
      </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ToastProvider>
        <SEO />
        <ScrollToTop />
        <AppRoutes />
    </ToastProvider>
  );
}
