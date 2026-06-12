import User from "../models/User.js";

// @route GET /api/users
// @desc  Get all non-admin users (for assignment dropdowns)
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
