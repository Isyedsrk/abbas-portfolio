import { Suspense, lazy } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import Header from "./components/Header";
import Project from "./components/Project";
import VideoPlayer from './components/VideoPlayer';
import ChatButton from './components/ChatButton';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation, Link } from "react-router-dom";
import Footer from "./components/Footer";
import BrandLogo from "./components/BrandLogo";
import Portfolio2D from "./pages/Portfolio2D";

const SyedverseApp = lazy(() => import("./syedverse/SyedverseApp"));

/** 2D chrome (site header / footer / chat) is route-derived — never shown on /explore. */
function SiteLayout() {
  const { pathname } = useLocation();
  const is2DLanding = pathname === "/";
  return (
    <div className="app-root d-flex flex-column min-vh-100">
      {is2DLanding ? null : <Header />}
      <ChatButton />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function ExploreBoot() {
  return (
    <div className="sv-boot" role="status">
      <BrandLogo className="sv-boot__logo" />
      <p>Loading the 3D station…</p>
      <Link to="/">Return to 2D Portfolio</Link>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route
          path="/explore"
          element={
            <Suspense fallback={<ExploreBoot />}>
              <SyedverseApp />
            </Suspense>
          }
        />
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Portfolio2D />} />
          <Route path="/portfolio" element={<Navigate to="/" replace />} />
          <Route path="/Project" element={<Project />} />
          <Route path="/project-video/:id" element={<VideoPlayer />} />
        </Route>
        <Route path="/About" element={<Navigate to="/#about" replace />} />
        <Route path="/Contact" element={<Navigate to="/#contact" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
