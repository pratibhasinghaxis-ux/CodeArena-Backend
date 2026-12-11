const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Agar user pehle se hai to login, nahi to naya bana do
const loginWithId = async (req, res, next) => {
  try {
    const { name, platform, platformId } = req.body;

    if (!name || !platform || !platformId) {
      return res.status(400).json({ status: 'error', message: 'Naam, platform aur ID zaroori hain' });
    }

    let user = await User.findOne({ platform, platformId });

    if (!user) {
      user = await User.create({ name, platform, platformId });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      status: 'ok',
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        platform: user.platform,
        platformId: user.platformId
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { loginWithId };