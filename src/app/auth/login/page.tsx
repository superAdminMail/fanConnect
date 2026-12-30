import type { Metadata } from "next";
import { LoginForm } from "../_components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in or create an account",
  description: "Access Administrative features.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </main>
  );
}
