import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
  updateProfileValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '../validators/auth.validator';

const router = Router();

router.post('/register', registerValidator, authController.register);

router.post('/login', loginValidator, authController.login);

router.post('/refresh', refreshTokenValidator, authController.refresh);

router.post('/logout', authenticate, authController.logout);

router.get('/me', authenticate, authController.getProfile);

router.put('/me', authenticate, updateProfileValidator, authController.updateProfile);

router.post('/forgot-password', forgotPasswordValidator, authController.forgotPassword);

router.post('/reset-password', resetPasswordValidator, authController.resetPassword);

export default router;
