const router = require('express').Router();
const passport = require('../config/passport');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/auth?error=oauth_failed`,
  }),
  (req, res) => {
    try {
      const token = jwt.sign(
        { id: req.user._id, email: req.user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      logger.info({ userId: req.user._id }, 'Google OAuth login successful');

      res.redirect(
        `${process.env.CLIENT_URL}/auth/callback?token=${token}&name=${encodeURIComponent(req.user.name)}&email=${encodeURIComponent(req.user.email || '')}&id=${req.user._id}`
      );
    } catch (err) {
      logger.error({ err }, 'OAuth callback error');
      res.redirect(`${process.env.CLIENT_URL}/auth?error=token_failed`);
    }
  }
);

module.exports = router;