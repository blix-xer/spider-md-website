
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

const hostingPlatforms = {
  render: {
    name: "Render",
    category: "CLOUD HOSTING",
    description: "Deploy and run your SPIDER-MD bot using Render's cloud platform.",
    website: "https://render.com",
    features: ["Cloud-based deployment", "GitHub repository integration", "Automatic deployments", "Service monitoring"],
    requirements: ["GitHub account", "SPIDER-MD repository", "Environment configuration"],
  },
  koyeb: {
    name: "Koyeb",
    category: "CLOUD HOSTING",
    description: "Explore deploying SPIDER-MD on Koyeb's cloud infrastructure.",
    website: "https://www.koyeb.com",
    features: ["Cloud application hosting", "Git-based deployment options", "Application monitoring"],
    requirements: ["Koyeb account", "GitHub repository", "Deployment configuration"],
  },
  railway: {
    name: "Railway",
    category: "CLOUD HOSTING",
    description: "Explore hosting your SPIDER-MD project with Railway.",
    website: "https://railway.com",
    features: ["Project deployment", "GitHub integration", "Environment variables", "Deployment logs"],
    requirements: ["Railway account", "GitHub repository", "Project configuration"],
  },
  vps: {
    name: "VPS",
    category: "VIRTUAL PRIVATE SERVER",
    description: "Run SPIDER-MD on a virtual private server with your own server environment.",
    website: "https://www.digitalocean.com",
    features: ["Server-level control", "Custom runtime environment", "Persistent server processes"],
    requirements: ["VPS provider account", "Server access", "Node.js environment", "Basic server administration"],
  },
  termux: {
    name: "Termux",
    category: "ANDROID HOSTING",
    description: "Run SPIDER-MD locally on a supported Android device using Termux.",
    website: "https://termux.dev",
    features: ["Android-based environment", "Local project execution", "Command-line controls"],
    requirements: ["Android device", "Termux", "Node.js", "Stable internet connection"],
  },
  more: {
    name: "More Hosting Options",
    category: "OTHER PLATFORMS",
    description: "Explore additional hosting environments compatible with Node.js applications.",
    website: "https://nodejs.org",
    features: ["Explore other hosting providers", "Compare deployment environments", "Choose a suitable platform"],
    requirements: ["Node.js support", "Persistent process support", "Required environment configuration"],
  },
};

