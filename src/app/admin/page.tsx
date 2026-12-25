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
        .range(page * 20, page * 20 + 19);
      if (active) {
        setReports(result.data ?? []);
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
            onClick={async () => {
              const { data, error } = await db
                .from("feedback")
                .update({ resolved: !report.resolved })
                .eq("id", report.id)
                .select("resolved")
                .single();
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
      <button disabled={!page} onClick={() => setPage(page - 1)}>
        Previous
      </button>
      <button disabled={reports.length < 20} onClick={() => setPage(page + 1)}>
        Next
      </button>
    </main>
  );
}
