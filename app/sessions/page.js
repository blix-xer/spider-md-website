"use client";

import { useEffect } from "react";

export default function SessionStudioRedirect() {
  useEffect(() => {
    window.location.replace("https://blix-xer-pairing.onrender.com");
  }, []);

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#080e17", color: "#f4f7fb", fontFamily: "Arial, sans-serif" }}>
      <p>Redirecting to the SPIDER-MD pairing portal…</p>
    </main>
  );
}
