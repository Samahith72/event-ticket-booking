/**
 * Creates the admin account, or promotes an existing user to admin.
 * Admins can't sign up through the API on purpose, so this is the only way in.
 *
 * Usage: set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run
 *   npm run create-admin
 */
require('dotenv').config({ quiet: true });
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const { hashPassword } = require('../src/services/authService');
const { registerSchema } = require('../src/validation/authSchemas');

async function createAdmin() {
  // Reuse the sign-up rules so the admin gets a valid email and a strong enough password
  const parsed = registerSchema.safeParse({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `- ADMIN_${issue.path[0].toUpperCase()}: ${issue.message}`,
    );
    throw new Error(`Invalid admin settings in .env:\n${problems.join('\n')}`);
  }
  const { name, email, password } = parsed.data;

  await connectDB(process.env.MONGODB_URI);

  const admin = await User.findOneAndUpdate(
    { email },
    { name, passwordHash: await hashPassword(password), role: 'admin' },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );

  console.log(`Admin account ready: ${admin.email}`);
}

createAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);