import mongoose from 'mongoose';

// Define User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 3, maxlength: 60 },
  email: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  address: { type: String, trim: true, maxlength: 400 },
  role: { type: String, enum: ['admin', 'user', 'owner'], default: 'user' },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Create User model
const User = mongoose.model('User', userSchema);

export default User;

// --- CRUD Functions ---

// Create user
export async function createUser({ name, email, password, address, role }) {
  const user = new User({ name, email, password, address, role });
  return await user.save();
}

// Find user by email
export async function findUserByEmail(email) {
  return await User.findOne({ email });
}

// Find user by ID
export async function findUserById(id) {
  return await User.findById(id).select('-password'); // exclude password
}

// Update password
export async function updateUserPassword(id, hashed) {
  const user = await User.findByIdAndUpdate(id, { password: hashed }, { new: true });
  return user;
}

// List users with optional search & sort
export async function listUsers({ search = {}, sort = 'name', order = 'asc' }) {
  const query = {};

  if (search.name) query.name = { $regex: search.name, $options: 'i' };
  if (search.email) query.email = { $regex: search.email, $options: 'i' };
  if (search.address) query.address = { $regex: search.address, $options: 'i' };
  if (search.role) query.role = search.role;

  const sortOrder = order.toLowerCase() === 'desc' ? -1 : 1;
  const sortObj = {};
  sortObj[sort] = sortOrder;

  return await User.find(query).sort(sortObj).select('-password');
}
