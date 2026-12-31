import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const apiKey = Deno.env.get("GEMINI_API_KEY");

serve(async (req) => {
  const {
    mode,
    title,
    category,
    venue,
    start_date,
    end_date,
    start_time,
    end_time,
  } = await req.json();

  let prompt: string;
  let generationConfig: Record<string, unknown> = { maxOutputTokens: 2048 };

  if (mode === "description") {
    prompt = `Write a short, engaging event description (2-3 sentences, no headers, no markdown) for a campus event with these details:
Title: ${title}
Category: ${category || "General"}
Venue: ${venue || "TBD"}

Write it as if inviting students to attend. Don't repeat the title verbatim, don't invent specific facts not given (like guest names), 
keep it welcoming and concrete.
Respond with ONLY the description text, no quotes, no JSON, no preamble.`;
  } else if (mode === "agenda") {
    prompt = `Create a realistic run-of-show agenda for a campus event using the following details:

Title: ${title}
Category: ${category || "General"}
Venue: ${venue || "TBD"}
Start Date: ${start_date || "TBD"}
End Date: ${end_date || "TBD"}
Daily Start Time: ${start_time || "TBD"}
Daily End Time: ${end_time || "TBD"}

Instructions:
1. Compare the Start Date and End Date.
2. If they are the same calendar date, generate a ONE-DAY agenda: a flat list of 4-6 activity segments (registration, opening, 
main activities, breaks if suitable, closing), each with a "day" value of 1.
3. If they differ, generate a MULTI-DAY agenda: one entry per activity, each tagged with which day number it belongs to (1, 2, 3, ...) 
counting from Start Date to End Date inclusive. First day includes registration/opening, final day includes closing/wrap-up, middle days 
focus on core activities. Include breaks when the daily duration is long enough. Avoid exactly repeating the same activities every day unless appropriate.
4. Keep activity labels short, clear, and suitable for a campus event.
5. Do not invent specific information such as guest names, speakers, sponsors, or activities not supported by the event details.
6. Every "time" value must fall within the Daily Start Time and Daily End Time.
7. Each item's "time" must be a single start time (e.g. "9:00 AM"), not a range — do not write "9:00 AM - 9:45 AM". 
The next item's time implicitly marks when the previous one ends.

Return the full agenda as a flat array of items, each with day, time, and activity — do not group by day, do not add any other top-level fields.`;

    generationConfig = {
      ...generationConfig,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          agenda: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                day: { type: "INTEGER" },
                time: { type: "STRING" },
                activity: { type: "STRING" },
              },
              required: ["day", "time", "activity"],
            },
          },
        },
        required: ["agenda"],
      },
    };
  } else {
    return new Response(JSON.stringify({ error: "invalid mode" }), {
      status: 400,
    });
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig,
      }),
    },
  );

  if (!response.ok) {
    console.error(
      "Gemini call failed:",
      response.status,
      await response.text(),
    );
    return new Response(JSON.stringify({ error: "generation failed" }), {
      status: 502,
    });
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  console.log("finishReason:", candidate?.finishReason);

  const rawText = candidate?.content?.parts?.[0]?.text ?? "";

  if (mode === "description") {
    return new Response(JSON.stringify({ description: rawText.trim() }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const parsed = JSON.parse(rawText);
    return new Response(JSON.stringify({ agenda: parsed.agenda ?? [] }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("agenda JSON parse failed:", e.message, "raw:", rawText);
    return new Response(JSON.stringify({ agenda: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }
});
