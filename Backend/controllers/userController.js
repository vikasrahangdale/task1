import { body, validationResult, param } from "express-validator";
import Store from "../model/store.model.js";
import Rating from "../model/rating.model.js";

// Get stores with current user's rating
export async function getStores(req, res) {
  try {
    const { name, address, sort = "name", order = "asc" } = req.query;
    const userId = req.user.id;

    // Build search filter
    const filter = {};
    if (name) filter.name = { $regex: name, $options: "i" };
    if (address) filter.address = { $regex: address, $options: "i" };

    // Sorting
    const sortOrder = order.toLowerCase() === "desc" ? -1 : 1;
    const stores = await Store.find(filter).sort({ [sort]: sortOrder });

    // Attach user rating to each store
    const storesWithRating = await Promise.all(
      stores.map(async (store) => {
        const rating = await Rating.findOne({ store_id: store._id, user_id: userId });
        return {
          id: store._id,
          name: store.name,
          email: store.email,
          address: store.address,
          owner_id: store.owner_id,
          user_rating: rating ? rating.rating : null
        };
      })
    );

    res.json({ stores: storesWithRating });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

// Validators for rating a store
export const rateValidators = [
  param("storeId").isMongoId(),
  body("rating").isInt({ min: 1, max: 5 })
];

// Rate or update rating for a store
export async function rateStore(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const store_id = req.params.storeId;
    const user_id = req.user.id;
    const { rating } = req.body;

    const updated = await Rating.findOneAndUpdate(
      { store_id, user_id },
      { rating },
      { new: true, upsert: true } // Create if doesn't exist
    );

    res.status(201).json({ rating: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
