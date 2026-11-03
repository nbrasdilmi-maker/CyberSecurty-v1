"use client";

import { useState } from "react";
import RevealPasswordModal from "./RevealPasswordModal";

interface HiddenIdentityProps {
  value: string;
  enabled: boolean;
  fallback?: string;
}

const LockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export default function HiddenIdentity({ value, enabled, fallback = "—" }: HiddenIdentityProps) {
  const [revealed, setRevealed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  if (!enabled) {
    return <span className="text-[#e6edf3]">{value || fallback}</span>;
  }

  if (revealed) {
    return (
      <span
        className="text-[#e6edf3] cursor-pointer"
        style={{ direction: "ltr", unicodeBidi: "embed" }}
        onClick={() => setRevealed(false)}
        title="اضغط لإخفائها مرة أخرى"
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {value || fallback}
          <span style={{ color: "#8b949e", display: "inline-flex" }}>
            <EyeIcon />
          </span>
        </span>
      </span>
    );
  }

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          background: "rgba(255,202,40,0.08)",
          border: "1px solid rgba(255,202,40,0.25)",
          borderRadius: 8,
          padding: "3px 10px",
          color: "#ffca28",
          cursor: "pointer",
          fontFamily: "'Cairo', sans-serif",
          fontSize: "0.85rem",
          transition: "all 0.2s",
        }}
        title="اضغط لإدخال الباسورد وعرض الهوية"
      >
        <span style={{ display: "inline-flex", color: "#ffca28" }}>
          <LockIcon />
        </span>
        <span style={{ letterSpacing: 1.5 }}>••••••</span>
      </button>

      {modalOpen && (
        <RevealPasswordModal
          title="عرض الهوية المخفية"
          onVerified={() => {
            setRevealed(true);
            setModalOpen(false);
          }}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
