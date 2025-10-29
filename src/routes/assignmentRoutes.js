const express = require("express");
const { protect, teacherOnly } = require("../middlewares/auth");
const {
  getAssignments,
  getPublishedAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  changeStatus,
} = require("../controllers/assignmentController");

const router = express.Router();

router.use(protect);
router.get("/my", teacherOnly, getAssignments);
router.post("/", teacherOnly, createAssignment);
router.put("/:id", teacherOnly, updateAssignment);
router.delete("/:id", teacherOnly, deleteAssignment);
router.patch("/:id/status", teacherOnly, changeStatus);

router.get("/published", getPublishedAssignments);

module.exports = router;