function RenderDeployment() {
  const [mode, setMode] = useState("template");
  const [advanced, setAdvanced] = useState(false);
  const [repository, setRepository] = useState("new");
  const [notice, setNotice] = useState("");

  const [values, setValues] = useState({
    sessionId: "",
    databaseUrl: "",
    renderApi: "",
    appName: "",
  });

  const update = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setNotice("");
  };

  const fields = [
    { key: "sessionId", label: "SESSION_ID", placeholder: "Enter SESSION_ID", secret: true },
    { key: "databaseUrl", label: "DATABASE_URL", placeholder: "Enter DATABASE_URL", secret: true },
    { key: "renderApi", label: "RENDER_API", placeholder: "Enter RENDER_API", secret: true },
    { key: "appName", label: "RENDER_APP_NAME", placeholder: "Enter RENDER_APP_NAME", secret: false },
  ];

  const handleDeploy = (event) => {
    event.preventDefault();

    if (fields.some((field) => !values[field.key].trim())) {
      setNotice("Please complete all required fields before continuing.");
      return;
    }

    setNotice(
      "The deployment backend is not connected yet. Your values have not been sent or saved. Please wait for the secure deployment integration."
    );
  };

  return (
    <section className="render-deploy" id="render-deploy">
      <div className="hosting-kicker">SPIDER-MD / DEPLOYMENT CENTER</div>
      <h2 className="deploy-title">RENDER SETUP GUIDE</h2>
      <p className="deploy-description">
        Deploy your SPIDER-MD WhatsApp bot on Render using a guided setup.
        Configure your environment and prepare your deployment.
      </p>

      <div className="deploy-tabs">
        <button
          type="button"
          className={mode === "manual" ? "deploy-tab active" : "deploy-tab"}
          onClick={() => { setMode("manual"); setNotice(""); }}
        >
          MANUAL
        </button>
        <button
          type="button"
          className={mode === "template" ? "deploy-tab active" : "deploy-tab"}
          onClick={() => { setMode("template"); setNotice(""); }}
        >
          TEMPLATE
        </button>
      </div>

      {mode === "manual" ? (
        <div className="deploy-panel">
          <div className="hosting-kicker">MANUAL DEPLOYMENT</div>
          <h3>SET UP YOUR RENDER SERVICE.</h3>
          <ol className="manual-steps">
            <li><span>01</span><div><b>Login to Render</b><p>Open your Render dashboard and sign in.</p><a href="https://dashboard.render.com" target="_blank" rel="noopener noreferrer">OPEN RENDER DASHBOARD ↗</a></div></li>
            <li><span>02</span><div><b>Prepare your repository</b><p>Make sure your SPIDER-MD source repository is available on GitHub.</p></div></li>
            <li><span>03</span><div><b>Configure environment variables</b><p>Add the required SPIDER-MD environment variables in your Render service settings.</p></div></li>
            <li><span>04</span><div><b>Deploy your service</b><p>Connect your repository, review the service settings, and start deployment.</p></div></li>
          </ol>
        </div>
      ) : (
        <form className="deploy-panel" onSubmit={handleDeploy}>
          <div className="hosting-kicker">TEMPLATE DEPLOYMENT</div>
          <h3>CONFIGURE YOUR SPIDER-MD.</h3>
          <p className="panel-description">
            Complete the required settings. The secure deployment workflow will
            create a private repository and prepare your Render Blueprint.
          </p>

          <div className="deploy-step-heading">01 / ACCOUNT SETUP</div>
          <div className="setup-links">
            <a href="https://dashboard.render.com" target="_blank" rel="noopener noreferrer">LOGIN TO RENDER ↗</a>
            <a href="https://render.com/docs/your-first-deploy" target="_blank" rel="noopener noreferrer">RENDER DEPLOYMENT GUIDE ↗</a>
          </div>

          <div className="deploy-step-heading">02 / REPOSITORY SETUP</div>
          <div className="repository-options">
            <button type="button" className={repository === "new" ? "repo-option selected" : "repo-option"} onClick={() => setRepository("new")}>
              CREATE NEW REPO
            </button>
            <button type="button" className={repository === "existing" ? "repo-option selected" : "repo-option"} onClick={() => setRepository("existing")}>
              CONNECT EXISTING REPO
            </button>
          </div>
          <p className="field-help">
            {repository === "new"
              ? "A private GitHub repository will be created during the secure setup."
              : "Your existing GitHub repository will be selected during the secure setup."}
          </p>

          <div className="deploy-step-heading">03 / REQUIRED VARIABLES</div>
          <div className="deploy-fields">
            {fields.map((field) => (
              <label className="deploy-field" key={field.key}>
                <span>{field.label} <b>*</b></span>
                <input
                  type={field.secret ? "password" : "text"}
                  autoComplete="off"
                  placeholder={field.placeholder}
                  value={values[field.key]}
                  onChange={(event) => update(field.key, event.target.value)}
                  required
                />
                {field.key === "appName" && (
                  <small>Also used as the new repository's name and the Render Blueprint/service name.</small>
                )}
              </label>
            ))}
          </div>

          <button type="button" className="advanced-toggle" onClick={() => setAdvanced(!advanced)}>
            {advanced ? "− HIDE ADVANCED VARIABLES" : "+ SHOW ADVANCED VARIABLES"}
          </button>

          {advanced && (
            <div className="advanced-panel">
              <p>Additional environment variables will be configurable here when the secure backend is added.</p>
              <p>Do not paste passwords, API keys, or other secrets into this temporary interface.</p>
            </div>
          )}

          {notice && <div className="deploy-notice" role="status">{notice}</div>}

          <button className="deploy-submit" type="submit">
            PREPARE DEPLOYMENT →
          </button>

          <p className="deploy-footnote">
            SESSION_ID, DATABASE_URL, RENDER_API, and RENDER_APP_NAME are required.
            Actual deployment will be enabled after secure GitHub and Render
            authorization is implemented.
          </p>
        </form>
      )}
    </section>
  );
}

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
        <Link href="/" className="hosting-brand"><span>S</span> SPIDER-MD</Link>
        <Link href="/" className="back-link">← BACK TO HOME</Link>
      </nav>

      <section className="hosting-hero">
        <div className="hosting-kicker">SPIDER-MD / HOSTING CENTER</div>
        <div className="hosting-category">{host.category}</div>
        <h1>DEPLOY WITH<br /><span>{host.name.toUpperCase()}.</span></h1>
        <p>{host.description}</p>
        <div className="hosting-actions">
          <a href={host.website} target="_blank" rel="noopener noreferrer" className="hosting-primary">VISIT OFFICIAL WEBSITE ↗</a>
          <a href="#guide" className="hosting-secondary">EXPLORE GUIDE ↓</a>
        </div>
      </section>

      {platform === "render" && <RenderDeployment />}

      <section className="hosting-details" id="guide">
        <div className="hosting-detail-card">
          <div className="hosting-kicker">01 / PLATFORM FEATURES</div>
          <h2>WHAT YOU GET.</h2>
          {host.features.map((feature, index) => (
            <div className="hosting-list-item" key={feature}><span>0{index + 1}</span>{feature}</div>
          ))}
        </div>
        <div className="hosting-detail-card">
          <div className="hosting-kicker">02 / REQUIREMENTS</div>
          <h2>BEFORE YOU START.</h2>
          {host.requirements.map((requirement, index) => (
            <div className="hosting-list-item" key={requirement}><span>0{index + 1}</span>{requirement}</div>
          ))}
        </div>
      </section>

      <section className="hosting-bottom">
        <div className="hosting-kicker">03 / YOUR NEXT STEP</div>
        <h2>READY TO DEPLOY?</h2>
        <p>Follow the platform's requirements and prepare your SPIDER-MD project for deployment.</p>
        <a href={host.website} target="_blank" rel="noopener noreferrer" className="hosting-primary">OPEN {host.name.toUpperCase()} ↗</a>
      </section>

      <footer className="hosting-footer">SPIDER-MD · INDEPENDENTLY BUILT BY BLIX-XER</footer>

      <style jsx global>{`
        .hosting-page{min-height:100vh;padding:30px 7%;background:#070b14;color:#f4f7fb}
        .hosting-nav{display:flex;justify-content:space-between;align-items:center;gap:15px;border-bottom:1px solid #1b2936;padding-bottom:24px}
        .hosting-brand{font-weight:800;letter-spacing:2px}
        .hosting-brand span{display:inline-grid;place-items:center;width:34px;height:34px;margin-right:8px;background:#47e6c1;color:#070b14;border-radius:9px}
        .back-link{color:#47e6c1;font-size:11px;letter-spacing:1px}
        .hosting-hero{max-width:850px;padding:90px 0 65px}
        .hosting-kicker,.hosting-category{color:#47e6c1;font-size:11px;letter-spacing:2px;margin-bottom:22px}
        .hosting-category{color:#8995a8;margin-bottom:12px}
        .hosting-hero h1{font-size:clamp(42px,8vw,82px);line-height:1.04;letter-spacing:-3px;margin:0}
        .hosting-hero h1 span,.hosting-detail-card h2{color:#47e6c1}
        .hosting-hero p,.hosting-bottom p{color:#9aa7b8;line-height:1.9;max-width:580px}
        .hosting-actions{display:flex;flex-wrap:wrap;gap:14px;margin-top:30px}
        .hosting-primary,.hosting-secondary{display:inline-flex;align-items:center;justify-content:center;padding:15px 20px;border-radius:6px;font-size:11px;font-weight:700;letter-spacing:1px}
        .hosting-primary{background:#47e6c1;color:#07100f}
        .hosting-secondary{border:1px solid #29443f;color:#47e6c1}
        .hosting-details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:35px}
        .hosting-detail-card{padding:30px;border:1px solid #1c3039;border-radius:12px;background:#0b121e}
        .hosting-detail-card h2,.hosting-bottom h2{font-size:25px;margin-bottom:28px}
        .hosting-list-item{display:flex;gap:14px;padding:17px 0;border-top:1px solid #1b2936;color:#dce5ed;font-size:13px}
        .hosting-list-item span{color:#47e6c1;font-family:monospace}
        .hosting-bottom{margin:80px 0;padding:45px;border:1px solid #1c3039;border-radius:12px;background:#0b121e}
        .hosting-footer{padding:25px 0;border-top:1px solid #1b2936;color:#8995a8;font-size:10px;letter-spacing:2px;text-align:center}

        .render-deploy{max-width:900px;margin:0 auto 65px;padding:32px;border:1px solid #1c3039;border-radius:14px;background:#0b121e}
        .deploy-title{font-size:clamp(27px,5vw,42px);margin:0 0 12px}
        .deploy-description,.panel-description{color:#9aa7b8;line-height:1.8}
        .deploy-tabs{display:flex;gap:10px;margin:30px 0 20px;border-bottom:1px solid #263641}
        .deploy-tab{padding:14px 22px;background:transparent;border:0;border-bottom:2px solid transparent;color:#9aa7b8;font-weight:700;cursor:pointer}
        .deploy-tab.active{color:#47e6c1;border-bottom-color:#47e6c1}
        .deploy-panel{padding:24px 0}
        .deploy-panel h3{font-size:22px;margin:0 0 12px}
        .deploy-step-heading{margin:30px 0 15px;color:#47e6c1;font-size:11px;letter-spacing:2px}
        .setup-links,.repository-options{display:flex;flex-wrap:wrap;gap:12px}
        .setup-links a{color:#47e6c1;font-size:12px;padding:12px;border:1px solid #29443f;border-radius:6px}
        .repo-option{padding:13px 16px;border:1px solid #29443f;border-radius:6px;background:transparent;color:#b8c5d1;font-size:11px;font-weight:700;cursor:pointer}
        .repo-option.selected{border-color:#47e6c1;color:#47e6c1;background:#10221f}
        .field-help,.deploy-footnote{color:#8995a8;font-size:12px;line-height:1.7}
        .deploy-fields{display:grid;grid-template-columns:1fr 1fr;gap:18px}
        .deploy-field{display:flex;flex-direction:column;gap:9px;color:#dce5ed;font-size:12px;font-weight:700}
        .deploy-field span b{color:#47e6c1}
        .deploy-field input{width:100%;padding:15px;border:1px solid #263b46;border-radius:6px;background:#070d17;color:#f4f7fb;outline:none}
        .deploy-field input:focus{border-color:#47e6c1}
        .deploy-field input::placeholder{color:#667487}
        .deploy-field small{color:#8995a8;font-weight:400;line-height:1.6}
        .advanced-toggle{margin-top:24px;padding:12px 0;border:0;background:transparent;color:#47e6c1;font-size:12px;cursor:pointer}
        .advanced-panel{padding:15px;border:1px solid #263b46;border-radius:7px;color:#9aa7b8;font-size:12px;line-height:1.7}
        .deploy-notice{margin-top:20px;padding:15px;border:1px solid #8a7134;border-radius:7px;background:#211c10;color:#f0d99b;font-size:12px;line-height:1.7}
        .deploy-submit{width:100%;margin-top:24px;padding:17px;border:0;border-radius:6px;background:#47e6c1;color:#07100f;font-weight:800;letter-spacing:1px;cursor:pointer}
        .manual-steps{list-style:none;padding:0}
        .manual-steps li{display:flex;gap:18px;padding:20px 0;border-bottom:1px solid #1b2936}
        .manual-steps li>span{color:#47e6c1;font-family:monospace}
        .manual-steps b{color:#f4f7fb}
        .manual-steps p{color:#9aa7b8;font-size:13px;line-height:1.7}
        .manual-steps a{color:#47e6c1;font-size:11px}
        @media(max-width:650px){
          .hosting-page{padding:22px 5%}
          .hosting-hero{padding:65px 0 50px}
          .hosting-details,.deploy-fields{grid-template-columns:1fr}
          .hosting-bottom{padding:28px 22px}
          .hosting-hero h1{letter-spacing:-2px}
          .render-deploy{padding:22px 17px}
        }
      `}</style>
    </main>
  );
}
