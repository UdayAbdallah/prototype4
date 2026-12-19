import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div className="space-y-3">
        <p className="text-5xl font-semibold text-fg">404</p>
        <p className="text-fg-muted">This page does not exist.</p>
        <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
          Go to the dashboard
        </Link>
      </div>
    </main>
  );
}
