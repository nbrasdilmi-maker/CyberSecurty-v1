"use client";

import { useState } from "react";
import { csrfFetch } from "@/lib/csrfClient";

interface RevealPasswordModalProps {
  title: string;
  onVerified: () => void;
  onClose: () => void;
}

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

export default function RevealPasswordModal({
  title,
  onVerified,
  onClose,
}: RevealPasswordModalProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || verifying) return;
    setVerifying(true);
    setError("");
    try {
      const res = await csrfFetch("/api/admin/bot-control/reveal-settings/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (json.success) {
        onVerified();
      } else {
        setError(json.message || "فشل التحقق");
        setPassword("");
      }
    } catch {
      setError("حدث خطأ في الاتصال");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(4px)",
        padding: "16px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#0a1128",
          border: "1px solid rgba(0,229,255,0.25)",
          borderRadius: 20,
          boxShadow: "0 0 40px rgba(0,229,255,0.1)",
          padding: "28px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: "#00e5ff" }}>
              <ShieldCheckIcon />
            </span>
            <h3
              style={{
                color: "#e6edf3",
                fontSize: "1.05rem",
                fontWeight: 700,
                margin: 0,
              }}
            >
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#8b949e",
              cursor: "pointer",
              padding: 4,
              display: "flex",
            }}
            aria-label="إغلاق"
          >
            <XIcon />
          </button>
        </div>

        <p
          style={{
            color: "#8b949e",
            fontSize: "0.85rem",
            margin: "0 0 20px",
            lineHeight: 1.7,
          }}
        >
          هذه الهوية مخفية. أدخل باسورد إظهار يوزرات البوت لعرضها.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="باسورد إظهار اليوزرات"
              autoFocus
              disabled={verifying}
              style={{
                width: "100%",
                background: "#0d152e",
                border: error
                  ? "1px solid rgba(248,81,73,0.5)"
                  : "1px solid rgba(0,229,255,0.2)",
                borderRadius: 12,
                padding: "12px 44px 12px 14px",
                color: "#e6edf3",
                fontFamily: "'Cairo', sans-serif",
                fontSize: "0.95rem",
                outline: "none",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                color: "#8b949e",
                cursor: "pointer",
                padding: 4,
                display: "flex",
              }}
              aria-label={showPassword ? "إخفاء الباسورد" : "إظهار الباسورد"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
            {!showPassword && (
              <span
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#484f6a",
                  display: "flex",
                }}
              >
                <LockIcon />
              </span>
            )}
          </div>

          {error && (
            <p
              style={{
                color: "#f85149",
                fontSize: "0.8rem",
                margin: "10px 0 0",
              }}
            >
              {error}
            </p>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
            <button
              type="submit"
              disabled={verifying || !password.trim()}
              style={{
                flex: 1,
                padding: "12px",
                background: "linear-gradient(135deg, #00e5ff, #0096cc)",
                color: "#fff",
                border: "none",
                borderRadius: 12,
                fontWeight: 700,
                fontSize: "0.95rem",
                cursor: verifying || !password.trim() ? "not-allowed" : "pointer",
                opacity: verifying || !password.trim() ? 0.5 : 1,
                fontFamily: "'Cairo', sans-serif",
              }}
            >
              {verifying ? "جاري التحقق..." : "عرض الهوية"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={verifying}
              style={{
                padding: "12px 20px",
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#8b949e",
                borderRadius: 12,
                fontSize: "0.9rem",
                cursor: verifying ? "not-allowed" : "pointer",
                opacity: verifying ? 0.5 : 1,
                fontFamily: "'Cairo', sans-serif",
              }}
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
