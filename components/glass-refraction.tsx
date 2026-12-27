"use client";

import { useEffect } from "react";

// Neutral channels leave the center undistorted; the opposing gradients bend the rim.
const glassMap = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="100" viewBox="0 0 1000 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id="x">
        <stop stop-color="#ff0000"/><stop offset=".022" stop-color="#800000"/>
        <stop offset=".978" stop-color="#800000"/><stop offset="1" stop-color="#000000"/>
      </linearGradient>
      <linearGradient id="y" x2="0" y2="1">
        <stop stop-color="#00ff00"/><stop offset=".18" stop-color="#008000"/>
        <stop offset=".82" stop-color="#008000"/><stop offset="1" stop-color="#000000"/>
      </linearGradient>
    </defs>
    <rect width="1000" height="100" fill="url(#x)"/>
    <rect width="1000" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>
  </svg>`)}`;

// Circular buttons need a radial rim so the lens bends the image in every direction.
const roundMap = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="x"><stop stop-color="#ff0000"/><stop offset="1" stop-color="#000000"/></linearGradient>
      <linearGradient id="y" x2="0" y2="1"><stop stop-color="#00ff00"/><stop offset="1" stop-color="#000000"/></linearGradient>
      <radialGradient id="rim"><stop offset=".55" stop-color="black"/><stop offset=".86" stop-color="white"/></radialGradient>
      <mask id="edge" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect width="100" height="100" fill="url(#rim)"/>
      </mask>
    </defs>
    <rect width="100" height="100" fill="#808000"/>
    <g mask="url(#edge)">
      <rect width="100" height="100" fill="url(#x)"/>
      <rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>
    </g>
  </svg>`)}`;

export function GlassRefraction() {
  useEffect(() => {
    // WebKit and Gecko currently accept the SVG filter syntax without rendering
    // displacement on the backdrop. Keep CSS blur as their default effect.
    if (!/\b(?:Chrome|Chromium|HeadlessChrome)\//.test(navigator.userAgent) || !CSS.supports("backdrop-filter", 'url("#shizen-glass")')) return;
    const root = document.documentElement;
    root.setAttribute("data-glass-refraction", "");
    return () => root.removeAttribute("data-glass-refraction");
  }, []);

  return (
    <svg aria-hidden="true" width="0" height="0" className="glass-definitions">
      <defs>
        <filter id="shizen-glass" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={glassMap} preserveAspectRatio="none" result="edgeMap" />
          <feDisplacementMap in="SourceGraphic" in2="edgeMap" scale="28" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="shizen-glass-round" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={roundMap} preserveAspectRatio="none" result="rimMap" />
          <feDisplacementMap in="SourceGraphic" in2="rimMap" scale="14" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
