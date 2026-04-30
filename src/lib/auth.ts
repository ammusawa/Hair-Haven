import { SignJWT, jwtVerify } from "jose";

const AUTH_COOKIE = "hair_haven_auth";
const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "dev-secret-change-this-in-production",
);

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role?: "BUYER" | "ADMIN";
};

export const authCookieName = AUTH_COOKIE;

export async function signAuthToken(payload: AuthUser) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyAuthToken(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, secret);
  const p = payload as unknown as Record<string, unknown>;
  const id = typeof p.id === "number" ? p.id : Number(p.id);
  if (!Number.isFinite(id)) {
    throw new Error("Invalid session.");
  }
  return {
    id,
    name: typeof p.name === "string" ? p.name : "",
    email: typeof p.email === "string" ? p.email : "",
    role: p.role === "ADMIN" || p.role === "BUYER" ? p.role : undefined,
  };
}
