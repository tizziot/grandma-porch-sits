import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { PorchLayout } from "@/components/PorchLayout";
import { supabase } from "@/integrations/supabase/client";
import { getAdminOverview } from "@/lib/admin.functions";
import { weatherEmoji } from "@/lib/device";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Administrator | Porch — Grandma's Wisdom" },
      { name: "description", content: "Private administrator view of Porch." },
      { property: "og:title", content: "Administrator | Porch" },
      { property: "og:description", content: "Private administrator view of Porch." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchOverview = useServerFn(getAdminOverview);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-overview", user.id],
    queryFn: () => fetchOverview(),
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <PorchLayout>
      <div className="mt-2 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Administrator</h2>
        <button onClick={signOut} className="rounded-full border border-border px-4 py-1.5 text-base">
          Sign out
        </button>
      </div>
      <p className="mt-1 text-sm break-all text-muted-foreground">Signed in as {user.email}</p>

      {isLoading ? (
        <p className="mt-8 text-center text-muted-foreground">Opening the porch records…</p>
      ) : error ? (
        <p className="mt-8 text-center text-destructive">Couldn&apos;t open the porch records.</p>
      ) : !data?.isAdmin ? (
        <div className="porch-card mt-6 p-5 text-center">
          <p className="text-lg font-semibold">This account isn&apos;t an administrator.</p>
          <p className="mt-2 text-muted-foreground">
            Ask the owner of Porch to give this email administrator access.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="porch-card p-4 text-center">
              <p className="font-display text-3xl font-semibold">{data.total}</p>
              <p className="text-sm text-muted-foreground">porch sits</p>
            </div>
            <div className="porch-card p-4 text-center">
              <p className="font-display text-3xl font-semibold">{data.visitors}</p>
              <p className="text-sm text-muted-foreground">recent visitors</p>
            </div>
          </div>

          {data.entries.length === 0 ? (
            <p className="mt-8 text-center text-muted-foreground">No porch sits yet.</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {data.entries.map((entry) => (
                <li key={entry.id} className="porch-card p-4">
                  <p className="text-sm text-muted-foreground">
                    {new Date(entry.created_at).toLocaleString()}{" "}
                    {entry.weather ? weatherEmoji(entry.weather) : ""}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap">{entry.text}</p>
                  <p className="mt-3 border-t border-border pt-3 text-base whitespace-pre-wrap text-muted-foreground">
                    {entry.grandma_response}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </PorchLayout>
  );
}
