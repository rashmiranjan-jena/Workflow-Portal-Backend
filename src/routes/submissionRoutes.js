const express = require("express");
const { protect, teacherOnly } = require("../middlewares/auth");
const {
  submitAnswer,
  getMySubmission,
  getMySubmissions,
  getSubmissionsForAssignment,
  markReviewed,
} = require("../controllers/submissionController");

const router = express.Router();

router.use(protect);
router.post("/", submitAnswer);
router.get("/my", getMySubmissions);
router.get("/my/:assignmentId", getMySubmission);
router.get(
  "/assignment/:assignmentId",
  teacherOnly,
  getSubmissionsForAssignment
);
router.patch("/:id/review", teacherOnly, markReviewed);


module.exports = router;
