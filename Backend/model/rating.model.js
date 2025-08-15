import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema({
  store_id: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Ensure a user can rate a store only once
ratingSchema.index({ store_id: 1, user_id: 1 }, { unique: true });

const Rating = mongoose.model("Rating", ratingSchema);

export default Rating;

// --- CRUD Functions ---

// Insert or update rating
export async function upsertRating({ store_id, user_id, rating }) {
  const updated = await Rating.findOneAndUpdate(
    { store_id, user_id },
    { rating },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return updated;
}

// Get a user's rating for a specific store
export async function getUserStoreRating({ store_id, user_id }) {
  return await Rating.findOne({ store_id, user_id });
}

// List all raters for an owner's stores
export async function listRatersForOwnerStore(ownerId) {
  const ratings = await Rating.aggregate([
    {
      $lookup: {
        from: "stores",
        localField: "store_id",
        foreignField: "_id",
        as: "store"
      }
    },
    { $unwind: "$store" },
    { $match: { "store.owner_id": mongoose.Types.ObjectId(ownerId) } },
    {
      $lookup: {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "user"
      }
    },
    { $unwind: "$user" },
    {
      $project: {
        rating_id: "$_id",
        rating: 1,
        created_at: 1,
        user_id: "$user._id",
        user_name: "$user.name",
        user_email: "$user.email",
        store_id: "$store._id",
        store_name: "$store.name"
      }
    },
    { $sort: { created_at: -1 } }
  ]);

  return ratings;
}
