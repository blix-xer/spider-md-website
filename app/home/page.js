"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("checking");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [disconnecting, setDisconnecting] = useState(false);

  async function checkSession() {
    try {
      setStatus("checking");
      setError("");

      const response = await fetch("/api/auth/session", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });

      const data = await response.json();

      if (data.authenticated && data.user) {
        setUser(data.user);
        setStatus("authenticated");
      } else {
        setUser(null);
        setStatus("guest");
      }
    } catch {
      setError("Unable to check your session. Please try again.");
      setStatus("guest");
    }
  }

  useEffect(() => {
    checkSession();
  }, []);

  async function disconnect() {
    try {
      setDisconnecting(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Disconnect failed");
      }

      setUser(null);
      setStatus("guest");
      window.location.href = "/";
    } catch {
      setError("Could not disconnect. Please try again.");
      setDisconnecting(false);
    }
  }

  return (
    <main className="studio-page">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="studio-nav">
        <a href="/" className="brand">
          <span className="brand-mark">S</span>
          <span>
            SPIDER<span className="brand-light">-MD</span>
            <small>THE AUTOMATION ECOSYSTEM</small>
          </span>
        </a>

        <span className="nav-status">
          <i />
          SECURE SESSION PORTAL
        </span>
      </header>

      <section className="studio-content">
        {status === "checking" && (
          <div className="studio-card">
            <div className="loader" />
            <div className="eyebrow">SPIDER-MD AUTHENTICATION</div>
            <h1>Checking your <span>connection.</span></h1>
            <p>
              Verifying your secure GitHub session. Please wait.
            </p>
          </div>
        )}

        {status === "guest" && (
          <div className="studio-card">
            <div className="symbol">S</div>
            <div className="eyebrow">WELCOME TO SPIDER-MD</div>
            <h1>
              YOUR BOT.
              <br />
              <span>YOUR ECOSYSTEM.</span>
            </h1>
            <p>
              Sign in with GitHub to unlock Session Studio and access
              your SPIDER-MD ecosystem.
            </p>

            <a className="github-button" href="/api/auth/github">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.07c-3.1.67-3.75-1.32-3.75-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.72.78 1.15 1.77 1.15 2.99 0 4.29-2.61 5.23-5.1 5.51.4.35.75 1.03.75 2.08V22c0 .29.2.63.76.53A11.1 11.1 0 0 0 12 .9Z"
                />
              </svg>
              Continue with GitHub
              <span>↗</span>
            </a>

            <div className="security-note">
              <span>◆</span>
              SECURE GITHUB AUTHENTICATION
            </div>

            {error && <div className="error-message">{error}</div>}
          </div>
        )}

        {status === "authenticated" && (
          <div className="studio-card unlocked">
            <div className="success-mark">✓</div>
            <div className="eyebrow">AUTHENTICATION SUCCESSFUL</div>
            <h1>
              SESSION STUDIO
              <br />
              <span>UNLOCKED.</span>
            </h1>
            <p>
              Your GitHub account is connected. Your SPIDER-MD
              Studio access is ready.
            </p>

            <div className="account-panel">
              <div className="account-avatar">
                {(user?.username || "S").charAt(0).toUpperCase()}
              </div>
              <div className="account-info">
                <small>CONNECTED GITHUB ACCOUNT</small>
                <strong>{user?.name || user?.username}</strong>
                <span>@{user?.username}</span>
              </div>
              <span className="connected-label">CONNECTED</span>
            </div>

            <a href="/home" className="open-button">
              Open Session Dashboard <span>→</span>
            </a>

            <button
              className="disconnect-button"
              onClick={disconnect}
              disabled={disconnecting}
            >
              {disconnecting ? "Disconnecting..." : "Disconnect GitHub"}
            </button>

            {error && <div className="error-message">{error}</div>}
          </div>
        )}

        <div className="studio-footer">
          <span>SPIDER-MD</span>
          <span>INDEPENDENTLY BUILT BY BLIX-XER</span>
          <span>© 2026</span>
        </div>
      </section>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        * { box-sizing: border-box; }

        body {
          margin: 0;
          color: #f3f6ff;
          font-family: 'Space Grotesk', sans-serif;
        }

        .studio-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          background: transparent;
        }

        .ambient {
          position: fixed;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: .17;
          pointer-events: none;
        }

        .ambient-one {
          background: #47e6c1;
          top: 10%;
          left: -180px;
        }

        .ambient-two {
          background: #9333ea;
          right: -180px;
          bottom: 5%;
        }

        .studio-nav {
          min-height: 82px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #ffffff12;
          position: relative;
          z-index: 1;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          color: #f3f6ff;
          text-decoration: none;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .brand-mark {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid #47e6c1;
          border-radius: 11px;
          color: #47e6c1;
          font-size: 23px;
          box-shadow: 0 0 20px #47e6c122;
        }

        .brand-light { color: #47e6c1; }

        .brand small {
          display: block;
          margin-top: 3px;
          color: #74839c;
          font: 8px 'DM Mono', monospace;
          letter-spacing: 1.3px;
        }

        .nav-status {
          color: #8c9bb0;
          font: 9px 'DM Mono', monospace;
          letter-spacing: 1.2px;
        }

        .nav-status i {
          display: inline-block;
          width: 7px;
          height: 7px;
          margin-right: 9px;
          border-radius: 50%;
          background: #47e6c1;
          box-shadow: 0 0 12px #47e6c1;
        }

        .studio-content {
          flex: 1;
          min-height: calc(100vh - 82px);
          padding: 65px 20px 25px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 1;
        }

        .studio-card {
          width: 100%;
          max-width: 570px;
          padding: 55px 48px;
          text-align: center;
          border: 1px solid #47e6c132;
          border-radius: 18px;
          background: linear-gradient(145deg, #111e2deF, #0a111df2);
          box-shadow: 0 25px 90px #0005, 0 0 55px #47e6c10b;
          animation: studioAppear .55s ease both;
        }

        @keyframes studioAppear {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .symbol, .success-mark {
          width: 72px;
          height: 72px;
          margin: 0 auto 28px;
          display: grid;
          place-items: center;
          border: 1px solid #47e6c1;
          border-radius: 20px;
          color: #47e6c1;
          font-size: 42px;
          box-shadow: 0 0 35px #47e6c122;
        }

        .success-mark {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          font-size: 25px;
          background: #47e6c115;
        }

        .eyebrow {
          color: #47e6c1;
          font: 10px 'DM Mono', monospace;
          letter-spacing: 2px;
        }

        .studio-card h1 {
          margin: 22px 0 17px;
          font-size: clamp(35px, 7vw, 54px);
          line-height: 1.06;
          letter-spacing: -2.5px;
        }

        .studio-card h1 span { color: #47e6c1; }

        .studio-card p {
          max-width: 410px;
          margin: 0 auto;
          color: #9aa8bd;
          font-size: 13px;
          line-height: 1.9;
        }

        .github-button, .open-button {
          min-height: 52px;
          margin-top: 32px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          border: 1px solid #47e6c1;
          border-radius: 8px;
          background: #47e6c1;
          color: #06110f;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          transition: .2s;
        }

        .github-button:hover, .open-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px #47e6c133;
        }

        .github-button svg {
          width: 20px;
          height: 20px;
        }

        .github-button span, .open-button span { margin-left: auto; }

        .security-note {
          margin-top: 25px;
          color: #71849a;
          font: 9px 'DM Mono', monospace;
          letter-spacing: 1.2px;
        }

        .security-note span { color: #47e6c1; margin-right: 7px; }

        .account-panel {
          margin-top: 30px;
          padding: 17px;
          display: flex;
          align-items: center;
          gap: 13px;
          text-align: left;
          border: 1px solid #ffffff18;
          border-radius: 10px;
          background: #ffffff06;
        }

        .account-avatar {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #47e6c119;
          border: 1px solid #47e6c15c;
          color: #47e6c1;
          font-size: 20px;
          font-weight: 700;
        }

        .account-info { min-width: 0; flex: 1; }

        .account-info small, .account-info strong, .account-info span {
          display: block;
        }

        .account-info small {
          color: #7f91a8;
          font: 8px 'DM Mono', monospace;
          letter-spacing: 1px;
        }

        .account-info strong {
          margin-top: 5px;
          color: #f3f6ff;
          font-size: 13px;
        }

        .account-info span {
          margin-top: 3px;
          color: #8b9bb0;
          font-size: 11px;
        }

        .connected-label {
          color: #47e6c1;
          font: 8px 'DM Mono', monospace;
          letter-spacing: .5px;
        }

        .open-button { margin-top: 20px; }

        .disconnect-button {
          margin-top: 19px;
          padding: 9px 15px;
          border: 0;
          background: transparent;
          color: #9aa8bd;
          font: 10px 'DM Mono', monospace;
          cursor: pointer;
        }

        .disconnect-button:hover { color: #ff8e9a; }
        .disconnect-button:disabled { opacity: .5; cursor: wait; }

        .loader {
          width: 42px;
          height: 42px;
          margin: 0 auto 28px;
          border: 3px solid #ffffff18;
          border-top-color: #47e6c1;
          border-radius: 50%;
          animation: studioSpin .8s linear infinite;
        }

        @keyframes studioSpin { to { transform: rotate(360deg); } }

        .error-message {
          margin-top: 20px;
          color: #ff9aa5;
          font-size: 12px;
        }

        .studio-footer {
          width: 100%;
          max-width: 900px;
          margin-top: 55px;
          display: flex;
          justify-content: space-between;
          gap: 15px;
          color: #718198;
          font: 8px 'DM Mono', monospace;
          letter-spacing: 1px;
        }

        @media(max-width: 600px) {
          .studio-nav { min-height: 72px; padding: 0 5%; }
          .nav-status { font-size: 7px; letter-spacing: .5px; }
          .studio-content { min-height: calc(100vh - 72px); padding: 45px 15px 22px; }
          .studio-card { padding: 42px 23px; }
          .studio-card h1 { letter-spacing: -1.5px; }
          .account-panel { gap: 9px; padding: 13px; }
          .connected-label { font-size: 7px; }
          .studio-footer { flex-direction: column; align-items: center; text-align: center; margin-top: 35px; }
        }

        @media(prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}

