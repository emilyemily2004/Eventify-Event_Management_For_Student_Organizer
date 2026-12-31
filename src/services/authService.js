import { supabase } from "../../supabase";

export const register = async ({ name, email, phone, password, role }) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return { success: false, error };
  }

  const { error: profileError } = await supabase.from("users").insert({
    id: data.user.id,
    name,
    email,
    phone,
    role,
  });

  if (profileError) {
    return {
      success: false,
      error: profileError,
    };
  }

  return {
    success: true,
    user: data.user,
  };
};

export const login = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      success: false,
      error,
    };
  }

  return {
    success: true,
    user: data.user,
  };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Sign out error:", error.message);
    return false;
  }

  return true;
};

export const getCurrentUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
};

export const getUserProfile = async (id) => {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.log("Profile Error:", error);
    return null;
  }

  return data;
};

export async function updateProfile(userId, fields) {
  const { error } = await supabase
    .from("users")
    .update(fields)
    .eq("id", userId);

  if (error) {
    console.error("updateProfile:", error.message);
    return false;
  }
  return true;
}

export async function deleteAccount() {
  const { error } = await supabase.rpc("delete_own_account");
  if (error) {
    console.error("deleteAccount:", error.message);
    return false;
  }
  await supabase.auth.signOut();
  return true;
}
