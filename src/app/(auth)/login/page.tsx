import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { PipelinePreview } from "@/components/auth/pipeline-preview";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getCurrentUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in" };

function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-lg font-semibold", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-teal-400 text-teal-950">
        C
      </span>
      Cliently
    </div>
  );
}

export default async function LoginPage() {
  // Already signed in? Skip the login screen.
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="hidden flex-col justify-between bg-teal-950 p-12 text-teal-50 lg:flex">
        <Logo />
        <div className="max-w-md space-y-8">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">
            Every deal, in one place.
          </h2>
          <PipelinePreview />
        </div>
        <p className="text-sm text-teal-300">
          Track customers, deals, and tasks without switching tabs.
        </p>
      </section>

      <section className="relative flex items-center justify-center bg-surface px-6 py-12">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <Logo className="mb-10 text-fg lg:hidden" />
          <h1 className="text-2xl font-semibold tracking-tight text-fg">
            Sign in to your workspace
          </h1>
          <p className="mt-2 text-sm text-fg-muted">
            Enter your work email and password to continue.
          </p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
