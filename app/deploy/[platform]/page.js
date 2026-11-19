
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

const hostingPlatforms = {
  render: {
    name: "Render",
    category: "CLOUD HOSTING",
    description:
      "Deploy and run your SPIDER-MD bot using Render's cloud platform.",
    website: "https://render.com",
    features: [
      "Cloud-based deployment",
      "GitHub repository integration",
      "Automatic deployments",
      "Service monitoring",
    ],
    requirements: [
      "GitHub account",
      "SPIDER-MD repository",
      "Environment configuration",
    ],
  },
  koyeb: {
    name: "Koyeb",
    category: "CLOUD HOSTING",
    description:
      "Explore deploying SPIDER-MD on Koyeb's cloud infrastructure.",
    website: "https://www.koyeb.com",
    features: [
      "Cloud application hosting",
      "Git-based deployment options",
      "Application monitoring",
    ],
    requirements: [
      "Koyeb account",
      "GitHub repository",
      "Deployment configuration",
    ],
  },
  railway: {
    name: "Railway",
    category: "CLOUD HOSTING",
    description:
      "Explore hosting your SPIDER-MD project with Railway.",
    website: "https://railway.com",
    features: [
      "Project deployment",
      "GitHub integration",
      "Environment variables",
      "Deployment logs",
    ],
    requirements: [
      "Railway account",
      "GitHub repository",
      "Project configuration",
    ],
  },
  vps: {
    name: "VPS",
    category: "VIRTUAL PRIVATE SERVER",
    description:
      "Run SPIDER-MD on a virtual private server with your own server environment.",
    website: "https://www.digitalocean.com",
    features: [
      "Server-level control",
      "Custom runtime environment",
      "Persistent server processes",
    ],
    requirements: [
      "VPS provider account",
      "Server access",
      "Node.js environment",
      "Basic server administration",
    ],
  },
  termux: {
    name: "Termux",
    category: "ANDROID HOSTING",
    description:
      "Run SPIDER-MD locally on a supported Android device using Termux.",
    website: "https://termux.dev",
    features: [
      "Android-based environment",
      "Local project execution",
      "Command-line controls",
    ],
    requirements: [
      "Android device",
      "Termux",
      "Node.js",
      "Stable internet connection",
    ],
  },
  more: {
    name: "More Hosting Options",
    category: "OTHER PLATFORMS",
    description:
      "Explore additional hosting environments compatible with Node.js applications.",
    website: "https://nodejs.org",
    features: [
      "Explore other hosting providers",
      "Compare deployment environments",
      "Choose a suitable platform",
    ],
    requirements: [
      "Node.js support",
      "Persistent process support",
      "Required environment configuration",
    ],
  },
};

