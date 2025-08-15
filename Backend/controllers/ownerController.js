import Store from "../model/store.model.js";
import Rating from "../model/rating.model.js";
import User from "../model/user.model.js";

export async function ownerDashboard(req, res) {
  const ownerId = req.user.id;

  try {
    // 1️⃣ Fetch all stores for this owner
    const stores = await Store.find({ owner_id: ownerId }).select("_id name address");

    // 2️⃣ Fetch all raters for these stores
    const storeIds = stores.map(s => s._id);

    const raters = await Rating.find({ store_id: { $in: storeIds } })
      .sort({ createdAt: -1 })
      .populate("user_id", "name email")   // populate user details
      .populate("store_id", "name");      // populate store details

    // Format the response
    const formattedRaters = raters.map(r => ({
      rating_id: r._id,
      rating: r.rating,
      created_at: r.createdAt,
      user_id: r.user_id._id,
      user_name: r.user_id.name,
      user_email: r.user_id.email,
      store_id: r.store_id._id,
      store_name: r.store_id.name
    }));

    res.json({ stores, raters: formattedRaters });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}
