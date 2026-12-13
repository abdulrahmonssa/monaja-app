import { config } from "dotenv";
import readline from "node:readline";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { hashPassword } from "@/server/auth/password";
import { admins } from "@/server/db/schema";

config({ path: [".env.local", ".env"] });

async function question(query: string, hidden = false) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
  const shouldHide = hidden && process.stdin.isTTY;
  if (shouldHide) process.stdout.write(query);
  if (shouldHide) {
    const mutableRl = rl as readline.Interface & { stdoutMuted?: boolean; _writeToOutput?: (value: string) => void };
    mutableRl.stdoutMuted = true;
    mutableRl._writeToOutput = function writeToOutput(value: string) {
      if (mutableRl.stdoutMuted) process.stdout.write("*");
      else process.stdout.write(value);
    };
  }
  const answer = await new Promise<string>((resolve) => rl.question(query, resolve));
  if (hidden && process.stdin.isTTY) process.stdout.write("\n");
  rl.close();
  return answer.trim();
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required.");

  const email = (await question("Admin email: ")).toLowerCase();
  const name = await question("Admin name (optional): ");
  const password = await question("Password (minimum 12 characters): ", true);
  const confirmation = await question("Confirm password: ", true);

  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Enter a valid email address.");
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");
  if (password.toLowerCase() === email) throw new Error("Password must not be the same as the email address.");
  if (password !== confirmation) throw new Error("Password confirmation does not match.");

  const passwordHash = hashPassword(password);
  const client = postgres(connectionString, { prepare: false, max: 1 });
  const db = drizzle(client);

  try {
    await db
      .insert(admins)
      .values({ email, name: name || null, passwordHash, role: "admin", isActive: true })
      .onConflictDoUpdate({
        target: admins.email,
        set: { name: name || null, passwordHash, role: "admin", isActive: true, updatedAt: new Date() },
      });
    console.log(`Admin user saved for ${email}`);
  } finally {
    await client.end();
  }
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

