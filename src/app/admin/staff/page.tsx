"use client";

import { useEffect, useState } from "react";
import { WebShell } from "@/components/layout/WebShell";
import { RequireAuth } from "@/components/RequireAuth";
import { useApp } from "@/context/AppContext";
import { createStaffAuthUser } from "@/lib/staff-provision";

export default function AdminStaffPage() {
  const { firestore, role } = useApp();
  const [staff, setStaff] = useState<{ id: string; email: string }[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return firestore.subscribeStaffDirectory((rows) =>
      setStaff(rows.map((r) => ({ id: r.id, email: r.email }))),
    );
  }, [firestore]);

  async function createStaff(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const uid = await createStaffAuthUser(email, password);
      await firestore.provisionStaffUserDocument(uid, email);
      setEmail("");
      setPassword("");
      setConfirm("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  if (role !== "admin") {
    return (
      <RequireAuth>
        <WebShell title="Staff accounts">
          <p className="text-white/50">Admin access required.</p>
        </WebShell>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <WebShell
        title="Staff accounts"
        subtitle="Create credentials for new staff members"
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
          <form onSubmit={createStaff} className="card p-6">
            <h2 className="font-bold text-[var(--display)]">Create staff account</h2>
            <p className="mt-1 text-sm text-white/45">
              Creates Firebase Auth + Firestore profile
            </p>
            <div className="mt-5 space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">Confirm password</label>
                <input
                  className="input"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>
              {error ? <p className="alert-error">{error}</p> : null}
              <button type="submit" className="btn btn-primary w-full" disabled={busy}>
                {busy ? "Creating…" : "Create account"}
              </button>
            </div>
          </form>

          <section className="card overflow-hidden">
            <div className="border-b border-[var(--border)] px-6 py-4">
              <h2 className="font-bold">Staff directory</h2>
              <p className="text-sm text-white/45">{staff.length} accounts</p>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>User ID</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium">{s.email || "—"}</td>
                    <td className="font-mono text-xs text-white/40">{s.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </WebShell>
    </RequireAuth>
  );
}
