const { z } = require('zod');

const email = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Email must be a valid email address' }));

const registerSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, { error: 'Name must be at least 2 characters' })
    .max(50, { error: 'Name must be at most 50 characters' }),
  email,
  // bcrypt only uses the first 72 bytes of a password, so cap it there
  password: z
    .string({ error: 'Password is required' })
    .min(8, { error: 'Password must be at least 8 characters' })
    .max(72, { error: 'Password must be at most 72 characters' }),
});

const loginSchema = z.object({
    email,
    password: z.string({ error: 'Password is required' }).min(1, { error: 'Password is required' }),
  });
  
module.exports = { registerSchema, loginSchema };
