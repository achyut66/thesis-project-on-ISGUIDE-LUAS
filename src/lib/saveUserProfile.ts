import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "./personalGuide";

export async function guideOwner() {
  const { data, error } = await createClient().auth.getSession();
  if (error) throw error;
  return data.session?.user.id ?? "guest";
}

export function progressKey(owner: string) {
  return `finguide_completedTasks:${owner}`;
}

function complete(profile: UserProfile) {
  const topics = [
    "immigration",
    "employment",
    "healthcare",
    "education",
    "housing",
    "general",
  ];
  return (
    ["student", "employee", "job-seeker", "family", "other"].includes(
      profile.userType,
    ) &&
    ["not-arrived", "recently-arrived", "long-term"].includes(
      profile.arrivalStatus,
    ) &&
    [
      profile.registration?.personalId,
      profile.registration?.address,
      profile.registration?.bank,
    ].every((value) => value && ["yes", "no", "in-progress"].includes(value)) &&
    Array.isArray(profile.interests) &&
    profile.interests.length > 0 &&
    profile.interests.length === new Set(profile.interests).size &&
    profile.interests.every((value) => topics.includes(value))
  );
}

export function clearDraft() {
  for (const key of [
    "owner",
    "userType",
    "arrivalStatus",
    "registration",
    "interests",
  ]) {
    sessionStorage.removeItem("finguide_" + key);
    localStorage.removeItem("finguide_" + key);
  }
  localStorage.removeItem("finguide_completedTasks");
}

export function editDraft(owner: string, profile: UserProfile) {
  sessionStorage.setItem("finguide_owner", owner);
  sessionStorage.setItem("finguide_userType", profile.userType);
  sessionStorage.setItem("finguide_arrivalStatus", profile.arrivalStatus);
  sessionStorage.setItem(
    "finguide_registration",
    JSON.stringify(profile.registration),
  );
  sessionStorage.setItem(
    "finguide_interests",
    JSON.stringify(profile.interests),
  );
}

export async function saveUserProfile(interests: string[]) {
  const owner = await guideOwner();
  const profile: UserProfile = {
    userType: sessionStorage.getItem("finguide_userType") ?? "",
    arrivalStatus: sessionStorage.getItem("finguide_arrivalStatus") ?? "",
    registration: JSON.parse(
      sessionStorage.getItem("finguide_registration") ?? "{}",
    ),
    interests,
  };

  if (
    sessionStorage.getItem("finguide_owner") !== owner ||
    !complete(profile)
  ) {
    throw new Error(
      "Please restart the questionnaire for your current session.",
    );
  }

  if (owner === "guest") {
    localStorage.setItem("finguide_guest", JSON.stringify(profile));
  } else {
    const { error } = await createClient().from("profiles").upsert(
      {
        id: owner,
        user_type: profile.userType,
        arrival_status: profile.arrivalStatus,
        personal_id_status: profile.registration.personalId,
        address_status: profile.registration.address,
        bank_status: profile.registration.bank,
        interests,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) throw error;
  }
  clearDraft();
}

export async function loadUserProfile(
  owner: string,
): Promise<UserProfile | null> {
  if (owner === "guest") {
    const guest = JSON.parse(localStorage.getItem("finguide_guest") ?? "null");
    return guest && complete(guest) ? guest : null;
  }

  const { data, error } = await createClient()
    .from("profiles")
    .select(
      "user_type, arrival_status, personal_id_status, address_status, bank_status, interests",
    )
    .eq("id", owner)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const profile = {
    userType: data.user_type,
    arrivalStatus: data.arrival_status,
    registration: {
      personalId: data.personal_id_status,
      address: data.address_status,
      bank: data.bank_status,
    },
    interests: data.interests,
  };
  return complete(profile) ? profile : null;
}
