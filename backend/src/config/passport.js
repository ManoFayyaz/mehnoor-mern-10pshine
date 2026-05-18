const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const logger = require('./logger');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        logger.info({ googleId: profile.id }, 'Google OAuth attempt');

        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          logger.info({ userId: user._id }, 'Existing Google user logged in');
          return done(null, user);
        }

        const existingEmailUser = await User.findOne({
          email: profile.emails[0].value,
        });

        if (existingEmailUser) {
          existingEmailUser.googleId = profile.id;
          existingEmailUser.avatar = profile.photos[0]?.value;
          await existingEmailUser.save();
          logger.info({ userId: existingEmailUser._id }, 'Linked Google account to existing user');
          return done(null, existingEmailUser);
        }

        user = await User.create({
          name: profile.displayName,
          email: profile.emails[0].value,
          googleId: profile.id,
          avatar: profile.photos[0]?.value,
          password: 'OAuth' + Math.random().toString(36).slice(-4), 
        });

        logger.info({ userId: user._id }, 'New Google user registered');
        return done(null, user);
      } catch (err) {
        logger.error({ err }, 'Google OAuth error');
        return done(err, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;