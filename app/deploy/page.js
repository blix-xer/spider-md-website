
"use client";

import Link from "next/link";

const providers = [
  {
    name: "RENDER",
    description: "Deploy SPIDER-MD on Render cloud hosting.",
    icon: "◈",
    href: "/deploy/render",
    number: "01",
  },
  {
    name: "KOYEB",
    description: "Run your bot with Koyeb cloud infrastructure.",
    icon: "⌘",
    href: "/deploy/koyeb",
    number: "02",
  },
  {
    name: "RAILWAY",
    description: "Launch your SPIDER-MD project on Railway.",
    icon: "🚄",
    href: "/deploy/railway",
    number: "03",
  },
  {
    name: "VPS",
    description: "Host your bot on your own virtual server.",
    icon: "▣",
    href: "/deploy/vps",
    number: "04",
  },
  {
    name: "TERMUX",
    description: "Run SPIDER-MD locally on your Android device.",
    icon: "⌁",
    href: "/deploy/termux",
    number: "05",
  },
  {
    name: "MORE",
    description: "Explore additional hosting possibilities.",
    icon: "＋",
    href: "/deploy/more",
    number: "06",
  },
];

export default function DeployPage() {
  return (
    <main className="deploy-hub">
      <header className="deploy-nav">
        <Link href="/home" className="deploy-brand">
          <span className="deploy-logo">S</span>
          <span>
            SPIDER<span>-MD</span>
            <small>DEPLOYMENT CENTER</small>
          </span>
        </Link>

        <Link href="/home" className="back-home">
          ← BACK TO HOME
        </Link>
      </header>

      <section className="deploy-hero">
        <div className="deploy-eyebrow">
          <span />
          SPIDER-MD DEPLOYMENT ECOSYSTEM
        </div>

        <h1>
          DEPLOY <span>ANYWHERE.</span>
        </h1>

        <p>
          Choose your preferred hosting platform and discover
          how to run your SPIDER-MD bot.
        </p>

        <div className="provider-count">
          <span>06</span>
          <div>
            <strong>HOSTING OPTIONS</strong>
            <small>ONE POWERFUL ECOSYSTEM</small>
          </div>
        </div>
      </section>

      <section className="provider-section">
        <div className="provider-heading">
          <div>
            <span>AVAILABLE PLATFORMS</span>
            <h2>CHOOSE YOUR HOST.</h2>
          </div>
          <small>SELECT A PROVIDER ↘</small>
        </div>

        <div className="provider-grid">
          {providers.map((provider) => (
            <Link
              href={provider.href}
              className="provider-card"
              key={provider.number}
            >
              <div className="provider-border" />

              <div className="provider-content">
                <div className="provider-top">
                  <span className="provider-icon">
                    {provider.icon}
                  </span>
                  <span className="provider-number">
                    {provider.number}
                  </span>
                </div>

                <h3>{provider.name}</h3>

                <p>{provider.description}</p>

                <div className="provider-bottom">
                  <span>OPEN DEPLOYMENT GUIDE</span>
                  <span className="provider-arrow">↗</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="deploy-footer">
        <span>SPIDER-MD / DEPLOYMENT CENTER</span>
        <span>INDEPENDENTLY BUILT BY BLIX-XER</span>
      </footer>

      <style jsx global>{`
        .deploy-hub {
          min-height: 100vh;
          color: #f4f5ff;
          font-family: Arial, Helvetica, sans-serif;
          background: transparent;
          overflow: hidden;
        }

        .deploy-nav {
          min-height: 85px;
          padding: 18px 8%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #ffffff12;
        }

        .deploy-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
          font-size: 16px;
          font-weight: 800;
          letter-spacing: 1px;
          text-decoration: none;
        }

        .deploy-brand > span:last-child > span {
          color: #47e6c1;
        }

        .deploy-logo {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          color: #47e6c1;
          border: 1px solid #47e6c1;
          border-radius: 10px;
          font-size: 23px;
        }

        .deploy-brand small {
          display: block;
          margin-top: 4px;
          color: #8291a8;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .back-home {
          color: #aab5c9;
          font-size: 10px;
          letter-spacing: 1px;
          text-decoration: none;
        }

        .back-home:hover {
          color: #c084fc;
        }

        .deploy-hero {
          padding: 95px 9% 65px;
          text-align: center;
        }

        .deploy-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #c084fc;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .deploy-eyebrow span {
          width: 7px;
          height: 7px;
          background: #c084fc;
          border-radius: 50%;
          box-shadow: 0 0 12px #a855f7;
        }

        .deploy-hero h1 {
          margin: 25px 0 15px;
          font-size: clamp(38px, 7vw, 72px);
          letter-spacing: -3px;
          line-height: 1.05;
        }

        .deploy-hero h1 span {
          color: #c084fc;
        }

        .deploy-hero > p {
          max-width: 510px;
          margin: 0 auto;
          color: #98a6bb;
          font-size: 14px;
          line-height: 1.8;
        }

        .provider-count {
          display: inline-flex;
          align-items: center;
          gap: 13px;
          margin-top: 35px;
          padding: 13px 20px;
          border: 1px solid #a855f733;
          border-radius: 9px;
          background: #a855f70b;
          text-align: left;
        }

        .provider-count > span {
          color: #c084fc;
          font-size: 25px;
          font-weight: 800;
        }

        .provider-count strong,
        .provider-count small {
          display: block;
        }

        .provider-count strong {
          font-size: 10px;
          letter-spacing: 1px;
        }

        .provider-count small {
          margin-top: 5px;
          color: #8794aa;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .provider-section {
          max-width: 1150px;
          margin: 0 auto;
          padding: 20px 30px 100px;
        }

        .provider-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 30px;
        }

        .provider-heading > div > span {
          color: #c084fc;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .provider-heading h2 {
          margin: 10px 0 0;
          font-size: clamp(22px, 4vw, 34px);
          letter-spacing: -1px;
        }

        .provider-heading > small {
          color: #7e8da4;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .provider-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .provider-card {
          position: relative;
          isolation: isolate;
          display: block;
          min-width: 0;
          padding: 1px;
          border-radius: 13px;
          overflow: hidden;
          text-decoration: none;
          background: #29203d;
          transition: transform .25s ease, box-shadow .25s ease;
        }

        .provider-card::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 220%;
          height: 220%;
          top: -60%;
          left: -60%;
          background: conic-gradient(
            from 0deg,
            transparent 0deg,
            transparent 245deg,
            #8b5cf6 275deg,
            #e879f9 305deg,
            #a855f7 330deg,
            transparent 360deg
          );
          animation: providerBorderSpin 3.5s linear infinite;
        }

        .provider-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 0 30px #a855f755;
        }

        .provider-card:hover::before {
          animation-duration: 1.6s;
        }

        .provider-content {
          position: relative;
          z-index: 1;
          min-height: 225px;
          padding: 24px;
          border-radius: 12px;
          background: linear-gradient(145deg, #111525, #090d18);
        }

        .provider-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .provider-icon {
          color: #c084fc;
          font-size: 27px;
        }

        .provider-number {
          color: #65738b;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .provider-content h3 {
          margin: 25px 0 9px;
          color: #f5f0ff;
          font-size: 20px;
          letter-spacing: 1.5px;
        }

        .provider-content p {
          min-height: 38px;
          margin: 0;
          color: #929eb3;
          font-size: 11px;
          line-height: 1.7;
        }

        .provider-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 25px;
          padding-top: 14px;
          border-top: 1px solid #ffffff12;
          color: #c084fc;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .provider-arrow {
          font-size: 18px;
        }

        .deploy-footer {
          min-height: 90px;
          padding: 25px 8%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-top: 1px solid #ffffff12;
          color: #77869d;
          font-size: 9px;
          letter-spacing: 1px;
        }

        @keyframes providerBorderSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 800px) {
          .provider-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 520px) {
          .deploy-nav {
            padding: 17px 5%;
          }

          .deploy-hero {
            padding: 70px 6% 45px;
          }

          .provider-section {
            padding: 20px 6% 70px;
          }

          .provider-grid {
            grid-template-columns: 1fr;
            gap: 17px;
          }

          .provider-content {
            min-height: 205px;
          }

          .provider-heading {
            align-items: start;
            flex-direction: column;
          }

          .deploy-footer {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .provider-card::before {
            animation: none;
            background: #a855f7;
          }

          .provider-card,
          .provider-card:hover {
            transform: none;
          }
        }
      `}</style>
    </main>
  );
}
