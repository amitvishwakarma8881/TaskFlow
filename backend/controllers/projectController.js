import Project from "../models/Project.js";

const populateOpts = [
  { path: "assignedTo", select: "name email avatarColor" },
  { path: "createdBy", select: "name email" },
];

// @route GET /api/projects
// @desc  Admin: all projects (optional ?status= & ?search=)
export const getAllProjects = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (search) filter.title = { $regex: search, $options: "i" };

    const projects = await Project.find(filter)
      .populate(populateOpts)
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route GET /api/projects/mine
// @desc  Logged-in user: projects assigned to them
export const getMyProjects = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = { assignedTo: req.user._id };
    if (status && status !== "all") filter.status = status;
    if (search) filter.title = { $regex: search, $options: "i" };

    const projects = await Project.find(filter)
      .populate(populateOpts)
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route GET /api/projects/stats
// @desc  Dashboard summary counts (scoped to admin = all, user = assigned)
export const getStats = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { assignedTo: req.user._id };
    const projects = await Project.find(filter);

    const now = new Date();
    res.json({
      total: projects.length,
      pending: projects.filter((p) => p.status === "pending").length,
      inProgress: projects.filter((p) => p.status === "in-progress").length,
      completed: projects.filter((p) => p.status === "completed").length,
      overdue: projects.filter(
        (p) => p.status !== "completed" && p.deadline && new Date(p.deadline) < now
      ).length,
      highPriority: projects.filter((p) => p.priority === "high" && p.status !== "completed")
        .length,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route POST /api/projects
// @desc  Admin: create project
export const createProject = async (req, res) => {
  try {
    const { title, description, assignedTo, deadline, priority } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: "Title and assignee are required" });
    }

    const project = await Project.create({
      title,
      description,
      assignedTo,
      deadline,
      priority: priority || "medium",
      createdBy: req.user._id,
    });

    const populated = await project.populate(populateOpts);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route PUT /api/projects/:id
// @desc  Admin: edit project details
export const updateProject = async (req, res) => {
  try {
    const { title, description, assignedTo, deadline, priority, status } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (assignedTo !== undefined) project.assignedTo = assignedTo;
    if (deadline !== undefined) project.deadline = deadline;
    if (priority !== undefined) project.priority = priority;
    if (status !== undefined) project.status = status;

    await project.save();
    const populated = await project.populate(populateOpts);
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route PUT /api/projects/:id/status
// @desc  User: update status of own assigned project
export const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ message: "Project not found" });

    if (
      req.user.role !== "admin" &&
      project.assignedTo.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized to update this project" });
    }

    project.status = status;
    await project.save();
    const populated = await project.populate(populateOpts);
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route POST /api/projects/:id/comments
// @desc  Add a comment (admin or assigned user)
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (
      req.user.role !== "admin" &&
      project.assignedTo.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized to comment on this project" });
    }

    project.comments.push({
      author: req.user._id,
      authorName: req.user.name,
      text: text.trim(),
    });

    await project.save();
    const populated = await project.populate(populateOpts);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route DELETE /api/projects/:id
// @desc  Admin: delete project
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