export default function HostingPage() {
  const params = useParams();
  const platform = String(params.platform || "").toLowerCase();
  const host = hostingPlatforms[platform];

  if (!host) {
    return (
      <main className="hosting-page">
        <Link href="/" className="back-link">← SPIDER-MD HOME</Link>
        <h1>HOSTING OPTION NOT FOUND</h1>
        <p>Please select a valid hosting platform.</p>
      </main>
    );
  }

  return (
    <main className="hosting-page">
      <nav className="hosting-nav">
        <Link href="/" className="hosting-brand">
          <span>S</span> SPIDER-MD
        </Link>
        <Link href="/" className="back-link">← BACK TO HOME</Link>
      </nav>

      <section className="hosting-hero">
        <div className="hosting-kicker">
          SPIDER-MD / HOSTING CENTER
        </div>

        <div className="hosting-category">{host.category}</div>

        <h1>
          DEPLOY WITH
          <br />
          <span>{host.name.toUpperCase()}.</span>
        </h1>

        <p>{host.description}</p>

        <div className="hosting-actions">
          <a
            href={host.website}
            target="_blank"
            rel="noopener noreferrer"
            className="hosting-primary"
          >
            VISIT OFFICIAL WEBSITE ↗
          </a>

          <a href="#guide" className="hosting-secondary">
            EXPLORE GUIDE ↓
          </a>
        </div>
      </section>

      <section className="hosting-details" id="guide">
        <div className="hosting-detail-card">
          <div className="hosting-kicker">01 / PLATFORM FEATURES</div>
          <h2>WHAT YOU GET.</h2>
          {host.features.map((feature, index) => (
            <div className="hosting-list-item" key={feature}>
              <span>0{index + 1}</span>
              {feature}
            </div>
          ))}
        </div>

        <div className="hosting-detail-card">
          <div className="hosting-kicker">02 / REQUIREMENTS</div>
          <h2>BEFORE YOU START.</h2>
          {host.requirements.map((requirement, index) => (
            <div className="hosting-list-item" key={requirement}>
              <span>0{index + 1}</span>
              {requirement}
            </div>
          ))}
        </div>
      </section>

      <section className="hosting-bottom">
        <div className="hosting-kicker">03 / YOUR NEXT STEP</div>
        <h2>READY TO DEPLOY?</h2>
        <p>
          Follow the platform's requirements and prepare your
          SPIDER-MD project for deployment.
        </p>
        <a
          href={host.website}
          target="_blank"
          rel="noopener noreferrer"
          className="hosting-primary"
        >
          OPEN {host.name.toUpperCase()} ↗
        </a>
      </section>

      <footer className="hosting-footer">
        SPIDER-MD · INDEPENDENTLY BUILT BY BLIX-XER
      </footer>

      <style jsx global>{`
        .hosting-page {
          min-height: 100vh;
          padding: 30px 7%;
          background: #070b14;
          color: #f4f7fb;
        }

        .hosting-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          border-bottom: 1px solid #1b2936;
          padding-bottom: 24px;
        }

        .hosting-brand {
          font-weight: 800;
          letter-spacing: 2px;
        }

        .hosting-brand span {
          display: inline-grid;
          place-items: center;
          width: 34px;
          height: 34px;
          margin-right: 8px;
          background: #47e6c1;
          color: #070b14;
          border-radius: 9px;
        }

        .back-link {
          color: #47e6c1;
          font-size: 11px;
          letter-spacing: 1px;
        }

        .hosting-hero {
          max-width: 850px;
          padding: 110px 0 85px;
        }

        .hosting-kicker,
        .hosting-category {
          color: #47e6c1;
          font-size: 11px;
          letter-spacing: 2px;
          margin-bottom: 22px;
        }

        .hosting-category {
          color: #8995a8;
          margin-bottom: 12px;
        }

        .hosting-hero h1 {
          font-size: clamp(42px, 8vw, 82px);
          line-height: 1.04;
          letter-spacing: -3px;
          margin: 0;
        }

        .hosting-hero h1 span,
        .hosting-detail-card h2 {
          color: #47e6c1;
        }

        .hosting-hero p,
        .hosting-bottom p {
          color: #9aa7b8;
          line-height: 1.9;
          max-width: 580px;
        }

        .hosting-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 30px;
        }

        .hosting-primary,
        .hosting-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 15px 20px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .hosting-primary {
          background: #47e6c1;
          color: #07100f;
        }

        .hosting-secondary {
          border: 1px solid #29443f;
          color: #47e6c1;
        }

        .hosting-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .hosting-detail-card {
          padding: 30px;
          border: 1px solid #1c3039;
          border-radius: 12px;
          background: #0b121e;
        }

        .hosting-detail-card h2,
        .hosting-bottom h2 {
          font-size: 25px;
          margin-bottom: 28px;
        }

        .hosting-list-item {
          display: flex;
          gap: 14px;
          padding: 17px 0;
          border-top: 1px solid #1b2936;
          color: #dce5ed;
          font-size: 13px;
        }

        .hosting-list-item span {
          color: #47e6c1;
          font-family: monospace;
        }

        .hosting-bottom {
          margin: 80px 0;
          padding: 45px;
          border: 1px solid #1c3039;
          border-radius: 12px;
          background: #0b121e;
        }

        .hosting-footer {
          padding: 25px 0;
          border-top: 1px solid #1b2936;
          color: #8995a8;
          font-size: 10px;
          letter-spacing: 2px;
          text-align: center;
        }

        @media (max-width: 650px) {
          .hosting-page {
            padding: 22px 5%;
          }

          .hosting-hero {
            padding: 75px 0 55px;
          }

          .hosting-details {
            grid-template-columns: 1fr;
          }

          .hosting-bottom {
            padding: 28px 22px;
          }

          .hosting-hero h1 {
            letter-spacing: -2px;
          }
        }
      `}</style>
    </main>
  );
}
