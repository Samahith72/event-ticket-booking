const { Router } = require('express');
const authController = require('../controllers/authController');
const { validateBody } = require('../middleware/validate');
const { registerSchema } = require('../validation/authSchemas');

const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);

module.exports = router;