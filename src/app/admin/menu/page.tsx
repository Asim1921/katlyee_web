"use client";

import { useEffect, useState } from "react";
import { WebShell } from "@/components/layout/WebShell";
import { RequireAuth } from "@/components/RequireAuth";
import { useApp } from "@/context/AppContext";
import { formatPkr } from "@/lib/currency";
import { MenuItem, computeMilitaryPrice } from "@/lib/models/types";

export default function AdminMenuPage() {
  const { firestore, role } = useApp();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [civilian, setCivilian] = useState("");
  const [messing, setMessing] = useState("0");

  useEffect(() => {
    return firestore.subscribeMenu(setItems);
  }, [firestore]);

  function openNew() {
    const maxSort = items.reduce((m, i) => Math.max(m, i.sortOrder), -1);
    setEditing({
      id: "",
      name: "",
      category: "General",
      priceCivilian: 0,
      priceMilitary: 0,
      messing: 0,
      sortOrder: maxSort + 1,
    });
    setName("");
    setCategory("General");
    setCivilian("");
    setMessing("0");
  }

  function openEdit(item: MenuItem) {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setCivilian(String(item.priceCivilian));
    setMessing(String(item.messing));
  }

  async function save() {
    if (!editing) return;
    const civ = Number.parseFloat(civilian);
    const mess = Number.parseFloat(messing) || 0;
    if (!name.trim() || Number.isNaN(civ)) return;
    const mil = computeMilitaryPrice(civ);
    if (editing.id) {
      await firestore.saveMenuItem({
        ...editing,
        name: name.trim(),
        category: category.trim(),
        priceCivilian: civ,
        priceMilitary: mil,
        messing: mess,
      });
    } else {
      await firestore.createMenuItem({
        name,
        category,
        priceCivilian: civ,
        priceMilitary: mil,
        sortOrder: editing.sortOrder,
        messing: mess,
      });
    }
    setEditing(null);
  }

  if (role !== "admin") {
    return (
      <RequireAuth>
        <WebShell title="Menu management">
          <p className="text-white/50">Admin access required.</p>
        </WebShell>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <WebShell
        title="Menu management"
        subtitle={`${items.length} items · edits apply to live POS immediately`}
        actions={
          <button type="button" className="btn btn-primary" onClick={openNew}>
            + Add item
          </button>
        }
      >
        <section className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Name</th>
                <th className="text-right">Civilian</th>
                <th className="text-right">Military</th>
                <th className="text-right">Messing</th>
                <th className="w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="text-white/50">{it.category}</td>
                  <td className="font-medium">{it.name}</td>
                  <td className="text-right">{formatPkr(it.priceCivilian)}</td>
                  <td className="text-right text-white/70">
                    {formatPkr(it.priceMilitary)}
                  </td>
                  <td className="text-right text-white/50">
                    {formatPkr(it.messing)}
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn btn-ghost text-xs"
                      onClick={() => openEdit(it)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger ml-1 text-xs"
                      onClick={() => {
                        if (confirm(`Remove “${it.name}”?`)) {
                          void firestore.deleteMenuItem(it.id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <form
              className="card-elevated w-full max-w-lg p-6"
              onSubmit={(e) => {
                e.preventDefault();
                void save();
              }}
            >
              <h3 className="text-lg font-bold">
                {editing.id ? "Edit menu item" : "New menu item"}
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label">Name</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Category</label>
                  <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Civilian price</label>
                  <input className="input" type="number" value={civilian} onChange={(e) => setCivilian(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Messing cost</label>
                  <input className="input" type="number" value={messing} onChange={(e) => setMessing(e.target.value)} />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        )}
      </WebShell>
    </RequireAuth>
  );
}
