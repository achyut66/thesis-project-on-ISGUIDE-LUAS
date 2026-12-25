"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="panel">
      <h1>Unable to display this page</h1>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
