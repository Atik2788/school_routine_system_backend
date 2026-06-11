const User = require('../models/User');

/**
 * Handle User Login (Admin & Editor)
 */
exports.login = async (req, res) => {
    try {
        const { userId, password } = req.body;

        // Find user by their unique ID
        const user = await User.findOne({ userId });
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User ID not found!' 
            });
        }

        // Compare plain text password (as per your current setup)
        if (user.password !== password) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid password!' 
            });
        }

        // Send success response with essential user data
        res.status(200).json({
            success: true,
            user: { 
                id: user._id, 
                userId: user.userId, 
                role: user.role 
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
};

/**
 * Get User Profile details by ID
 */
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password'); // Exclude password from the response
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.status(200).json({
            success: true,
            user
        });
    } catch (err) {
        res.status(500).json({ 
            success: false, 
            error: err.message 
        });
    }
};