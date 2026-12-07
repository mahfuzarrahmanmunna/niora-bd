import { createHash, timingSafeEqual } from "crypto";
import { dbConnect } from "@/lib/dbConnect";

const normalize = (email) => String(email ?? "").trim().toLowerCase();
const sha256 = (value) => createHash("sha256").update(String(value)).digest();

// True when the email belongs to the owner account configured in the env.
// That address must never be usable through registration or social login.
export function isAdminEmail(email) {
  const adminEmail = normalize(process.env.ADMIN_EMAIL);
  return Boolean(
    adminEmail && process.env.ADMIN_PASSWORD && normalize(email) === adminEmail
  );
}

// Checks the password against ADMIN_PASSWORD and returns the owner's user
// document, creating it on first login. Changing the env rotates the password.
export async function authorizeAdmin(password) {
  if (!timingSafeEqual(sha256(password), sha256(process.env.ADMIN_PASSWORD))) {
    return null;
  }

  const email = normalize(process.env.ADMIN_EMAIL);
  const users = await dbConnect("users");
  await users.updateOne(
    { email },
    {
      $setOnInsert: {
        email,
        name: process.env.ADMIN_NAME || "Admin",
        role: "admin",
        provider: "env",
        verified: true,
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );

  const user = await users.findOne({ email });
  if (user.role !== "admin") {
    // Someone registered this address earlier; promoting it would hand their
    // existing sessions admin access.
    console.error("ADMIN_EMAIL already belongs to a non-admin user account.");
    return null;
  }
  return user;
}
