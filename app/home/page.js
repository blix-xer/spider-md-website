
"use client";

const features = [
  {
    number: "01",
    icon: "◈",
    title: "Session Manager",
    description:
      "Connect your WhatsApp account using QR login or phone-number pairing and manage your bot sessions.",
    tag: "CORE FEATURE",
  },
  {
    number: "02",
    icon: "⌘",
    title: "Plugin Marketplace",
    description:
      "Discover SPIDER-MD plugins, submit your own creations and install approved community extensions.",
    tag: "COMMUNITY",
  },
  {
    number: "03",
    icon: "部署",
    title: "Deploy Anywhere",
    description:
      "Explore hosting options including Render, Koyeb, Railway, VPS and other supported platforms.",
    tag: "DEPLOYMENT",
  },
  {
    number: "04",
    icon: "⛭",
    title: "Developer Studio",
    description:
      "Build SPIDER-MD extensions with developer documentation, SDK resources and submission tools.",
    tag: "DEVELOPERS",
  },
];

export default function Home() {
  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        THE SPIDER ECOSYSTEM IS EVOLVING
        <span className="announcement-arrow">↗</span>
      </div>

      <nav className="navbar">
        <a href="#" className="brand">
          <span className="brand-mark">S</span>
          <span>
            SPIDER<span className="brand-light">-MD</span>
            <small>THE AUTOMATION ECOSYSTEM</small>
          </span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#marketplace">Marketplace</a>
          <a href="#developers">Developers</a>
          <a href="/deploy">Deploy</a>
        </div>

        <a className="nav-button" href="#session">
          Get Started <span>↗</span>
        </a>
      </nav>

      <section className="hero">
        <div className="hero-glow" />

        <div className="hero-content">
          <div className="eyebrow">
            <span className="pulse" />
            NEXT-GENERATION WHATSAPP AUTOMATION
          </div>

          <h1>
            YOUR BOT.
            <br />
            YOUR <span>ECOSYSTEM.</span>
          </h1>

          <p className="hero-description">
            Connect, customize and expand your WhatsApp automation
            experience. One powerful ecosystem, built around SPIDER-MD.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginTop: "22px",
              marginBottom: "8px",
              fontSize: "11px",
              letterSpacing: "2px",
            }}
          >
            <span style={{ color: "#47e6c1" }}>✳</span>
            <span style={{ color: "#8995a8" }}>
              CREATED & DEVELOPED BY
            </span>
            <strong style={{ color: "#47e6c1" }}>BLIX-XER</strong>
          </div>

          <div className="hero-actions">
            <a href="#session" className="primary-button">
              Explore SPIDER-MD <span>→</span>
            </a>
            <a href="#features" className="secondary-button">
              Discover features
            </a>
          </div>

          <div className="hero-note">
            <span className="note-icon">✳</span>
            BUILT FOR DEVELOPERS. POWERED BY BLIX-XER.
          </div>
        </div>

        <div className="hero-visual">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />

          <div className="core-card">
            <div className="core-top">
              <span className="live-indicator" />
              SPIDER CORE
              <span className="core-version">V1</span>
            </div>

            <div className="spider-symbol">S</div>
            <div className="core-name">SPIDER-MD</div>
            <div className="core-caption">AUTOMATION ECOSYSTEM</div>
            <div className="core-divider" />

            <div className="core-status">
              <span>ECOSYSTEM STATUS</span>
              <span className="status-text">● BUILDING</span>
            </div>
          </div>

          <div className="floating-chip chip-top">⌘ PLUGINS</div>
          <div className="floating-chip chip-bottom">◈ SESSIONS</div>
          <div className="floating-chip chip-right">↗ DEPLOY</div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="section-heading">
          <div className="section-kicker">01 / THE ECOSYSTEM</div>
          <h2>
            EVERYTHING CONNECTED.
            <br />
            <span>ONE PLACE.</span>
          </h2>
          <p>
            The tools to connect, manage, deploy and extend your
            SPIDER-MD experience.
          </p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => {
            const content = (
              <>
                <div className="feature-card-top">
                  <span className="feature-icon">{feature.icon}</span>
                  <span className="feature-number">
                    {feature.number}
                  </span>
                </div>

                <div className="feature-tag">{feature.tag}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="feature-arrow">↗</span>
              </>
            );

            if (
              feature.title === "Session Manager" ||
              feature.title === "Deploy Anywhere" ||
              feature.title === "Plugin Marketplace"
            ) {
              const isSessionManager = feature.title === "Session Manager";
              const isMarketplace = feature.title === "Plugin Marketplace";

              return (
                <a
                  className={`feature-card ${
                    isSessionManager ? "session-feature-card" : isMarketplace ? "market-feature-card" : "deploy-feature-card"
                  }`}
                  href={isSessionManager ? "https://blix-xer-pairing.onrender.com" : isMarketplace ? "/plugins" : "/deploy"}
                  key={feature.number}
                  aria-label={
                    isSessionManager
                      ? "Open Session Manager"
                      : isMarketplace
                        ? "Open Plugin Marketplace"
                        : "Explore hosting providers"
                  }
                >
                  {content}
                </a>
              );
            }

            if (feature.title === "Developer Studio") {
              return (
                <a
                  className="feature-card developer-feature-card"
                  href="/developers"
                  key={feature.number}
                  aria-label="Open SPIDER-MD Developer Studio"
                >
                  {content}
                </a>
              );
            }

            return (
              <article className="feature-card" key={feature.number}>
                {content}
              </article>
            );
          })}
        </div>
      </section>

      <section className="session-section" id="session">
        <div className="session-panel">
          <div className="section-kicker">02 / YOUR CONNECTION</div>
          <h2>
            YOUR SESSION.
            <br />
            YOUR CONTROL.
          </h2>
          <p>
            A dedicated place to connect your WhatsApp account and
            manage your SPIDER-MD session.
          </p>

          <div className="session-options">
            <div><span>01</span> QR CODE CONNECTION</div>
            <div><span>02</span> PHONE NUMBER PAIRING</div>
            <div><span>03</span> SESSION MANAGEMENT</div>
          </div>

          <a className="coming-soon" href="https://blix-xer-pairing.onrender.com">
            OPEN SESSION PORTAL ↗
          </a>
        </div>

        <div className="session-decoration">
          <div className="qr-placeholder">
            <div className="qr-inner">S</div>
          </div>
          <span>SPIDER CONNECTION</span>
          <small>CONNECTION PREVIEW</small>
        </div>
      </section>

      <section className="community-section" id="marketplace">
        <div className="section-kicker">03 / BUILT TO EXPAND</div>
        <h2>
          MORE THAN A BOT.
          <br />
          <span>A COMMUNITY.</span>
        </h2>
        <p>
          A growing plugin ecosystem where developers can submit
          extensions and users can discover approved creations.
        </p>

        <div className="approval-flow">
          <div>
            <span>01</span>
            <b>CREATE</b>
            <small>Build a plugin</small>
          </div>
          <div className="flow-arrow">→</div>
          <div>
            <span>02</span>
            <b>SUBMIT</b>
            <small>Send for review</small>
          </div>
          <div className="flow-arrow">→</div>
          <div>
            <span>03</span>
            <b>APPROVAL</b>
            <small>Admin review</small>
          </div>
          <div className="flow-arrow">→</div>
          <div>
            <span>04</span>
            <b>PUBLISH</b>
            <small>Marketplace release</small>
          </div>
        </div>

        <div className="approval-note">
          ✦ Every public plugin submission requires administrator approval.
        </div>
      </section>

      <section className="developer-section" id="developers">
        <div>
          <div className="section-kicker">04 / FOR THE BUILDERS</div>
          <h2>
            BUILD THE
            <br />
            <span>NEXT EXTENSION.</span>
          </h2>
          <p>
            Explore the SPIDER-MD developer ecosystem and create
            extensions designed for the platform.
          </p>
        </div>

        <div className="developer-card">
          <div className="code-window-top">
            <span>SPIDER PLUGIN MANIFEST</span>
            <span>● ● ●</span>
          </div>

          <pre>{`{
  "name": "your-plugin",
  "platform": "SPIDER-MD",
  "version": "1.0.0",
  "author": "Your Name",
  "permissions": ["messages"],
  "entry": "index.js"
}`}</pre>

          <div className="developer-card-bottom">
            <span>SDK DOCUMENTATION</span>
            <span>COMING SOON ↗</span>
          </div>
        </div>
      </section>

      <footer className="footer">
        <a href="#" className="brand footer-brand">
          <span className="brand-mark">S</span>
          <span>
            SPIDER<span className="brand-light">-MD</span>
            <small>THE AUTOMATION ECOSYSTEM</small>
          </span>
        </a>

        <span>INDEPENDENTLY BUILT BY BLIX-XER</span>
        <span>© 2026 SPIDER-MD</span>
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }

        body {
          margin: 0;
          background: transparent;
          color: #f3f6ff;
          font-family: 'Space Grotesk', sans-serif;
        }

        a { color: inherit; text-decoration: none; }

        .announcement {
          min-height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background: #101a2a;
          color: #a8c9ff;
          font: 10px 'DM Mono', monospace;
          letter-spacing: 1.5px;
        }

        .announcement-dot,
        .pulse,
        .live-indicator {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #47e6c1;
          box-shadow: 0 0 12px #47e6c1;
        }

        .announcement-arrow { color: #47e6c1; }

        .navbar {
          height: 82px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #ffffff12;
          position: relative;
          z-index: 2;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .brand-mark {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border: 1px solid #47e6c1;
          color: #47e6c1;
          border-radius: 11px;
          font-size: 23px;
          box-shadow: 0 0 20px #47e6c122;
        }

        .brand-light { color: #47e6c1; }

        .brand small {
          display: block;
          color: #74839c;
          font: 8px 'DM Mono', monospace;
          letter-spacing: 1.3px;
          margin-top: 3px;
        }

        .nav-links {
          display: flex;
          gap: 32px;
          color: #9ba8bd;
          font-size: 12px;
        }

        .nav-links a:hover { color: #47e6c1; }

        .nav-button,
        .primary-button {
          padding: 12px 17px;
          border-radius: 7px;
          background: #47e6c1;
          color: #06110f;
          font-size: 12px;
          font-weight: 700;
        }

        .nav-button span { margin-left: 12px; }

        .hero {
          min-height: 570px;
          padding: 95px 9%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }

        .hero-glow {
          position: absolute;
          width: 500px;
          height: 500px;
          right: 6%;
          top: 4%;
          background: radial-gradient(circle, #164e5544, transparent 68%);
          pointer-events: none;
        }

        .hero-content {
          position: relative;
          z-index: 1;
          max-width: 570px;
        }

        .eyebrow,
        .section-kicker,
        .hero-note,
        .strip-label,
        .feature-tag {
          font: 10px 'DM Mono', monospace;
          letter-spacing: 1.7px;
          color: #47e6c1;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        h1 {
          font-size: clamp(48px, 7vw, 83px);
          line-height: .99;
          letter-spacing: -5px;
          margin: 25px 0;
        }

        h1 span,
        h2 span { color: #47e6c1; }

        .hero-description,
        .section-heading > p,
        .session-panel > p,
        .community-section > p,
        .developer-section p {
          color: #9aa8bd;
          line-height: 1.8;
          font-size: 14px;
          max-width: 470px;
        }

        .hero-actions {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-top: 30px;
        }

        .primary-button { padding: 15px 20px; }
        .primary-button span { margin-left: 17px; }

        .secondary-button {
          border: 1px solid #ffffff25;
          padding: 14px 18px;
          border-radius: 7px;
          font-size: 12px;
          color: #c3ccda;
        }

        .hero-note {
          display: flex;
          gap: 10px;
          align-items: center;
          margin-top: 45px;
          color: #7f91a9;
          font-size: 9px;
        }

        .note-icon { color: #47e6c1; font-size: 16px; }

        .hero-visual {
          width: 390px;
          height: 390px;
          position: relative;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .orbit {
          position: absolute;
          border: 1px solid #47e6c125;
          border-radius: 50%;
        }

        .orbit-one { width: 340px; height: 340px; }
        .orbit-two {
          width: 265px;
          height: 265px;
          border-style: dashed;
        }

        .core-card {
          width: 225px;
          padding: 19px;
          border: 1px solid #47e6c15a;
          background: linear-gradient(145deg, #152637, #0b111d);
          border-radius: 15px;
          box-shadow: 0 0 70px #47e6c120;
          text-align: center;
          z-index: 1;
        }

        .core-top,
        .core-status,
        .developer-card-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font: 8px 'DM Mono', monospace;
          color: #94a9bd;
        }

        .core-top { gap: 8px; justify-content: flex-start; }
        .core-version { margin-left: auto; color: #47e6c1; }

        .spider-symbol {
          width: 86px;
          height: 86px;
          border: 1px solid #47e6c1;
          border-radius: 25px;
          margin: 30px auto 15px;
          display: grid;
          place-items: center;
          color: #47e6c1;
          font-size: 55px;
          box-shadow: 0 0 35px #47e6c12b;
        }

        .core-name {
          font-size: 19px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .core-caption {
          color: #73869e;
          font: 8px 'DM Mono', monospace;
          letter-spacing: 2px;
          margin-top: 5px;
        }

        .core-divider {
          height: 1px;
          background: #ffffff15;
          margin: 20px 0;
        }

        .status-text { color: #47e6c1; }

        .floating-chip {
          position: absolute;
          padding: 11px 15px;
          border: 1px solid #47e6c148;
          background: #101d2b;
          border-radius: 7px;
          color: #bceee2;
          font: 9px 'DM Mono', monospace;
          letter-spacing: 1px;
        }

        .chip-top { top: 42px; left: 0; }
        .chip-bottom { bottom: 48px; left: 0; }
        .chip-right { right: -5px; top: 48%; }

        .section { padding: 105px 9%; }

        .section-heading { max-width: 650px; }

        h2 {
          font-size: clamp(35px, 5vw, 55px);
          letter-spacing: -2.5px;
          line-height: 1.08;
          margin: 20px 0;
        }

        .section-heading > p { max-width: 490px; }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-top: 48px;
        }

        .feature-card {
          min-height: 260px;
          padding: 23px;
          border: 1px solid #ffffff17;
          background: linear-gradient(145deg, #111b2a, #0b111c);
          border-radius: 11px;
          position: relative;
          transition: .2s;
        }

        .feature-card:hover {
          border-color: #47e6c16b;
          transform: translateY(-4px);
        }

        .deploy-feature-card,
        .session-feature-card,
        .market-feature-card {
          display: block;
          color: inherit;
          text-decoration: none;
          cursor: pointer;
        }

        .deploy-feature-card:hover {
          border-color: #a855f7;
          box-shadow: 0 0 25px #9333ea35;
        }

        .session-feature-card:hover,
        .market-feature-card:hover,
        .developer-feature-card:hover {
          border-color: #47e6c1;
          box-shadow: 0 0 25px #47e6c125;
        }

        .feature-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 35px;
        }

        .feature-icon { font-size: 24px; color: #47e6c1; }
        .feature-number { color: #63758c; font: 10px 'DM Mono', monospace; }
        .feature-tag { font-size: 8px; color: #7e94a9; }
        .feature-card h3 { font-size: 17px; margin: 12px 0; }
        .feature-card p { color: #8d9db1; font-size: 12px; line-height: 1.8; }

        .feature-arrow {
          position: absolute;
          right: 22px;
          bottom: 20px;
          color: #47e6c1;
        }

        .session-section {
          margin: 0 9%;
          padding: 55px 6%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: linear-gradient(110deg, #112a32, #101a2b);
          border: 1px solid #47e6c129;
          border-radius: 15px;
          overflow: hidden;
        }

        .session-panel { max-width: 520px; }
        .session-panel h2 { font-size: 45px; }

        .session-options {
          margin-top: 25px;
          display: grid;
          gap: 14px;
          color: #c6d4e4;
          font: 10px 'DM Mono', monospace;
        }

        .session-options span { color: #47e6c1; margin-right: 14px; }

        .coming-soon {
          display: inline-block;
          margin-top: 27px;
          padding: 9px 12px;
          border: 1px solid #47e6c14d;
          color: #47e6c1;
          font: 9px 'DM Mono', monospace;
        }

        .session-decoration {
          text-align: center;
          padding: 20px;
          color: #8ea4b8;
          font: 9px 'DM Mono', monospace;
          letter-spacing: 1px;
        }

        .qr-placeholder {
          width: 170px;
          height: 170px;
          margin: auto auto 17px;
          border: 1px dashed #47e6c16b;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: repeating-linear-gradient(
            45deg,
            #47e6c10b,
            #47e6c10b 5px,
            transparent 5px,
            transparent 10px
          );
        }

        .qr-inner {
          width: 70px;
          height: 70px;
          border: 2px solid #47e6c1;
          border-radius: 15px;
          display: grid;
          place-items: center;
          color: #47e6c1;
          font-size: 42px;
        }

        .session-decoration small {
          display: block;
          color: #63758c;
          margin-top: 8px;
        }

        .community-section {
          padding: 110px 9%;
          text-align: center;
        }

        .community-section > p { margin: 0 auto; }

        .approval-flow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          margin: 55px auto 25px;
          flex-wrap: wrap;
        }

        .approval-flow > div:not(.flow-arrow) {
          min-width: 130px;
          padding: 20px 15px;
          border: 1px solid #ffffff19;
          border-radius: 9px;
          background: #101a29;
        }

        .approval-flow span,
        .approval-flow small { display: block; }

        .approval-flow span {
          color: #47e6c1;
          font: 10px 'DM Mono', monospace;
          margin-bottom: 12px;
        }

        .approval-flow b { font-size: 12px; }

        .approval-flow small {
          color: #8191a6;
          font-size: 10px;
          margin-top: 7px;
        }

        .flow-arrow { color: #47e6c1; }
        .approval-note { color: #91a2b7; font-size: 11px; }

        .developer-section {
          padding: 75px 9%;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 50px;
          align-items: center;
          background: #0b111c;
          border-top: 1px solid #ffffff12;
          border-bottom: 1px solid #ffffff12;
        }

        .developer-card {
          border: 1px solid #47e6c13a;
          border-radius: 10px;
          background: #080e17;
          overflow: hidden;
        }

        .code-window-top,
        .developer-card-bottom {
          padding: 15px 19px;
          background: #111b29;
          color: #8295ac;
          font: 9px 'DM Mono', monospace;
        }

        .developer-card pre {
          padding: 22px;
          color: #b6d9d0;
          font: 12px/2 'DM Mono', monospace;
          overflow: auto;
        }

        .developer-card-bottom {
          border-top: 1px solid #ffffff12;
          color: #47e6c1;
        }

        .footer {
          min-height: 110px;
          padding: 25px 9%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          color: #718198;
          font: 9px 'DM Mono', monospace;
        }

        @media(max-width: 900px) {
          .nav-links { gap: 14px; }
          .hero { padding: 75px 6%; }
          .hero-visual { transform: scale(.85); width: 320px; }
          .feature-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media(max-width: 650px) {
          .navbar {
            height: auto;
            min-height: 75px;
            padding: 15px 5%;
            flex-wrap: wrap;
            gap: 16px;
          }

          .nav-links {
            order: 3;
            width: 100%;
            justify-content: space-between;
            gap: 8px;
            font-size: 10px;
          }

          .nav-button { font-size: 10px; padding: 10px; }
          .hero { padding: 65px 7% 30px; display: block; }
          h1 { letter-spacing: -3px; }

          .hero-visual {
            margin: 20px auto 0;
            transform: scale(.85);
            max-width: 100%;
          }

          .hero-actions { flex-wrap: wrap; }
          .feature-grid { grid-template-columns: 1fr; }

          .session-section {
            margin: 0 5%;
            padding: 35px 7%;
            display: block;
          }

          .session-panel h2 { font-size: 37px; }
          .session-decoration { margin-top: 25px; }
          .approval-flow { gap: 10px; }
          .flow-arrow { display: none; }

          .developer-section {
            grid-template-columns: 1fr;
            padding: 65px 7%;
          }

          .footer {
            flex-direction: column;
            align-items: flex-start;
            padding: 30px 7%;
          }

          .section,
          .community-section { padding: 75px 7%; }
        }
      `}</style>
    </main>
  );
}
