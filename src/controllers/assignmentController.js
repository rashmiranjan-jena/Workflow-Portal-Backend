const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");

const getAssignments = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 3 ;
  const status = req.query.status;

  const filter = { teacher: req.user._id };
  if (status && status !== "all") filter.status = status;

  const assignments = await Assignment.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Assignment.countDocuments(filter);

  const enriched = await Promise.all(
    assignments.map(async (a) => {
      const count = await Submission.countDocuments({ assignment: a._id });
      return { ...a._doc, submissionsCount: count };
    })
  );

  res.json({
    assignments: enriched,
    total,
    page,
    pages: Math.ceil(total / limit),
  });
};

const getPublishedAssignments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 3;

    const filter = { status: "published" };

    const total = await Assignment.countDocuments(filter);

    const assignments = await Assignment.find(filter)
      .populate("teacher", "name")
      .sort({ dueDate: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      assignments,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching published assignments:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const createAssignment = async (req, res) => {
  const { title, description, dueDate } = req.body;
  if (!title || !description || !dueDate) {
    return res.status(400).json({ message: "All fields required" });
  }
  const assignment = await Assignment.create({
    title,
    description,
    dueDate,
    teacher: req.user._id,
  });
  res.status(201).json(assignment);
};

const updateAssignment = async (req, res) => {
  const assignment = await Assignment.findOneAndUpdate(
    { _id: req.params.id, teacher: req.user._id },
    req.body,
    { new: true }
  );
  if (!assignment) return res.status(404).json({ message: "Not found" });
  res.json(assignment);
};

const deleteAssignment = async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    teacher: req.user._id,
    status: "draft",
  });
  if (!assignment) return res.status(400).json({ message: "Cannot delete" });
  await assignment.deleteOne();
  res.json({ message: "Deleted" });
};

const changeStatus = async (req, res) => {
  const { status } = req.body;
  const assignment = await Assignment.findOneAndUpdate(
    { _id: req.params.id, teacher: req.user._id },
    { status },
    { new: true }
  );
  if (!assignment) return res.status(404).json({ message: "Not found" });
  res.json(assignment);
};

module.exports = {
  getAssignments,
  getPublishedAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  changeStatus,
};
