const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const SALT_ROUNDS = 10;
const TOKEN_LIFETIME = '1d';

/** The only user fields we ever send to clients (never the password hash). */
function toPublicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
}

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return jwt.sign({ sub: user._id.toString(), role: user.role }, secret, {
    expiresIn: TOKEN_LIFETIME,
  });
}

async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Role is never taken from the request: everyone who signs up is a normal user
  const user = await User.create({ name, email, passwordHash });

  return { user: toPublicUser(user), token: signToken(user) };
}

module.exports = { register };