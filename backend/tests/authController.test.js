const { expect } = require('chai');
const sinon = require('sinon');
const authController = require('../src/controllers/authController');
const authService = require('../src/services/authService');

describe('AuthController', () => {
  afterEach(() => sinon.restore());

  describe('register', () => {
    it('should return 201 on successful registration', async () => {
      const req = {
        body: { name: 'Mehnoor', email: 'mehnoor@test.com', password: 'pass123' },
      };
      const res = {
        status: sinon.stub().returnsThis(),
        json: sinon.stub(),
      };
      const next = sinon.stub();

      sinon.stub(authService, 'register').resolves({
        id: 'user123',
        name: 'Mehnoor',
        email: 'mehnoor@test.com',
      });

      // mock express-validator
      const { validationResult } = require('express-validator');
      sinon.stub(validationResult, 'withDefaults').returns(() => ({
        isEmpty: () => true,
        array: () => [],
      }));

      await authController.register(req, res, next);
      expect(res.status.calledWith(201)).to.be.true;
    });
  });

  describe('login', () => {
    it('should return 200 and token on successful login', async () => {
      const req = {
        body: { email: 'mehnoor@test.com', password: 'pass123' },
      };
      const res = {
        status: sinon.stub().returnsThis(),
        json: sinon.stub(),
      };
      const next = sinon.stub();

      sinon.stub(authService, 'login').resolves({
        token: 'mocktoken123',
        user: { id: 'user123', email: 'mehnoor@test.com' },
      });

      await authController.login(req, res, next);
      expect(res.status.calledWith(200)).to.be.true;
    });
  });
});