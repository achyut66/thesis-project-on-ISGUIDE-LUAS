"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Report = {
  id: string;
  topic: string;
  message: string;
  created_at: string;
  resolved: boolean;
};

export default function Review() {
  const [reports, setReports] = useState<Report[]>([]);
  const [status, setStatus] = useState("Loading…");
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [saving, setSaving] = useState(false);
  const db = createClient();

  useEffect(() => {
    let active = true;
    async function read() {
      const { data } = await db.auth.getUser();
      if (data.user?.app_metadata.finguide_role !== "reviewer") {
        location.replace("/");
        return;
      }
      const result = await db
        .from("feedback")
        .select("id,topic,message,created_at,resolved")
        .order("created_at", { ascending: false })
        .order("id")
        .range(page * 20, page * 20 + 20);
      if (active) {
        setReports(result.data?.slice(0, 20) ?? []);
        setHasNext((result.data?.length ?? 0) > 20);
        setStatus(result.error ? "Could not load reports." : "");
      }
    }
    void read();
    return () => {
      active = false;
    };
  }, [db, page]);

  return (
    <main className="panel">
      <h1>Review feedback</h1>
      <p role="status">{status}</p>
      {reports.map((report) => (
        <article key={report.id}>
          <h2>{report.topic}</h2>
          <time>{new Date(report.created_at).toLocaleString()}</time>
          <p className="whitespace-pre-wrap">{report.message}</p>
          <button
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              setStatus("");
              const { data, error } = await db
                .from("feedback")
                .update({ resolved: !report.resolved })
                .eq("id", report.id)
                .select("resolved")
                .single();
              setSaving(false);
              if (error) setStatus("Could not save.");
              else
                setReports((items) =>
                  items.map((item) =>
                    item.id === report.id ? { ...item, ...data } : item,
                  ),
                );
            }}
          >
            {report.resolved ? "Reopen" : "Resolve"}
          </button>
        </article>
      ))}
      <button disabled={!page || saving} onClick={() => setPage(page - 1)}>
        Previous
      </button>
      <button disabled={!hasNext || saving} onClick={() => setPage(page + 1)}>
        Next
      </button>
    </main>
  );
}
