const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const SALT_ROUNDS = 10;
const TOKEN_LIFETIME = '1d';
const AppError = require('../utils/AppError');
const MONGO_DUPLICATE_KEY = 11000;

function duplicateEmailError() {
  return new AppError(409, 'An account with this email already exists');
}

function hashPassword(password) {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

/** The only user fields we ever send to clients (never the password hash). */
// Queries use { $eq: value } so a value can never be interpreted as a MongoDB
// operator, even if a caller skips request validation (defence in depth).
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
    if (await User.exists({ email: { $eq: email } })) throw duplicateEmailError();
  
    const passwordHash = await hashPassword(password);
  
    try {
      // Role is never taken from the request: everyone who signs up is a normal user
      const user = await User.create({ name, email, passwordHash });
      return { user: toPublicUser(user), token: signToken(user) };
    } catch (error) {
      // Two sign-ups with the same email at the same moment: the unique index catches it
      if (error.code === MONGO_DUPLICATE_KEY) throw duplicateEmailError();
      throw error;
    }
}

async function login({ email, password }) {
    const user = await User.findOne({ email: { $eq: email } }).select('+passwordHash');
    
    const passwordMatches = user !== null && (await bcrypt.compare(password, user.passwordHash));
  
    // Same message for "no such user" and "wrong password", so attackers can't probe emails
    if (!passwordMatches) throw new AppError(401, 'Invalid email or password');
  
    return { user: toPublicUser(user), token: signToken(user) };
  }
  
  module.exports = { register, login, hashPassword };