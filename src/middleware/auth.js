
const jwt = require('jsonwebtoken');
const User = require("../models/User.model");

const protectRoute = async (req, res, next) => {
    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized, token missing' });
        }

        const token = authHeader.split(' ')[1];


        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user by decoded id
        const user = await User.findById(decoded.userId).select("-password");



        if (!user) {
            return res.status(401).json({ message: 'Not authorized, user not found' });
        }

        // Attach user to request object for next routes
        req.user = user;
        next(); // Go to next middleware or route handler


    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({ message: 'Invalid token or unauthorized access' });
    }
}

module.exports = protectRoute;
