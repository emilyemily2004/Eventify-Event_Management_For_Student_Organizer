import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const apiKey = Deno.env.get("GEMINI_API_KEY");
const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

serve(async (req) => {
  const { studentId } = await req.json();

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data: interestRows, error: interestError } = await supabase
    .from("user_interests")
    .select("category")
    .eq("student_id", studentId);
  if (interestError)
    console.error("interests query failed:", interestError.message);
  const interests = (interestRows ?? []).map((r) => r.category);

  const { data: myRegs } = await supabase
    .from("registrations")
    .select("event_id")
    .eq("student_id", studentId);
  const joinedIds = new Set((myRegs ?? []).map((r) => r.event_id));

  const today = new Date().toISOString().split("T")[0];
  const { data: events, error: eventError } = await supabase
    .from("events")
    .select("id, title, description, category, start_date, end_date, venue")
    .gte("end_date", today)
    .order("start_date", { ascending: true })
    .limit(40);

  const candidates = (events ?? []).filter((e) => !joinedIds.has(e.id));

  if (candidates.length === 0) {
    return new Response(JSON.stringify({ recommendations: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const eventList = candidates
    .map(
      (e) =>
        `- id: ${e.id} | title: "${e.title}" | category: ${e.category} | description: ${e.description ?? "(none)"}`,
    )
    .join("\n");

  const prompt = `A student is interested in these categories: ${interests.join(", ") || "no stated interests"}.

Here is a list of upcoming campus events:
${eventList}

Pick the 5 events this student would most likely want to attend, based on their interests and each event's description (not just exact category matches — infer relevance from the description too). Respond ONLY with valid JSON, no markdown formatting, no preamble, in this exact shape:
{"recommendations": [{"id": "...", "reason": "one short sentence"}]}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 2048,
        },
      }),
    },
  );

  if (!response.ok) {
    const errBody = await response.text();
    console.error("Gemini call failed:", response.status, errBody);
    return new Response(JSON.stringify({ recommendations: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (e) {
    console.error("JSON parse failed:", e.message, "raw:", rawText);
    return new Response(JSON.stringify({ recommendations: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const eventById = Object.fromEntries(candidates.map((e) => [e.id, e]));
  const recommendations = (parsed.recommendations ?? [])
    .map((r: { id: string; reason: string }) => {
      const event = eventById[r.id];
      return event ? { ...event, reason: r.reason } : null;
    })
    .filter(Boolean);

  return new Response(JSON.stringify({ recommendations }), {
    headers: { "Content-Type": "application/json" },
  });
});
