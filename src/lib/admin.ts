import { getRequestUser } from "@/lib/request-user";

export async function assertAdmin() {
  const user = await getRequestUser();
  if (!user) return null;

  if (user.role === "ADMIN") {
    return user;
  }

  const configured = process.env.ADMIN_EMAILS ?? "";
  const allowedEmails = configured
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (allowedEmails.includes(user.email.toLowerCase())) {
    return user;
  }

  return null;
}
