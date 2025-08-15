import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { isValidPassword } from "../utils/validators.js";

import User from "../model/user.model.js";
import Store from "../model/store.model.js";
import Rating from "../model/rating.model.js";

// -------------------- User validators --------------------
export const addUserValidators = [
  body("name").isString().trim().isLength({ min: 20, max: 60 }),
  body("email").isEmail().normalizeEmail(),
  body("address").optional().isString().isLength({ max: 400 }),
  body("password").custom((v) => isValidPassword(v)),
  body("role").isIn(["admin", "user", "owner"])
];

export async function addUser(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, address = "", password, role } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({ name, email, address, password: hashed, role });
    res.status(201).json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}

// -------------------- Store validators --------------------
export const addStoreValidators = [
  body("name").isString().isLength({ min: 1 }),
  body("email").optional().isEmail(),
  body("address").optional().isString().isLength({ max: 400 }),
  body("owner_id").optional().isMongoId()
];

export async function addStore(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const store = await Store.create(req.body);
    res.status(201).json({ store });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}

// -------------------- Dashboard stats --------------------
export async function getDashboardStats(_req, res) {
  try {
    const total_users = await User.countDocuments();
    const total_stores = await Store.countDocuments();
    const total_ratings = await Rating.countDocuments();

    res.json({ total_users, total_stores, total_ratings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}

export async function listAllStores(req, res) {
  const { name, email, address, sort = "name", order = "asc" } = req.query;

  const filter = {};
  if (name) filter.name = { $regex: name, $options: "i" };
  if (email) filter.email = { $regex: email, $options: "i" };
  if (address) filter.address = { $regex: address, $options: "i" };

  const sortOption = { [sort]: order === "desc" ? -1 : 1 };

  try {
    const stores = await Store.find(filter).sort(sortOption);
    res.json({ stores });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}

// -------------------- List users --------------------
export async function listAllUsers(req, res) {
  const { name, email, address, role, sort = "name", order = "asc" } = req.query;

  const filter = {};
  if (name) filter.name = { $regex: name, $options: "i" };
  if (email) filter.email = { $regex: email, $options: "i" };
  if (address) filter.address = { $regex: address, $options: "i" };
  if (role) filter.role = role;

  const sortOption = { [sort]: order === "desc" ? -1 : 1 };

  try {
    const users = await User.find(filter).sort(sortOption);
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}
