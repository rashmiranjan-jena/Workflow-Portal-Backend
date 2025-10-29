const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");

const submitAnswer = async (req, res) => {
  const { assignmentId, answer } = req.body;
  const assignment = await Assignment.findOne({
    _id: assignmentId,
    status: "published",
  });
  if (!assignment)
    return res.status(400).json({ message: "Assignment not published" });

  if (new Date(assignment.dueDate) < new Date()) {
    return res.status(400).json({ message: "Submission deadline passed" });
  }

  const existing = await Submission.findOne({
    assignment: assignmentId,
    student: req.user._id,
  });
  if (existing) return res.status(400).json({ message: "Already submitted" });

  const submission = await Submission.create({
    assignment: assignmentId,
    student: req.user._id,
    answer,
  });

  res.status(201).json(submission);
};

const getMySubmission = async (req, res) => {
  const submission = await Submission.findOne({
    assignment: req.params.assignmentId,
    student: req.user._id,
  }).populate("assignment", "title description dueDate");
  res.json(submission);
};

const getMySubmissions = async (req, res) => {
  const submissions = await Submission.find({ student: req.user._id }).populate(
    "assignment",
    "title"
  );
  res.json(submissions);
};

const getSubmissionsForAssignment = async (req, res) => {
  const submissions = await Submission.find({
    assignment: req.params.assignmentId,
  })
    .populate("student", "name email")
    .sort({ createdAt: -1 });
  res.json(submissions);
};

const markReviewed = async (req, res) => {
  const submission = await Submission.findByIdAndUpdate(
    req.params.id,
    { reviewed: true },
    { new: true }
  );
  if (!submission) return res.status(404).json({ message: "Not found" });
  res.json(submission);
};


module.exports = {
  submitAnswer,
  getMySubmission,
  getMySubmissions,
  getSubmissionsForAssignment,
  markReviewed,
};
