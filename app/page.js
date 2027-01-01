
"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });
        const data = await response.json();

        if (!active) return;

        if (data.authenticated) {
          setUser(data.user);
        }

        if (new URLSearchParams(window.location.search).get("github") === "error") {
          setError("GitHub sign-in failed. Please try again.");
        }
      } catch {
        if (active) setError("Unable to check your session. Please refresh.");
      } finally {
        if (active) setLoading(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  async function disconnect() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.reload();
    } catch {
      setError("Unable to disconnect. Please try again.");
    }
  }

  function openStudio() {
    setOpening(true);
    setTimeout(() => {
      window.location.href = "/home";
    }, 1200);
  }

  return (
    <main className="studio-page">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <a href="/" className="brand">
          <span className="brand-icon">S</span>
          <span>
            SPIDER<span className="brand-accent">-MD</span>
            <small>THE AUTOMATION ECOSYSTEM</small>
          </span>
        </a>
        <span className="secure-label">SECURE PORTAL</span>
      </header>

      <section className="main-content">
        <div className="portal-card">
          <div className="portal-symbol">S</div>

          <div className="eyebrow">
            <span className="status-dot" />
            SPIDER-MD SESSION PORTAL
          </div>

          {loading ? (
            <>
              <h1>Connecting<span>.</span></h1>
              <p className="description">
                Checking your secure GitHub connection...
              </p>
              <div className="loader" />
            </>
          ) : user ? (
            opening ? (
              <>
                <h1>Opening Session<span>.</span></h1>
                <p className="description">
                  Preparing your SPIDER-MD workspace...
                </p>
                <div className="loader" />
              </>
            ) : (
              <>
                <div className="connected-badge">GITHUB CONNECTED</div>
                <h1>Welcome to<br /><span>SPIDER-MD Website.</span></h1>
                <p className="description">
                  Your GitHub account is connected. Your SPIDER-MD workspace
                  is ready to open.
                </p>

                <div className="account-card">
                  <div className="avatar">
                    {(user.username || "G").charAt(0).toUpperCase()}
                  </div>
                  <div className="account-info">
                    <strong>{user.name || user.username}</strong>
                    <small>@{user.username}</small>
                  </div>
                  <span className="verified">✓</span>
                </div>

                <button className="primary-button" onClick={openStudio}>
                  Open Session Dashboard <span>↗</span>
                </button>

                <button className="disconnect-button" onClick={disconnect}>
                  Disconnect GitHub
                </button>
              </>
            )
          ) : (
            <>
              <h1>Your Bot.<br /><span>Your Control.</span></h1>
              <p className="description">
                Sign in with GitHub to access SPIDER-MD Session Studio
                and your deployment workspace.
              </p>

              <a className="primary-button" href="/api/auth/github">
                <span className="github-mark">●</span>
                Sign in with GitHub <span>↗</span>
              </a>

              <div className="security-note">
                <span>◇</span>
                SECURE GITHUB AUTHENTICATION
              </div>
            </>
          )}

          {error && <p className="error-message">{error}</p>}

          <div className="card-divider" />

          <div className="portal-footer">
            <span>SPIDER-MD</span>
            <span>BUILT BY BLIX-XER</span>
          </div>
        </div>

        <p className="bottom-note">
          YOUR BOT. YOUR ECOSYSTEM. YOUR CONTROL.
        </p>
      </section>

      <style jsx>{`
        .studio-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          color: #f4f7fb;
          font-family: Arial, sans-serif;
        }

        .ambient {
          position: absolute;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: .15;
          pointer-events: none;
        }

        .ambient-one {
          background: #47e6c1;
          top: 15%;
          left: -180px;
        }

        .ambient-two {
          background: #a855f7;
          bottom: 5%;
          right: -180px;
        }

        .topbar {
          height: 85px;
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
          gap: 12px;
          color: #fff;
          text-decoration: none;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .brand-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border: 1px solid #47e6c1;
          border-radius: 10px;
          color: #47e6c1;
          font-size: 23px;
        }

        .brand-accent { color: #47e6c1; }

        .brand small {
          display: block;
          color: #8290a5;
          font-size: 8px;
          margin-top: 4px;
          letter-spacing: 1.4px;
        }

        .secure-label {
          color: #91a3b8;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 55px 20px 35px;
          position: relative;
          z-index: 1;
        }

        .portal-card {
          width: 100%;
          max-width: 460px;
          padding: 38px;
          border: 1px solid #47e6c135;
          border-radius: 18px;
          background: #0c1422eF;
          box-shadow: 0 20px 90px #0005, 0 0 45px #47e6c10c;
          text-align: center;
        }

        .portal-symbol {
          width: 65px;
          height: 65px;
          display: grid;
          place-items: center;
          margin: 0 auto 24px;
          border: 1px solid #47e6c1;
          border-radius: 17px;
          color: #47e6c1;
          font-size: 38px;
          box-shadow: 0 0 30px #47e6c122;
        }

        .eyebrow {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          color: #91a5b9;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #47e6c1;
          box-shadow: 0 0 12px #47e6c1;
        }

        h1 {
          font-size: clamp(34px, 8vw, 48px);
          line-height: 1.12;
          letter-spacing: -2px;
          margin: 25px 0 15px;
        }

        h1 span { color: #47e6c1; }

        .description {
          color: #9aa9bc;
          font-size: 13px;
          line-height: 1.8;
          margin: 0 auto 27px;
          max-width: 340px;
        }

        .primary-button {
          min-height: 51px;
          width: 100%;
          padding: 14px 17px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          border: 0;
          border-radius: 8px;
          background: #47e6c1;
          color: #06120f;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .primary-button:hover {
          box-shadow: 0 0 25px #47e6c144;
        }

        .github-mark { font-size: 17px; }

        .security-note {
          margin-top: 20px;
          color: #8293a8;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .security-note span {
          color: #47e6c1;
          margin-right: 7px;
        }

        .connected-badge {
          display: inline-block;
          padding: 8px 12px;
          border: 1px solid #47e6c155;
          border-radius: 30px;
          color: #47e6c1;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .account-card {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px;
          margin: 25px 0;
          text-align: left;
          border: 1px solid #ffffff18;
          border-radius: 10px;
          background: #ffffff06;
        }

        .avatar {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #173b3a;
          color: #47e6c1;
          font-size: 18px;
        }

        .account-info { flex: 1; min-width: 0; }
        .account-info strong { display: block; font-size: 13px; }
        .account-info small { color: #8d9caf; font-size: 11px; }
        .verified { color: #47e6c1; }

        .disconnect-button {
          margin-top: 18px;
          border: 0;
          background: transparent;
          color: #a3afc0;
          font-size: 11px;
          cursor: pointer;
        }

        .disconnect-button:hover { color: #fff; }

        .loader {
          width: 30px;
          height: 30px;
          margin: 25px auto 5px;
          border: 3px solid #ffffff20;
          border-top-color: #47e6c1;
          border-radius: 50%;
          animation: spin .8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .error-message {
          margin-top: 18px;
          color: #ff9b9b;
          font-size: 12px;
        }

        .card-divider {
          height: 1px;
          background: #ffffff12;
          margin: 28px 0 18px;
        }

        .portal-footer {
          display: flex;
          justify-content: space-between;
          color: #78899e;
          font-size: 8px;
          letter-spacing: 1.2px;
        }

        .bottom-note {
          color: #71839a;
          font-size: 9px;
          letter-spacing: 2px;
          margin-top: 28px;
          text-align: center;
        }

        @media(max-width: 500px) {
          .topbar { padding: 0 5%; }
          .portal-card { padding: 30px 22px; }
          .secure-label { font-size: 8px; }
        }
      `}</style>
    </main>
  );
}
