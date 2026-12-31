import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const apiKey = Deno.env.get("GEMINI_API_KEY");

serve(async (req) => {
  const { overview, categoryBreakdown, timeSlots } = await req.json();

  const totalPastEvents = timeSlots.reduce(
    (sum: number, t: any) => sum + t.event_count,
    0,
  );

  const prompt = `You're analyzing a campus event organizer's performance data.

Overview: ${overview.total_events} events created, ${overview.total_registrations} total registrations, ${overview.avg_turnout_rate}% average turnout rate.

By category: ${JSON.stringify(categoryBreakdown)}

By day/time slot (only from past, completed events): ${JSON.stringify(timeSlots)}

In 2-4 short sentences, tell the organizer: (1) what's working well, (2) one concrete area to improve, and (3) if there are at least 3 completed events with time-slot data, suggest a better day/time for their next event and briefly say why. If there are fewer than 3 completed events, say honestly that there isn't enough history yet for a scheduling suggestion instead of guessing. Be direct and specific, not generic advice.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 2000 },
      }),
    },
  );

  if (!response.ok) {
    console.error(
      "Gemini call failed:",
      response.status,
      await response.text(),
    );
    return new Response(JSON.stringify({ insight: null }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const data = await response.json();
  const insight = data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;

  return new Response(JSON.stringify({ insight }), {
    headers: { "Content-Type": "application/json" },
  });
});
