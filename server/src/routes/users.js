import { Router } from 'express';
// Controllers
import { getLoggedInUserHandler } from '../controllers/users.js';
// Middleware
import { validateAuthentication } from '../middleware/auth.js';

const router = Router();

// Sign-in and sign-out are better-auth's (/api/auth/*). The only thing this
// router does is let the admin page ask "who am I, and what role do I have?"
// after login (and on reload), as the old server's /users route did.
router.get('/user/get-logged-in-user', validateAuthentication, getLoggedInUserHandler);

export default router;
