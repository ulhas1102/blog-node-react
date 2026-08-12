// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
require('dotenv').config();

// REGISTER A NEW USER
const registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const [existingUser] = await pool.execute(
            'SELECT * FROM Users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await pool.execute(
            'INSERT INTO Users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        res.status(201).json({
            message: 'User registered successfully',
            userId: result.insertId
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// LOGIN A USER
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const [users] = await pool.execute('SELECT * FROM Users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(400).json({ message: 'Invalid credentials' });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const payload = { user: { id: user.id, role: user.role } };

        const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await pool.execute(
            'INSERT INTO RefreshTokens (token, user_id, expires_at) VALUES (?, ?, ?)',
            [refreshToken, user.id, expiresAt]
        );

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/api/auth/refresh',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({
            message: 'Logged in successfully',
            user: { id: user.id, username: user.username, role: user.role }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// REFRESH TOKEN
const refresh = async (req, res) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token provided' });

    try {
        const [tokens] = await pool.execute(
            'SELECT * FROM RefreshTokens WHERE token = ? AND expires_at > NOW()',
            [refreshToken]
        );

        if (tokens.length === 0) {
            return res.status(403).json({ message: 'Invalid or expired refresh token' });
        }

        // We use synchronous verify here for simplicity, catching the error if it fails
        try {
            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            const userId = decoded.user.id;

            // Fetch the user to get their current username and role
            const [users] = await pool.execute('SELECT id, username, role FROM Users WHERE id = ?', [userId]);

            if (users.length === 0) {
                return res.status(404).json({ message: 'User not found' });
            }

            const dbUser = users[0];
            const payload = { user: { id: dbUser.id, role: dbUser.role } };

            const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });

            res.cookie('accessToken', newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 15 * 60 * 1000
            });

            // NOW we have the dbUser object and can safely send it back!
            res.json({
                message: 'Token refreshed successfully',
                user: { id: dbUser.id, username: dbUser.username, role: dbUser.role }
            });

        } catch (err) {
            return res.status(403).json({ message: 'Invalid token signature' });
        }

    } catch (error) {
        console.error('Refresh error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// LOGOUT USER
const logoutUser = async (req, res) => {
    const { refreshToken } = req.cookies;

    try {
        if (refreshToken) {
            await pool.execute('DELETE FROM RefreshTokens WHERE token = ?', [refreshToken]);
        }

        res.clearCookie('accessToken');
        res.clearCookie('refreshToken', { path: '/api/auth/refresh' });

        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ message: 'Server error during logout' });
    }
};
// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const [users] = await pool.execute(
            'SELECT id, username, email, role, created_at FROM Users WHERE id = ?',
            [req.user.id]
        );
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(users[0]);
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update user profile (username, email)
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    const { username, email } = req.body;
    const userId = req.user.id;

    if (!username || !email) {
        return res.status(400).json({ message: 'Username and email are required' });
    }

    try {
        // Check if email/username already used by another user
        const [existing] = await pool.execute(
            'SELECT id FROM Users WHERE (email = ? OR username = ?) AND id != ?',
            [email, username, userId]
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Username or email already taken' });
        }

        await pool.execute(
            'UPDATE Users SET username = ?, email = ? WHERE id = ?',
            [username, email, userId]
        );

        const [updated] = await pool.execute(
            'SELECT id, username, email, role FROM Users WHERE id = ?',
            [userId]
        );
        res.json({ message: 'Profile updated', user: updated[0] });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'All password fields are required' });
    }
    if (newPassword.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    try {
        // Get current user with password hash
        const [users] = await pool.execute('SELECT password FROM Users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.execute('UPDATE Users SET password = ? WHERE id = ?', [hashedPassword, userId]);

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
module.exports = {
    registerUser,
    loginUser,
    refresh,
    logoutUser,
    getProfile,
    updateProfile,
    changePassword
};