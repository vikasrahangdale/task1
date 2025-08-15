import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true },
  address: { type: String, trim: true, maxlength: 400 },
  owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Store = mongoose.model('Store', storeSchema);

export default Store;

// --- CRUD Functions ---

// Create store
export async function createStore({ name, email, address, owner_id = null }) {
  const store = new Store({ name, email, address, owner_id });
  return await store.save();
}

// List stores with optional search & sort
export async function listStores({ search = {}, sort = 'name', order = 'asc' }) {
  const query = {};

  if (search.name) query.name = { $regex: search.name, $options: 'i' };
  if (search.email) query.email = { $regex: search.email, $options: 'i' };
  if (search.address) query.address = { $regex: search.address, $options: 'i' };

  const sortOrder = order.toLowerCase() === 'desc' ? -1 : 1;
  const sortObj = {};
  sortObj[sort] = sortOrder;

  return await Store.find(query).sort(sortObj);
}

// List stores for a specific owner
export async function listOwnerStoreWithRaters(ownerId) {
  return await Store.find({ owner_id: ownerId });
}
