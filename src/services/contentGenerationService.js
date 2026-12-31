import { supabase } from "../../supabase";

export async function generateEventDescription({ title, category, venue }) {
  const { data, error } = await supabase.functions.invoke(
    "generate-event-content",
    {
      body: { mode: "description", title, category, venue },
    },
  );
  if (error) {
    console.error("generateEventDescription:", error.message);
    return null;
  }
  return data.description;
}

export async function generateEventAgenda({
  title,
  category,
  start_date,
  end_date,
  start_time,
  end_time,
}) {
  const { data, error } = await supabase.functions.invoke(
    "generate-event-content",
    {
      body: {
        mode: "agenda",
        title,
        category,
        start_date: start_date?.toLocaleDateString(),
        end_date: end_date?.toLocaleDateString(),
        start_time: start_time?.toLocaleTimeString?.([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        end_time: end_time?.toLocaleTimeString?.([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    },
  );
  console.log("generateEventAgenda data:", data);
  if (error) {
    console.error("generateEventAgenda:", error.message);
    return [];
  }
  return data.agenda ?? [];
}
