const express = require('express');
const protectRoute = require('../middleware/auth');
const userController = require('../controllers/user.controller');
const fileHandle = require('../middleware/multer');

const router = express.Router();

router.post('/register', userController.register);
router.post('/login', userController.login)
router.post('/logout', userController.logOut)


router.put('/edit-profile', protectRoute, fileHandle, userController.updateProfile);
router.get('/check', protectRoute, userController.checkAuth)


module.exports = router;
