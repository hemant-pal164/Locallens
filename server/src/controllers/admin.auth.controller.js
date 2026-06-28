const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

const generateAdminToken = (adminId) =>
  jwt.sign({ adminId }, process.env.ADMIN_JWT_SECRET, {
    expiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '8h',
  });

// ─── Admin Login ──────────────────────────────────────────────────────────────
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const token = generateAdminToken(admin.id);
    const { passwordHash: _, ...adminWithoutHash } = admin;
    res.json({ admin: adminWithoutHash, token });
  } catch (err) {
    next(err);
  }
};

// ─── Get admin profile ────────────────────────────────────────────────────────
const getAdminProfile = async (req, res, next) => {
  try {
    res.json({ admin: req.admin });
  } catch (err) {
    next(err);
  }
};

module.exports = { adminLogin, getAdminProfile };
