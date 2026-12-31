import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  const payload = await req.json();
  const record = payload.record;

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data: profile } = await supabase
    .from("users")
    .select("notifications_muted")
    .eq("id", record.user_id)
    .single();

  if (profile?.notifications_muted) {
    return new Response("muted, push skipped", { status: 200 });
  }

  const { data: tokens } = await supabase
    .from("push_tokens")
    .select("expo_push_token")
    .eq("user_id", record.user_id);

  if (!tokens || tokens.length === 0)
    return new Response("no tokens", { status: 200 });

  const messages = tokens.map((t) => ({
    to: t.expo_push_token,
    title: record.title,
    body: record.body,
    data: { event_id: record.event_id, type: record.type },
  }));

  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(messages),
  });

  return new Response("ok", { status: 200 });
});
