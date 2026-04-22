const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authService = require('../src/services/authService');
const User = require('../src/models/User');

describe('AuthService', () => {
  afterEach(() => sinon.restore());

  describe('register', () => {
    it('should register a new user successfully', async () => {
      sinon.stub(User, 'findOne').resolves(null);
      sinon.stub(User, 'create').resolves({
        _id: 'user123',
        name: 'Mehnoor',
        email: 'mehnoor@test.com',
        username: 'mehnoor',
        createdAt: new Date(),
      });

      const user = await authService.register({
        name: 'Mehnoor',
        email: 'mehnoor@test.com',
        password: 'pass123',
      });

      expect(user).to.have.property('id');
      expect(user.email).to.equal('mehnoor@test.com');
    });

    it('should throw 409 if email already exists', async () => {
      sinon.stub(User, 'findOne').resolves({
        _id: 'user123',
        email: 'mehnoor@test.com',
      });

      try {
        await authService.register({
          name: 'Mehnoor',
          email: 'mehnoor@test.com',
          password: 'pass123',
        });
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(409);
        expect(err.message).to.equal('Email already registered');
      }
    });

    it('should throw 409 if username already exists', async () => {
      sinon.stub(User, 'findOne').resolves({
        _id: 'user123',
        username: 'mehnoor',
      });

      try {
        await authService.register({
          name: 'Mehnoor',
          username: 'mehnoor',
          password: 'pass123',
        });
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(409);
      }
    });
  });

  describe('login', () => {
    it('should login successfully with email and return token', async () => {
      const mockUser = {
        _id: 'user123',
        email: 'mehnoor@test.com',
        name: 'Mehnoor',
        comparePassword: sinon.stub().resolves(true),
      };

      sinon.stub(User, 'findOne').returns({
        select: sinon.stub().resolves(mockUser),
      });

      process.env.JWT_SECRET = 'testsecret';

      const result = await authService.login({
        email: 'mehnoor@test.com',
        password: 'pass123',
      });

      expect(result).to.have.property('token');
      expect(result.user.email).to.equal('mehnoor@test.com');
    });

    it('should throw 401 if user not found', async () => {
      sinon.stub(User, 'findOne').returns({
        select: sinon.stub().resolves(null),
      });

      try {
        await authService.login({
          email: 'wrong@test.com',
          password: 'pass123',
        });
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(401);
        expect(err.message).to.equal('Invalid credentials');
      }
    });

    it('should throw 401 if password is incorrect', async () => {
      const mockUser = {
        _id: 'user123',
        email: 'mehnoor@test.com',
        comparePassword: sinon.stub().resolves(false),
      };

      sinon.stub(User, 'findOne').returns({
        select: sinon.stub().resolves(mockUser),
      });

      try {
        await authService.login({
          email: 'mehnoor@test.com',
          password: 'wrongpass',
        });
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(401);
      }
    });
  });

  describe('getProfile', () => {
    it('should return user profile successfully', async () => {
      sinon.stub(User, 'findById').resolves({
        _id: 'user123',
        name: 'Mehnoor',
        email: 'mehnoor@test.com',
      });

      const user = await authService.getProfile('user123');
      expect(user).to.have.property('_id');
      expect(user.name).to.equal('Mehnoor');
    });

    it('should throw 404 if user not found', async () => {
      sinon.stub(User, 'findById').resolves(null);

      try {
        await authService.getProfile('nonexistent');
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(404);
        expect(err.message).to.equal('User not found');
      }
    });
  });
});