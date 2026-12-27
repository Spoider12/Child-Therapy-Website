import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import User from './models/User.js';

dotenv.config();
await connectDB();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
if (!email || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12) throw new Error('Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (at least 12 characters).');
const exists = await User.findOne({ email });
if (!exists) {
  await User.create({ name: process.env.ADMIN_NAME || 'Clinic Admin', email, password: process.env.ADMIN_PASSWORD, role: 'admin' });
  console.log(`Admin created: ${email}`);
} else {
  console.log(`Admin already exists: ${email}`);
}
process.exit(0);
