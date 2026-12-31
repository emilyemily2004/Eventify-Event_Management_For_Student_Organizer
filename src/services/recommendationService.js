import { supabase } from "../../supabase";

export async function getAIRecommendations(studentId) {
  const { data, error } = await supabase.functions.invoke("match-events", {
    body: { studentId },
  });

  if (error) {
    console.error("getAIRecommendations:", error.message);
    return [];
  }
  return data.recommendations ?? [];
}

