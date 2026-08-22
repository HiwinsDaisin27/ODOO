const express = require('express');
const router = express.Router();

// GET /api/employee/profile
router.get('/', async (req, res) => {
  // Mock data for now, assuming auth middleware provides req.user
  const mockProfile = {
    id: "e-12345",
    name: "John Doe",
    email: "john.doe@company.com",
    phone: "+1234567890",
    address: "123 Street, City",
    profile_picture_url: "https://via.placeholder.com/150",
    job_title: "Software Engineer",
    department: "Engineering"
  };
  res.status(200).json(mockProfile);
});

// PUT /api/employee/profile
router.put('/', async (req, res) => {
  const { phone, address, profile_picture_url } = req.body;
  
  // Logic to update ONLY the allowed fields in DB
  const updatedProfile = {
    phone,
    address,
    profile_picture_url,
    message: "Profile updated successfully (mocked)"
  };
  
  res.status(200).json(updatedProfile);
});

module.exports = router;
