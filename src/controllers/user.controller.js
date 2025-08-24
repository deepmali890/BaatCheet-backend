const { generateToken } = require("../lib/utils");
const User = require("../models/User.model");
const bcrypt = require("bcryptjs");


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

        res.status(201).json({ message: 'Account created successfully.', userData: newUser, token, success: true });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration.' });
    }
}