import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Role from '../models/Role.js';
import User from '../models/User.js';
import Category from '../models/Category.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await Role.deleteMany({});
    await User.deleteMany({});
    await Category.deleteMany({});

    console.log('Existing data cleared');

    // Create roles
    const userRole = await Role.create({
      name: 'user',
      description: 'Regular user with limited permissions',
    });

    const adminRole = await Role.create({
      name: 'admin',
      description: 'Administrator with full permissions',
    });

    console.log('Roles created');

    // !reate admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'ruthvik@gmail.com',
      password: 'admin123',
      role: adminRole._id,
    });

    console.log('Admin user created');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');

    const categories = await Category.create([
      { name: 'Action', description: 'Action movies' },
      { name: 'Comedy', description: 'Comedy movies' },
      { name: 'Drama', description: 'Drama movies' },
      { name: 'Horror', description: 'Horror movies' },
      { name: 'Sci-Fi', description: 'Science Fiction movies' },
      { name: 'Romance', description: 'Romance movies' },
    ]);

    console.log('Sample categories created');

    console.log('\nSeeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
