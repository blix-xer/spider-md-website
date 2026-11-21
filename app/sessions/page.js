
"use client";

import { useState } from "react";
import styles from "./session-studio.module.css";

export default function SessionStudio() {
  const [phone, setPhone] = useState("");
  const [activeTab, setActiveTab] = useState("Dashboard");

  const navigation = [
    ["⌂", "Dashboard"],
    ["◈", "WhatsApp Sessions"],
    ["⌘", "Plugin Marketplace"],
    ["⚙", "Settings"],
  ];

  return (
    <main className={styles.studio}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>S</span>
          <div>
            <strong>SPIDER-MD</strong>
            <small>SESSION STUDIO</small>
          </div>
        </div>

        <div className={styles.navLabel}>WORKSPACE</div>

        <nav className={styles.navigation}>
          {navigation.map(([icon, label]) => (
            <button
              key={label}
              className={`${styles.navItem} ${
                activeTab === label ? styles.active : ""
              }`}
              onClick={() => setActiveTab(label)}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <span className={styles.onlineDot} />
          SESSION SERVICE
          <strong>BACKEND SETUP</strong>
        </div>
      </aside>

      <section className={styles.mainContent}>
        <header className={styles.topbar}>
          <div>
            <span className={styles.breadcrumb}>SPIDER-MD /</span>
            <strong> {activeTab}</strong>
          </div>
          <div className={styles.profile}>
            <span className={styles.avatar}>S</span>
            <span>GitHub Account</span>
          </div>
        </header>

        <div className={styles.content}>
          <div className={styles.heading}>
            <div>
              <span className={styles.eyebrow}>
                ◆ CONTROL YOUR ECOSYSTEM
              </span>
              <h1>SESSION STUDIO</h1>
              <p>
                Connect, monitor and manage your SPIDER-MD WhatsApp session.
              </p>
            </div>
            <span className={styles.statusBadge}>
              ● NOT CONNECTED
            </span>
          </div>

          <div className={styles.connectionCard}>
            <div className={styles.cardHeading}>
              <div>
                <span className={styles.cardIcon}>◈</span>
                <h2>WhatsApp Connection</h2>
                <p>Choose your preferred connection method.</p>
              </div>
              <span className={styles.secureBadge}>SECURE CONNECTION</span>
            </div>

            <div className={styles.pairingGrid}>
              <div className={styles.pairingPanel}>
                <div className={styles.panelTitle}>
                  <span>01 / QR CONNECTION</span>
                  <span className={styles.liveTag}>LIVE QR</span>
                </div>

                <div className={styles.qrFrame}>
                  <div className={styles.qrPlaceholder}>
                    <span>◈</span>
                    <strong>QR NOT AVAILABLE</strong>
                    <small>Waiting for pairing service</small>
                  </div>
                </div>

                <p className={styles.helperText}>
                  Your live WhatsApp QR code will appear here.
                </p>
              </div>

              <div className={styles.pairingPanel}>
                <div className={styles.panelTitle}>
                  <span>02 / PHONE PAIRING</span>
                  <span className={styles.codeTag}>PAIRING CODE</span>
                </div>

                <label className={styles.inputLabel}>
                  WHATSAPP PHONE NUMBER
                </label>

                <div className={styles.phoneInput}>
                  <span>+91</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value.replace(/\D/g, "").slice(0, 15))
                    }
                    aria-label="WhatsApp phone number"
                  />
                </div>

                <button
                  className={styles.generateButton}
                  type="button"
                  disabled
                >
                  GENERATE PAIRING CODE ↗
                </button>

                <div className={styles.generatedCode}>
                  <span>YOUR PAIRING CODE</span>
                  <strong>•••• ••••</strong>
                  <small>Available when pairing backend is connected</small>
                </div>

                <p className={styles.helperText}>
                  Enter your number with country code, then generate a real
                  pairing code when the service is ready.
                </p>
              </div>
            </div>
          </div>

          <div className={styles.sectionTitle}>
            <span>03 / ACCOUNT OVERVIEW</span>
            <h2>Account &amp; Session Details</h2>
          </div>

          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span>GITHUB PROFILE</span>
              <strong>Loading profile</strong>
              <small>Authentication integration pending</small>
            </div>

            <div className={styles.statCard}>
              <span>CONNECTION STATUS</span>
              <strong className={styles.disconnected}>Not Connected</strong>
              <small>Waiting for WhatsApp pairing</small>
            </div>

            <div className={styles.statCard}>
              <span>SESSION UPTIME</span>
              <strong>-- : -- : --</strong>
              <small>No active session</small>
            </div>
          </div>

          <div className={styles.historyCard}>
            <div className={styles.historyHeading}>
              <div>
                <span>04 / YOUR ACTIVITY</span>
                <h2>Session History</h2>
              </div>
              <span className={styles.historyCount}>RECENT SESSIONS</span>
            </div>

            <div className={styles.emptyHistory}>
              <span>◷</span>
              <strong>No session history loaded</strong>
              <small>Your previous sessions will appear here.</small>
            </div>

            <button
              type="button"
              className={styles.disconnectButton}
              disabled
            >
              DISCONNECT SESSION
            </button>
          </div>

          <footer className={styles.footer}>
            SPIDER-MD SESSION STUDIO
            <span>BUILT BY BLIX-XER</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
