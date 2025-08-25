const multer = require('multer');

const storage = multer.memoryStorage();
const fileHandle = multer({ storage }).fields([
    { name: 'profilePic', maxCount: 1 }
])

module.exports = fileHandle;
