import { supabase } from "../../supabase";

export async function getAttendees(eventId) {
  const { data, error } = await supabase
    .from("attendee_details")
    .select("*")
    .eq("event_id", eventId)
    .order("registered_at", { ascending: true });

  if (error) {
    console.error("getAttendees:", error.message);
    return [];
  }
  return data;
}

export async function setAttendance(registrationId, attended) {
  const { error } = await supabase
    .from("registrations")
    .update({ attended })
    .eq("id", registrationId);

  if (error) {
    console.error("setAttendance:", error.message);
    return false;
  }
  return true;
}

export async function getRegistrationStats(eventId) {
  const { data, error } = await supabase
    .from("registrations")
    .select("attended")
    .eq("event_id", eventId);

  if (error) {
    console.error("getRegistrationStats:", error.message);
    return { total: 0, attended: 0 };
  }

  return {
    total: data.length,
    attended: data.filter((r) => r.attended).length,
  };
}

export async function sendAnnouncement(eventId, title, body) {
  const { error } = await supabase.rpc("send_event_announcement", {
    p_event_id: eventId,
    p_title: title,
    p_body: body,
  });
  if (error) {
    console.error("sendAnnouncement:", error.message);
    return false;
  }
  return true;
}
