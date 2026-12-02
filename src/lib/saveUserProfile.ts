import { createClient } from "@/lib/supabase/client";

export async function saveUserProfile() {
  const supabase = createClient();

  // Get the currently logged-in user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please log in before saving your profile.");
  }

  // Retrieve questionnaire answers
  const userType = localStorage.getItem("finguide_userType");
  const arrivalStatus = localStorage.getItem("finguide_arrivalStatus");

  const registrationData = JSON.parse(
    localStorage.getItem("finguide_registration") || "{}",
  );

  const interests = JSON.parse(
    localStorage.getItem("finguide_interests") || "[]",
  );

  // Save answers to Supabase
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      user_type: userType,
      arrival_status: arrivalStatus,
      personal_id_status: registrationData.personalId,
      address_status: registrationData.address,
      bank_status: registrationData.bank,
      interests: interests,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (error) {
    console.error("Profile saving error:", error);
    throw new Error(error.message);
  }

  return true;
}
