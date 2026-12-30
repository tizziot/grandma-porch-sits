import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (roleError) throw new Error("Couldn't check your access.");
    if (!isAdmin) return { isAdmin: false as const };

    // Row access is enforced by the database: only administrators can read every entry.
    const { data: rows, error, count } = await supabase
      .from("entries")
      .select("id, device_id, text, grandma_response, weather, created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error("Couldn't open the porch records.");

    const entries = rows ?? [];
    return {
      isAdmin: true as const,
      total: count ?? entries.length,
      visitors: new Set(entries.map((e) => e.device_id)).size,
      entries: entries.map(({ device_id: _deviceId, ...rest }) => rest),
    };
  });
