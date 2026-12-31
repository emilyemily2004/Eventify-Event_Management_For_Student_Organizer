import { supabase } from "../../supabase";

export async function getOverview(organizerId) {
  const { data, error } = await supabase
    .rpc("get_organizer_overview", { p_organizer_id: organizerId })
    .single();
  if (error) {
    console.error("getOverview:", error.message);
    return {
      total_events: 0,
      total_registrations: 0,
      total_attended: 0,
      avg_turnout_rate: 0,
    };
  }
  return data;
}

export async function getRegistrationsByMonth(organizerId) {
  const { data, error } = await supabase.rpc("get_registrations_by_month", {
    p_organizer_id: organizerId,
  });
  if (error) {
    console.error("getRegistrationsByMonth:", error.message);
    return [];
  }
  return data;
}

export async function getCategoryBreakdown(organizerId) {
  const { data, error } = await supabase.rpc("get_category_breakdown", {
    p_organizer_id: organizerId,
  });
  if (error) {
    console.error("getCategoryBreakdown:", error.message);
    return [];
  }
  return data;
}

export async function getTimeSlotPerformance(organizerId) {
  const { data, error } = await supabase.rpc("get_organizer_time_slots", {
    p_organizer_id: organizerId,
  });
  if (error) {
    console.error("getTimeSlotPerformance:", error.message);
    return [];
  }
  return data;
}

export async function getAIInsight({ overview, categoryBreakdown, timeSlots }) {
  const { data, error } = await supabase.functions.invoke(
    "analyze-performance",
    {
      body: { overview, categoryBreakdown, timeSlots },
    },
  );
  if (error) {
    console.error("getAIInsight:", error.message);
    return null;
  }
  return data.insight;
}

