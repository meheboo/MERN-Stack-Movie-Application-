import User from '../models/User.js';
import Role from '../models/Role.js';
import { generateToken } from '../utils/tokenUtils.js';

export const registerUser = async (userData) => {
  const { name, email, password } = userData;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new Error('User already exists');
  }

  const userRole = await Role.findOne({ name: 'user' });
  if (!userRole) {
    throw new Error('User role not found. Please run seeder first.');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: userRole._id,
  });

  const populatedUser = await User.findById(user._id)
    .select('-password')
    .populate('role');

  return {
    user: populatedUser,
    token: generateToken(user._id),
  };
};

export const loginUser = async (credentials) => {
  const { email, password } = credentials;

  const user = await User.findOne({ email }).select('+password').populate('role');

  if (!user || !(await user.matchPassword(password))) {
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    throw new Error('User account is inactive');
  }

  const userWithoutPassword = await User.findById(user._id)
    .select('-password')
    .populate('role');

  return {
    user: userWithoutPassword,
    token: generateToken(user._id),
  };
};

export const getUserProfile = async (userId) => {
  const user = await User.findById(userId).select('-password').populate('role');
  if (!user) {
    throw new Error('User not found');
  }
  return user;
};
