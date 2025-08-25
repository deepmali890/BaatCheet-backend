const sendMail = require("../../utils/sendMail");
const User = require("../models/User.model");
const bcrypt = require("bcryptjs");
const { generateToken } = require("../lib/utils");
const getDataUri = require("../../utils/datauri");
const cloudinary = require('../lib/cloudinary')


exports.register = async (req, res) => {
  const { fullName, email, password, bio } = req.body;

  if (!fullName || !email || !password || !bio) {
    return res.status(400).json({ error: "All fields are required" })
  }
  try {

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered. Please login.' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt)

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
      bio
    })


    const token = generateToken(newUser._id);

    await newUser.save();

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Welcome to BaatCheet!</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap');

    body {
      margin: 0;
      font-family: 'Poppins', sans-serif;
      background-color: #f2f7ff;
    }

    .container {
      max-width: 600px;
      margin: 50px auto;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      overflow: hidden;
      animation: fadeIn 1.2s ease-in-out;
    }

    .header {
      background: linear-gradient(135deg, #0072ff, #00c6ff);
      color: white;
      padding: 30px 20px;
      text-align: center;
      font-size: 28px;
      font-weight: 600;
      animation: slideDown 1.2s ease-in-out;
    }

    .content {
      padding: 30px 25px;
      text-align: center;
      color: #333;
      animation: fadeInUp 1.5s ease-in-out;
    }

    .content h2 {
      font-size: 24px;
      margin-bottom: 15px;
    }

    .content p {
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 25px;
    }

    .btn {
      display: inline-block;
      background: linear-gradient(135deg, #0072ff, #00c6ff);
      color: #fff;
      padding: 12px 30px;
      border-radius: 30px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
      transition: background 0.3s ease;
    }

    .btn:hover {
      background: linear-gradient(135deg, #0056d1, #00a8e8);
    }

    .footer {
      background: #f2f2f2;
      text-align: center;
      font-size: 12px;
      color: #888;
      padding: 15px;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-30px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">Welcome to BaatCheet!</div>
    <div class="content">
      <h2>Hey ${fullName},</h2>
      <p>We’re thrilled to have you join the BaatCheet family! 🎉<br>
      Start chatting, connecting, and enjoying real-time conversations like never before.</p>
      <a href="https://yourfrontendurl.com/login" class="btn">Start Chatting</a>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} BaatCheet. All rights reserved.
    </div>
  </div>
</body>
</html>
`;

    sendMail(email, "Welcome to BaatCheet!", htmlContent);

    res.status(201).json({ message: 'Account created successfully.', userData: newUser, token, success: true });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
}



exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "All fields are required" })
  }

  try {
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: 'User not found' });

    }
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid password' });
    }
    const token = generateToken(user._id);
    res.status(200).json({ message: 'Login successful', userData: user, token, success: true });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
}



exports.logOut = async (req, res) => {
  try {
    res.clearCookie('token');
    res.status(200).json({ message: 'Logout successful', success: true });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error during logout.' });
  }
}


exports.checkAuth = async (req, res) => {
  res.json({ message: "Authenticated", success: true, user: req.user });

}


// Controllerto update user Profile Details

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user._id; // from authMiddleware
    const { fullName, bio } = req.body;

    const profilePic = req.files && req.files.profilePic ? req.files.profilePic[0] : null;

    let cloudResponse;

    if (profilePic) {
      const fileUri = getDataUri(profilePic)
      cloudResponse = await cloudinary.uploader.upload(fileUri)
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // update user details
    if (fullName) user.fullName = fullName;
    if (bio) user.bio = bio;
    if (profilePic) user.profilePic = cloudResponse.secure_url;

    await user.save();

    return res.status(200).json({
      message: 'Profile updated successfully!',
      user,
      success: true
    });



  } catch (error) {
    console.error('Edit Profile Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });

  }
}