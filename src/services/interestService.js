import { supabase } from "../../supabase";

export async function getInterests(userId) {
  const { data, error } = await supabase
    .from("user_interests")
    .select("category")
    .eq("student_id", userId);

  if (error) {
    console.error("getInterests:", error.message);
    return [];
  }
  return data.map((r) => r.category);
}

export async function saveInterests(userId, categories) {
  const { error: deleteError } = await supabase
    .from("user_interests")
    .delete()
    .eq("student_id", userId);

  if (deleteError) {
    console.error("saveInterests (clear):", deleteError.message);
    return false;
  }

  if (categories.length > 0) {
    const rows = categories.map((category) => ({
      student_id: userId,
      category,
    }));

    const { error: insertError } = await supabase
      .from("user_interests")
      .insert(rows);

    if (insertError) {
      console.error("saveInterests (insert):", insertError.message);
      return false;
    }
  }

  const { error: updateError } = await supabase
    .from("users")
    .update({ onboarding_completed: true })
    .eq("id", userId);

  if (updateError) {
    console.error("saveInterests (update):", updateError.message);
    return false;
  }

  return true;
}
