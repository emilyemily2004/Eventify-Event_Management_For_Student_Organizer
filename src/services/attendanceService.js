import { supabase } from "../../supabase";

export async function generateAttendanceCode(eventId) {
  const { data, error } = await supabase.rpc("generate_attendance_code", {
    p_event_id: eventId,
  });
  if (error) {
    console.error("generateAttendanceCode:", error.message);
    return null;
  }
  return data;
}

export async function checkInAttendance(eventId, code) {
  const { data, error } = await supabase.rpc("check_in_attendance", {
    p_event_id: eventId,
    p_code: code,
  });
  if (error) {
    console.error("checkInAttendance:", error.message);
    return { success: false, message: "Something went wrong. Try again." };
  }
  return data;
}
