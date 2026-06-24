const express = require("express");
const {
  processHierarchy
} = require("../utils/hierarchyProcessor");

const router = express.Router();

router.post("/", (req, res) => {
  const { data } = req.body;

  if (!Array.isArray(data)) {
    return res.status(400).json({
      error: "data must be an array"
    });
  }

  const result = processHierarchy(data);

  res.json({
    user_id: "bharatkumar",
    email_id: "bharat0396.be23@chitkara.edu.in",
    college_roll_number: "2310990396",
    ...result
  });
});

module.exports = router;