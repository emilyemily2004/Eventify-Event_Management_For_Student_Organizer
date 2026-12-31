import { supabase } from "../../supabase";

export async function getPointCategories() {
  const { data, error } = await supabase
    .from("point_component")
    .select("component_id, component_name")
    .order("component_name", { ascending: true });

  if (error) {
    console.error("getPointCategories:", error.message);
    return [];
  }

  return data;
}

export async function getStudentPointsSummary(studentId) {
  const [
    { data: categories, error: catError },
    { data: registrations, error: regError },
  ] = await Promise.all([
    supabase
      .from("point_component")
      .select("component_id, component_name")
      .order("component_name", { ascending: true }),
    supabase
      .from("registrations")
      .select("attended, events(points, point_component)")
      .eq("student_id", studentId)
      .eq("attended", true),
  ]);

  if (catError || regError) {
    console.error(
      "getStudentPointsSummary:",
      catError?.message ?? regError?.message,
    );
    return { total: 0, byCategory: [] };
  }

  const earnedByCategoryId = {};
  let total = 0;

  for (const row of registrations) {
    const points = row.events?.points ?? 0;
    const categoryId = row.events?.point_component;
    if (points > 0 && categoryId) {
      total += points;
      earnedByCategoryId[categoryId] =
        (earnedByCategoryId[categoryId] ?? 0) + points;
    }
  }

  const byCategory = categories.map((c) => ({
    name: c.component_name,
    points: earnedByCategoryId[c.component_id] ?? 0,
  }));

  return { total, byCategory };
}
