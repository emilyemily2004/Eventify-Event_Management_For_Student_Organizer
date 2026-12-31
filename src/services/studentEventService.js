import { supabase } from "../../supabase";

export async function getEvents({ search = "", category = null } = {}) {
  let query = supabase
    .from("event_details")
    .select("*")
    .eq("state", "Upcoming")
    .order("start_date", { ascending: true });

  if (search) {
    query = query.or(
      `title.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`,
    );
  }

  const { data: events, error } = await query;
  if (error) {
    console.error("getEvents:", error.message);
    return [];
  }
  if (events.length === 0) return [];

  const withCounts = await Promise.all(
    events.map(async (e) => {
      const { data: count, error: countError } = await supabase.rpc(
        "get_event_attendee_count",
        { p_event_id: e.id },
      );
      if (countError)
        console.error("getEventAttendeeCount:", countError.message);
      return { ...e, attendee_count: count ?? 0 };
    }),
  );

  return withCounts;
}

export async function getEventById(id) {
  const { data, error } = await supabase
    .from("event_details")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("getEventById:", error.message);
    return null;
  }
  return data;
}

export async function getAttendeeCount(eventId) {
  const { count, error } = await supabase
    .from("registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId);

  if (error) {
    console.error("getAttendeeCount:", error.message);
    return 0;
  }
  return count ?? 0;
}

export async function isJoined(eventId, studentId) {
  const { data, error } = await supabase
    .from("registrations")
    .select("id")
    .eq("event_id", eventId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (error) {
    console.error("isJoined:", error.message);
    return false;
  }
  return !!data;
}

export async function joinEvent(eventId, studentId) {
  const { error } = await supabase
    .from("registrations")
    .insert({ event_id: eventId, student_id: studentId });

  if (error) {
    console.error("joinEvent:", error.message);
    return false;
  }
  return true;
}

export async function leaveEvent(eventId, studentId) {
  const { error } = await supabase
    .from("registrations")
    .delete()
    .eq("event_id", eventId)
    .eq("student_id", studentId);

  if (error) {
    console.error("leaveEvent:", error.message);
    return false;
  }
  return true;
}

export async function getMyRegistrations(studentId) {
  const { data, error } = await supabase
    .from("registrations")
    .select(
      "id, attended, registered_at, events(*, point_component(component_name))",
    )
    .eq("student_id", studentId)
    .order("events(start_date)", { ascending: true });

  if (error) {
    console.error("getMyRegistrations:", error.message);

    return [];
  }
  return data;
}

export async function cancelRegistration(registrationId) {
  const { error } = await supabase
    .from("registrations")
    .delete()
    .eq("id", registrationId);
  if (error) {
    console.error("cancelRegistration:", error.message);
    return false;
  }
  return true;
}

export async function getLiveAttendeeCount(eventId) {
  const { data, error } = await supabase.rpc("get_event_attendee_count", {
    p_event_id: eventId,
  });

  if (error) {
    console.error("getLiveAttendeeCount:", error.message);
    return null;
  }
  return data;
}
