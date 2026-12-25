import Link from "next/link";
export default function Missing() {
  return (
    <main className="panel">
      <h1>Page not found</h1>
      <Link href="/">FinGuide</Link>
    </main>
  );
}
