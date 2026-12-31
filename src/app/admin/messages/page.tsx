"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { MESSAGE_STATUSES } from "@/lib/validation/schemas";
import type { MessageRow, MessageStatus } from "@/types/database";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("messages")
      .select("id, name, email, subject, message, status, created_at")
      .order("created_at", { ascending: false });
    setMessages((data as MessageRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("messages")
      .select("id, name, email, subject, message, status, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setMessages((data as MessageRow[]) ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function setStatus(id: string, status: MessageStatus) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("messages").update({ status }).eq("id", id);
    load();
  }

  async function remove(msg: MessageRow) {
    if (!window.confirm(`Delete message from ${msg.name}?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("messages").delete().eq("id", msg.id);
    load();
  }

  return (
    <AdminShell
      title="Messages"
      subtitle="General contact notes and open career introductions."
    >
      <div className="space-y-4">
        {loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
        ) : messages.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No general messages received yet.
          </p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h3 className="font-display text-lg font-bold text-navy-950">
                    {msg.subject}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {msg.name} ·{" "}
                    <a href={`mailto:${msg.email}`} className="text-electric-600 hover:underline">
                      {msg.email}
                    </a>{" "}
                    · {new Date(msg.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={msg.status}
                    onChange={(e) => setStatus(msg.id, e.target.value as MessageStatus)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                  >
                    {MESSAGE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(msg)}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">
                {msg.message}
              </p>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
