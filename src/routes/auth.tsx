import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { PorchLayout } from "@/components/PorchLayout";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Administrator sign in | Porch — Grandma's Wisdom" },
      { name: "description", content: "Sign in to the Porch administrator area." },
      { property: "og:title", content: "Administrator sign in | Porch" },
      { property: "og:description", content: "Sign in to the Porch administrator area." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const goToAdmin = () => {
      if (active) navigate({ to: "/admin", replace: true });
    };
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) goToAdmin();
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) goToAdmin();
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  async function signIn() {
    setBusy(true);
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      setError("Sign in didn't go through. Please try again.");
      setBusy(false);
    }
  }

  return (
    <PorchLayout>
      <h2 className="mt-2 text-center text-2xl font-semibold">Administrator sign in</h2>
      <p className="mt-2 text-center text-muted-foreground">
        This door is just for the folks who look after the porch.
      </p>
      <button
        onClick={signIn}
        disabled={busy}
        className="mt-6 w-full rounded-2xl bg-primary px-6 py-4 text-lg font-semibold text-primary-foreground shadow-porch transition-transform active:scale-[0.98] disabled:opacity-70"
      >
        {busy ? "Opening the door…" : "Continue with Google"}
      </button>
      {error ? <p className="mt-3 text-center text-base text-destructive">{error}</p> : null}
    </PorchLayout>
  );
}
