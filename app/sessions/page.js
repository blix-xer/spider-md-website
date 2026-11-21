
"use client";

import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import styles from "./session-studio.module.css";

async function requestApi(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.status === false) {
    throw new Error(
      result?.error || "The session request could not be completed."
    );
  }

  return result;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString();
}

function normalizeStatus(status) {
  return String(status || "").toLowerCase();
}

function isTerminal(status) {
  return [
    "connected",
    "failed",
    "cancelled",
    "expired",
    "closed",
    "logged_out",
    "disconnected",
  ].includes(normalizeStatus(status));
}

function normalizePairing(result) {
  return {
    attemptId: result?.attemptId || null,
    method: result?.method || null,
    status: normalizeStatus(result?.status) || "starting",
    qr: result?.qr || null,
    pairingCode: result?.pairingCode || null,
    sessionId: result?.sessionId || null,
    whatsappJid: result?.whatsappJid || null,
    error: result?.error || null,
    createdAt: result?.createdAt || null,
    updatedAt: result?.updatedAt || null,
  };
}

export default function SessionStudio() {
  const [phone, setPhone] = useState("");
  const [activeTab, setActiveTab] = useState("Dashboard");

  const [sessions, setSessions] = useState([]);
  const [pairing, setPairing] = useState(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const navigation = [
    ["⌂", "Dashboard"],
    ["◈", "WhatsApp Sessions"],
    ["⌘", "Plugin Marketplace"],
    ["⚙", "Settings"],
  ];

  const refreshSessions = useCallback(async () => {
    const result = await requestApi("/api/auth/sessions");

    const updatedSessions = Array.isArray(result.sessions)
      ? result.sessions
      : [];

    setSessions(updatedSessions);

    return updatedSessions;
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadInitialData() {
      try {
        await refreshSessions();
      } catch (err) {
        if (mounted) {
          setError(
            err.message || "Unable to load session history."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadInitialData();

    return () => {
      mounted = false;
    };
  }, [refreshSessions]);

  /*
   * Poll one pairing attempt until it reaches a terminal state.
   * The effect intentionally depends on attemptId only, so status
   * updates do not repeatedly restart the polling interval.
   */
  useEffect(() => {
    const attemptId = pairing?.attemptId;

    if (!attemptId || isTerminal(pairing.status)) {
      return;
    }

    let active = true;
    let polling = false;
    let finished = false;
    let timer = null;

    async function checkPairing() {
      if (!active || polling || finished) {
        return;
      }

      polling = true;

      try {
        const result = await requestApi(
          `/api/auth/sessions?attemptId=${encodeURIComponent(
            attemptId
          )}`
        );

        if (!active || !result?.pairing) {
          return;
        }

        const updatedPairing = normalizePairing(result.pairing);

        if (updatedPairing.attemptId !== attemptId) {
          return;
        }

        setPairing((current) => {
          if (current?.attemptId !== attemptId) {
            return current;
          }

          return {
            ...current,
            ...updatedPairing,
          };
        });

        const status = updatedPairing.status;

        if (status === "connected") {
          finished = true;

          setNotice("WhatsApp connected successfully.");
          setError("");

          if (timer) {
            clearInterval(timer);
          }

          try {
            await refreshSessions();
          } catch (err) {
            console.error(
              "[SESSION STUDIO] History refresh:",
              err
            );
          }

          return;
        }

        if (isTerminal(status)) {
          finished = true;

          if (timer) {
            clearInterval(timer);
          }

          if (status !== "cancelled") {
            setError(
              updatedPairing.error ||
                `Pairing ${status.replace("_", " ")}.`
            );
          }

          return;
        }

        if (updatedPairing.error) {
          setError(updatedPairing.error);
        }
      } catch (err) {
        if (active) {
          console.error(
            "[SESSION STUDIO] Pairing status:",
            err
          );
        }
      } finally {
        polling = false;
      }
    }

    checkPairing();

    timer = setInterval(checkPairing, 2000);

    return () => {
      active = false;

      if (timer) {
        clearInterval(timer);
      }
    };
  }, [pairing?.attemptId, refreshSessions]);

  async function startPairing(action, extra = {}) {
    if (busy) return;

    setBusy(true);
    setError("");
    setNotice("");
    setPairing(null);

    try {
      const result = await requestApi(
        "/api/auth/sessions",
        {
          method: "POST",
          body: JSON.stringify({
            action,
            ...extra,
          }),
        }
      );

      const newPairing = normalizePairing(result);

      if (!newPairing.attemptId) {
        throw new Error(
          "The Session Service did not return a pairing attempt ID."
        );
      }

      setPairing(newPairing);

      setNotice(
        action === "start-qr"
          ? "QR pairing started. Waiting for your WhatsApp QR code."
          : "Phone pairing started. Waiting for your pairing code."
      );
    } catch (err) {
      setError(
        err.message || "Unable to start pairing."
      );
    } finally {
      setBusy(false);
    }
  }

  async function cancelPairing() {
    if (!pairing?.attemptId || busy) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await requestApi(
        "/api/auth/sessions",
        {
          method: "POST",
          body: JSON.stringify({
            action: "cancel-pairing",
            attemptId: pairing.attemptId,
          }),
        }
      );

      if (result.cancelled !== true) {
        throw new Error(
          "The pairing attempt could not be cancelled. It may already be connected or finished."
        );
      }

      setPairing((current) => {
        if (current?.attemptId !== pairing.attemptId) {
          return current;
        }

        return {
          ...current,
          status: "cancelled",
          qr: null,
          pairingCode: null,
        };
      });

      setNotice("Pairing attempt cancelled.");
    } catch (err) {
      setError(
        err.message || "Unable to cancel pairing."
      );
    } finally {
      setBusy(false);
    }
  }

  async function revokeSession(sessionId) {
    if (busy) return;

    const confirmed = window.confirm(
      "Are you sure you want to disconnect this WhatsApp session?"
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await requestApi(
        "/api/auth/sessions",
        {
          method: "POST",
          body: JSON.stringify({
            action: "revoke-session",
            sessionId,
          }),
        }
      );

      await refreshSessions();

      setNotice("WhatsApp session disconnected.");
    } catch (err) {
      setError(
        err.message || "Unable to disconnect this session."
      );
    } finally {
      setBusy(false);
    }
  }

  const activeAttempt =
    pairing?.attemptId && !isTerminal(pairing.status);

  const connectedSessions = sessions.filter(
    (session) => session.status === "active"
  );

  const connectionLabel =
    connectedSessions.length > 0
      ? "● CONNECTED"
      : activeAttempt
        ? "● PAIRING"
        : "● NOT CONNECTED";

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
              type="button"
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <span className={styles.onlineDot} />
          SESSION SERVICE
          <strong>BACKEND CONNECTED</strong>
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
              {connectionLabel}
            </span>
          </div>

          {error && (
            <div className={styles.actionMessage} role="alert">
              {error}
            </div>
          )}

          {notice && (
            <div
              className={`${styles.actionMessage} ${styles.successMessage}`}
              role="status"
            >
              {notice}
            </div>
          )}

          <div className={styles.connectionCard}>
            <div className={styles.cardHeading}>
              <div>
                <span className={styles.cardIcon}>◈</span>
                <h2>WhatsApp Connection</h2>
                <p>Choose your preferred connection method.</p>
              </div>

              <span className={styles.secureBadge}>
                SECURE CONNECTION
              </span>
            </div>

            <div className={styles.pairingGrid}>
              <div className={styles.pairingPanel}>
                <div className={styles.panelTitle}>
                  <span>01 / QR CONNECTION</span>
                  <span className={styles.liveTag}>LIVE QR</span>
                </div>

                <div className={styles.qrFrame}>
                  {pairing?.qr && !isTerminal(pairing.status) ? (
                    <QRCodeSVG
                      value={pairing.qr}
                      size={190}
                      level="M"
                      marginSize={2}
                      bgColor="#ffffff"
                      fgColor="#080d1b"
                      className={styles.qrCode}
                    />
                  ) : (
                    <div className={styles.qrPlaceholder}>
                      <span>◈</span>
                      <strong>
                        {activeAttempt
                          ? "WAITING FOR QR"
                          : "QR NOT AVAILABLE"}
                      </strong>
                      <small>
                        {activeAttempt
                          ? "The pairing service is preparing your QR."
                          : "Start QR pairing to generate a code."}
                      </small>
                    </div>
                  )}
                </div>

                <button
                  className={styles.generateButton}
                  type="button"
                  disabled={busy || Boolean(activeAttempt)}
                  onClick={() => startPairing("start-qr")}
                >
                  {busy
                    ? "PLEASE WAIT..."
                    : "START QR PAIRING ↗"}
                </button>

                <p className={styles.helperText}>
                  Open WhatsApp on your phone, select Linked Devices, and
                  scan the QR code when it appears.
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
                    autoComplete="tel-national"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(event) =>
                      setPhone(
                        event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10)
                      )
                    }
                    aria-label="WhatsApp phone number"
                    disabled={busy || Boolean(activeAttempt)}
                  />
                </div>

                <button
                  className={styles.generateButton}
                  type="button"
                  disabled={
                    busy ||
                    Boolean(activeAttempt) ||
                    phone.length !== 10
                  }
                  onClick={() =>
                    startPairing("start-phone", {
                      phoneNumber: `+91${phone}`,
                    })
                  }
                >
                  {busy
                    ? "PLEASE WAIT..."
                    : "GENERATE PAIRING CODE ↗"}
                </button>

                <div className={styles.generatedCode}>
                  <span>YOUR PAIRING CODE</span>

                  <strong>
                    {pairing?.pairingCode || "•••• ••••"}
                  </strong>

                  <small>
                    {pairing?.pairingCode
                      ? "Enter this code in WhatsApp Linked Devices."
                      : "Your code will appear here when generated."}
                  </small>
                </div>

                <p className={styles.helperText}>
                  Enter your 10-digit phone number. The +91 country
                  prefix is added automatically.
                </p>
              </div>
            </div>

            {pairing?.attemptId && (
              <div className={styles.pairingControls}>
                <span>
                  PAIRING STATUS:{" "}
                  <strong>
                    {String(pairing.status || "pending").toUpperCase()}
                  </strong>
                </span>

                {activeAttempt && (
                  <button
                    type="button"
                    className={styles.disconnectButton}
                    disabled={busy}
                    onClick={cancelPairing}
                  >
                    CANCEL PAIRING
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={styles.sectionTitle}>
            <span>03 / ACCOUNT OVERVIEW</span>
            <h2>Account &amp; Session Details</h2>
          </div>

          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span>GITHUB PROFILE</span>
              <strong>Authenticated</strong>
              <small>Your signed-in GitHub account</small>
            </div>

            <div className={styles.statCard}>
              <span>CONNECTION STATUS</span>
              <strong className={styles.disconnected}>
                {connectedSessions.length > 0
                  ? "Connected"
                  : activeAttempt
                    ? "Pairing"
                    : "Not Connected"}
              </strong>
              <small>
                {connectedSessions.length} active session(s)
              </small>
            </div>

            <div className={styles.statCard}>
              <span>SESSION UPTIME</span>
              <strong>-- : -- : --</strong>
              <small>Uptime monitoring not yet available</small>
            </div>
          </div>

          <div className={styles.historyCard}>
            <div className={styles.historyHeading}>
              <div>
                <span>04 / YOUR ACTIVITY</span>
                <h2>Session History</h2>
              </div>

              <span className={styles.historyCount}>
                {sessions.length} SESSION(S)
              </span>
            </div>

            {loading ? (
              <div className={styles.emptyHistory}>
                <strong>Loading session history...</strong>
              </div>
            ) : sessions.length === 0 ? (
              <div className={styles.emptyHistory}>
                <span>◷</span>
                <strong>No session history</strong>
                <small>Your previous sessions will appear here.</small>
              </div>
            ) : (
              <div className={styles.sessionList}>
                {sessions.map((session) => (
                  <div
                    className={styles.sessionRow}
                    key={session.sessionId}
                  >
                    <div className={styles.sessionMeta}>
                      <strong>
                        {session.whatsappJid || "WhatsApp session"}
                      </strong>

                      <small>
                        {session.sessionId || "Session ID unavailable"}
                      </small>

                      <small>
                        {formatDate(session.createdAt)}
                      </small>

                      <span>
                        {String(session.status || "unknown").toUpperCase()}
                      </span>
                    </div>

                    {session.status === "active" && session.sessionId && (
                      <button
                        type="button"
                        className={styles.disconnectButton}
                        disabled={busy}
                        onClick={() => revokeSession(session.sessionId)}
                      >
                        DISCONNECT
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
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

