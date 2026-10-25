import { Link } from "react-router-dom";
import wordmark from "./img/sydev-wordmark.jpg";
import icon from "./img/sydev-icon.jpg";

/**
 * SYDEV lockup used across the 2D portfolio, legacy pages, and the 3D HUD.
 * `to` wraps the mark in a router link; omit it for a static image.
 */
export default function BrandLogo({ variant = "wordmark", to, className = "", alt = "SYDEV" }) {
  const src = variant === "icon" ? icon : wordmark;
  const img = <img src={src} alt={alt} className={`brand-logo brand-logo--${variant} ${className}`.trim()} />;
  if (!to) return img;
  return (
    <Link to={to} className="brand-logo-link" aria-label="SYDEV home">
      {img}
    </Link>
  );
}
