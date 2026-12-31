import { supabase } from "../../supabase";

export async function getNotifications(userId) {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getNotifications:", error.message);
    return [];
  }
  return data;
}

export async function getUnreadCount(userId) {
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("read", false);

  if (error) {
    console.error("getUnreadCount:", error.message);
    return 0;
  }
  return count ?? 0;
}

export async function markAsRead(id) {
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", id);
  if (error) console.error("markAsRead:", error.message);
}

export async function markAllAsRead(userId) {
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", userId)
    .eq("read", false);
  if (error) console.error("markAllAsRead:", error.message);
}

export async function deleteNotification(id) {
  const { error } = await supabase
    .from("notifications")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("deleteNotification:", error.message);
    return false;
  }
  return true;
}

export async function restoreNotification(id) {
  const { error } = await supabase
    .from("notifications")
    .update({ deleted_at: null })
    .eq("id", id);

  if (error) {
    console.error("restoreNotification:", error.message);
    return false;
  }
  return true;
}
