const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret_fallback', {
        expiresIn: '30d',
    });
};

const registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            username,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const loginUser = async (req, res) => {
    const { email, password, adminCode } = req.body;
    const bcrypt = require('bcryptjs');

    try {
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            let isAdminVerified = user.isAdmin;
            const validAdminPass = process.env.ADMIN_SECRET_KEY || 'moodwear2026';

            if (req.body.adminCode) {
                if (req.body.adminCode === validAdminPass) {
                    user.isAdmin = true;
                    await user.save();
                    isAdminVerified = true;
                } else {
                    return res.status(401).json({ message: 'Invalid Admin Secure ID Pass! Access denied.' });
                }
            } else if (isAdminVerified) {
                // If they are flagged as admin in DB, force them to enter the passcode to login
                return res.status(401).json({ message: 'Admin Secure ID Pass required to login to this account.' });
            }

            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                isAdmin: isAdminVerified,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser };