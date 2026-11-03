"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useToast } from "@/components/ui/Toast";
import { csrfFetch } from "@/lib/csrfClient";

interface RevealSettings {
  enabled: boolean;
  hasPassword: boolean;
}

interface Props {
  onUpdate?: () => void;
}

export default function BotRevealTab({ onUpdate }: Props) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<RevealSettings>({
    enabled: false,
    hasPassword: false,
  });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/bot-control/reveal-settings");
      const data = await res.json();
      if (data.success) {
        setSettings({ enabled: data.enabled, hasPassword: data.hasPassword });
      }
    } catch {
      showToast("فشل تحميل الإعدادات", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async () => {
    setSaving(true);
    try {
      const res = await csrfFetch("/api/admin/bot-control/reveal-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !settings.enabled }),
      });
      const data = await res.json();
      if (data.success) {
        setSettings((s) => ({ ...s, enabled: data.enabled }));
        showToast(
          data.enabled
            ? "✅ تم تفعيل إخفاء اليوزرات"
            : "تم إيقاف إخفاء اليوزرات — اليوزرات ظاهرة الآن",
          data.enabled ? "success" : "success",
        );
        onUpdate?.();
      } else {
        showToast(data.message || "فشل تحديث الإعداد", "error");
      }
    } catch {
      showToast("حدث خطأ في الاتصال", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async () => {
    if (!password) {
      showToast("أدخل كلمة المرور", "error");
      return;
    }
    if (password.length < 6) {
      showToast("كلمة المرور يجب أن تكون 6 أحرف على الأقل", "error");
      return;
    }
    if (password !== confirmPassword) {
      showToast("كلمتا المرور غير متطابقتين", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await csrfFetch("/api/admin/bot-control/reveal-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setSettings((s) => ({ ...s, hasPassword: true }));
        setPassword("");
        setConfirmPassword("");
        showToast("✅ تم حفظ باسورد إظهار اليوزرات", "success");
        onUpdate?.();
      } else {
        showToast(data.message || "فشل حفظ كلمة المرور", "error");
      }
    } catch {
      showToast("حدث خطأ في الاتصال", "error");
    } finally {
      setSaving(false);
    }
  };

  const containerStyle: React.CSSProperties = {
    background: "rgba(10, 20, 40, 0.6)",
    border: "1px solid rgba(0, 229, 255, 0.15)",
    borderRadius: "20px",
    padding: "clamp(20px, 3vw, 35px)",
    maxWidth: "560px",
  };

  const labelStyle: React.CSSProperties = {
    color: "#8b949e",
    fontSize: "0.85rem",
    marginBottom: 6,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px",
    background: "rgba(0,0,0,0.5)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "10px",
    color: "#fff",
    fontFamily: "'Cairo', sans-serif",
    fontSize: "0.95rem",
  };

  const btnBase: React.CSSProperties = {
    padding: "12px 24px",
    borderRadius: "14px",
    border: "none",
    fontWeight: 700,
    fontSize: "0.95rem",
    cursor: saving ? "not-allowed" : "pointer",
    opacity: saving ? 0.6 : 1,
    fontFamily: "'Cairo', sans-serif",
    transition: "all 0.3s ease",
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <p style={{ color: "#8b949e", textAlign: "center" }}>
          جاري تحميل البيانات...
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div style={containerStyle}>
        <h3 style={{ color: "#00e5ff", fontSize: "1.2rem", marginBottom: 8 }}>
          🔒 باسورد إظهار يوزرات البوت
        </h3>
        <p style={{ color: "#8b949e", fontSize: "0.85rem", marginBottom: 24 }}>
          يخفي اليوزرات في صفحة التحكم بالبوت، ولا تظهر إلا بعد إدخال كلمة
          المرور
        </p>

        {/* حالة الخاصية */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "14px 18px",
            marginBottom: 20,
            background: settings.enabled
              ? "rgba(46, 160, 67, 0.1)"
              : "rgba(248, 81, 73, 0.08)",
            border: `1px solid ${
              settings.enabled
                ? "rgba(46, 160, 67, 0.3)"
                : "rgba(248, 81, 73, 0.25)"
            }`,
            borderRadius: "14px",
          }}
        >
          <div>
            <p
              style={{
                color: settings.enabled ? "#2ea043" : "#f85149",
                fontWeight: 700,
                margin: "0 0 4px",
              }}
            >
              {settings.enabled ? "🟢 خاصية الإخفاء مفعلة" : "🔴 خاصية الإخفاء متوقفة"}
            </p>
            <p style={{ color: "#8b949e", fontSize: "0.8rem", margin: 0 }}>
              {settings.enabled
                ? "اليوزرات مخفية في صفحة التحكم بالبوت"
                : "اليوزرات ظاهرة بدون كلمة مرور"}
            </p>
          </div>
          <button
            onClick={handleToggle}
            disabled={saving || !settings.hasPassword}
            style={{
              ...btnBase,
              padding: "8px 18px",
              background: settings.enabled
                ? "rgba(248, 81, 73, 0.1)"
                : "rgba(46, 160, 67, 0.1)",
              border: `1px solid ${
                settings.enabled
                  ? "rgba(248, 81, 73, 0.35)"
                  : "rgba(46, 160, 67, 0.35)"
              }`,
              color: settings.enabled ? "#f85149" : "#2ea043",
              fontSize: "0.85rem",
            }}
          >
            {saving
              ? "⏳..."
              : settings.enabled
                ? "إيقاف"
                : "تفعيل"}
          </button>
        </div>

        {!settings.hasPassword && (
          <div
            style={{
              padding: "12px 16px",
              marginBottom: 20,
              background: "rgba(255, 202, 40, 0.08)",
              border: "1px solid rgba(255, 202, 40, 0.2)",
              borderRadius: "12px",
            }}
          >
            <p style={{ color: "#ffca28", fontWeight: 600, margin: 0 }}>
              ⚠️ يجب تعيين باسورد أولاً قبل تفعيل الخاصية
            </p>
          </div>
        )}

        {/* تعيين / تغيير الباسورد */}
        <div style={{ marginBottom: 8 }}>
          <p style={labelStyle}>
            {settings.hasPassword
              ? "باسورد إظهار اليوزرات (للتغيير أدخل باسورداً جديداً)"
              : "تعيين باسورد إظهار اليوزرات"}
          </p>
          <input
            type="password"
            placeholder="كلمة المرور (6 أحرف على الأقل)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ ...inputStyle, marginBottom: 10 }}
          />
          <input
            type="password"
            placeholder="تأكيد كلمة المرور"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={{ ...inputStyle, marginBottom: 14 }}
          />
          <button
            onClick={handleSavePassword}
            disabled={saving}
            style={{
              ...btnBase,
              background: "linear-gradient(135deg, #00e5ff, #0096cc)",
              color: "#fff",
              width: "100%",
              boxShadow: "0 6px 25px rgba(0,229,255,0.25)",
            }}
          >
            {saving ? "⏳ جاري الحفظ..." : "💾 حفظ الباسورد"}
          </button>
          <p
            style={{
              color: "#484f6a",
              fontSize: "0.75rem",
              margin: "10px 0 0",
              textAlign: "center",
            }}
          >
            يمكنك تغيير الباسورد في أي وقت من هذا التبويب
          </p>
        </div>
      </div>
    </motion.div>
  );
}
