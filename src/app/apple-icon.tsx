import { ImageResponse } from "next/og";

// Icône de l'écran d'accueil de l'iPhone (iOS n'accepte que le PNG).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f766e" }}>
        <svg width="120" height="120" viewBox="0 0 64 64">
          <path d="M32 6 13 13.3v14.2C13 39.4 21.1 48 32 51.4c10.9-3.4 19-12 19-23.9V13.3L32 6Z" fill="#fff" />
          <path d="m23.5 28.5 6 6 11-11.6" fill="none" stroke="#0f766e" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
