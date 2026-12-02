import { ImageResponse } from "next/og";

export const alt = "Mohammad Aosaf — AI & Full-Stack Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same world as the home page: ink ground, bone type, one silk-red ribbon.
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          backgroundColor: "#0E1420",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "80px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 80,
            width: 18,
            height: 380,
            backgroundColor: "#D42B43",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <p
            style={{
              fontSize: "96px",
              fontWeight: 700,
              color: "#EAE2CE",
              letterSpacing: "-0.02em",
              lineHeight: 1.02,
              margin: 0,
            }}
          >
            Mohammad Aosaf
          </p>
          <p
            style={{
              fontSize: "36px",
              fontWeight: 400,
              color: "#A9B0BE",
              margin: 0,
            }}
          >
            AI &amp; Full-Stack Engineer, Islamabad
          </p>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
