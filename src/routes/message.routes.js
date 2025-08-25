const express = require('express');
const protectRoute = require('../middleware/auth');
const messageController = require('../controllers/message.controller');

const router = express.Router();


router.get('/users', protectRoute, messageController.getUserForSidebar)
router.get('/:id', protectRoute, messageController.getMessages)
router.put('/mark/:id', protectRoute, messageController.markMessageAsSeen)
router.post('/send/:id', protectRoute, messageController.sendMessage)

module.exports = router
