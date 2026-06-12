import express from "express";
import {
  getAllProjects,
  getMyProjects,
  getStats,
  createProject,
  updateProject,
  updateStatus,
  addComment,
  deleteProject,
} from "../controllers/projectController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, adminOnly, getAllProjects);
router.get("/mine", protect, getMyProjects);
router.get("/stats", protect, getStats);
router.post("/", protect, adminOnly, createProject);
router.put("/:id", protect, adminOnly, updateProject);
router.put("/:id/status", protect, updateStatus);
router.post("/:id/comments", protect, addComment);
router.delete("/:id", protect, adminOnly, deleteProject);

export default router;
