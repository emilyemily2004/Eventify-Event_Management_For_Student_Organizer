import { supabase } from "../../supabase";

export async function getOrganizerStats(organizerId) {
  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select("id")
    .eq("organizer_id", organizerId);

  if (eventsError) {
    console.error("getOrganizerStats (events):", eventsError.message);
    return { eventCount: 0, registrationCount: 0 };
  }

  const eventIds = events.map((e) => e.id);
  if (eventIds.length === 0) return { eventCount: 0, registrationCount: 0 };

  const { count, error: regError } = await supabase
    .from("registrations")
    .select("id", { count: "exact", head: true })
    .in("event_id", eventIds);

  if (regError) {
    console.error("getOrganizerStats (registrations):", regError.message);
    return { eventCount: eventIds.length, registrationCount: 0 };
  }

  return { eventCount: eventIds.length, registrationCount: count ?? 0 };
}

