import { supabase } from "../../supabase";

export async function getOrganizerEvents(organizerId, { search = "" } = {}) {
  let query = supabase
    .from("event_details")
    .select("*")
    .eq("organizer_id", organizerId)
    .order("start_date", { ascending: false });

  if (search) {
    query = query.or(
      `title.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`,
    );
  }

  const { data: events, error } = await query;
  if (error) {
    console.error("getOrganizerEvents:", error.message);
    return [];
  }
  if (!events || events.length === 0) return [];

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

export const deleteEvent = async (eventId) => {
  const { error } = await supabase.from("events").delete().eq("id", eventId);

  return {
    success: !error,
    error,
  };
};

export const uploadPoster = async (imageUri) => {
  try {
    const fileName = `${Date.now()}.jpg`;

    const response = await fetch(imageUri);

    const arrayBuffer = await response.arrayBuffer();

    const { data, error } = await supabase.storage
      .from("event_posters")
      .upload(fileName, arrayBuffer, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (error) {
      console.log(error);
      return null;
    }

    const { data: publicUrl } = supabase.storage
      .from("event_posters")
      .getPublicUrl(data.path);

    return publicUrl.publicUrl;
  } catch (e) {
    console.log(e);
    return null;
  }
};

export const createEvent = async (event) => {
  const { data, error } = await supabase
    .from("events")
    .insert(event)
    .select()
    .single();

  if (error) {
    console.log("Create Event Error:", error);

    return null;
  }

  return data;
};

export const loadEvent = async (eventId) => {
  const { data, error } = await supabase
    .from("organizer_event_details")
    .select("*")
    .eq("id", eventId)
    .maybeSingle();
  if (error) {
    console.log("Load Event Error:", error);
    return null;
  }
  return data;
};

export const updateEvent = async (id, event) => {
  const { data, error } = await supabase
    .from("events")
    .update(event)
    .eq("id", id);

  if (error) {
    console.log(error);
    return false;
  }

  return true;
};
