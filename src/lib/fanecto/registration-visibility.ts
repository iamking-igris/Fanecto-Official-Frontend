// This is a public frontend rollout flag, not an authorization boundary.
// Existing accounts, sign-in, role permissions and API contracts are unchanged.
export function isApartmentSeekerSignupVisible(value: unknown): boolean {
  return value === true || (typeof value === "string" && value.trim().toLowerCase() === "true");
}

export type RegistrationRole = "student" | "seeker" | "landlord" | "agent" | "inspector";

export const REGISTRATION_ROLES: readonly {
  value: RegistrationRole;
  label: string;
  hint: string;
}[] = [
  { value: "student", label: "Student", hint: "Find a campus home" },
  { value: "seeker", label: "Apartment seeker", hint: "Find a rental" },
  { value: "landlord", label: "Landlord", hint: "Manage your properties" },
  { value: "agent", label: "Agent", hint: "Manage client listings" },
  { value: "inspector", label: "Inspector", hint: "Inspect homes" },
];

export function registrationRoles(showSeeker: boolean) {
  return REGISTRATION_ROLES.filter((role) => showSeeker || role.value !== "seeker");
}

export function isRegistrationRoleVisible(role: unknown, showSeeker: boolean): role is RegistrationRole {
  return registrationRoles(showSeeker).some((option) => option.value === role);
}

export const APARTMENT_SEEKER_SIGNUP_VISIBLE = isApartmentSeekerSignupVisible(
  import.meta.env?.VITE_SHOW_APARTMENT_SEEKER_SIGNUP,
);
