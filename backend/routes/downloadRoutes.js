const express = require('express');
const router = express.Router();
const downloadController = require('../controllers/downloadController');

// Download routes
router.get('/pdf/:videoId', downloadController.downloadPDF);
router.get('/docx/:videoId', downloadController.downloadDOCX);
router.get('/txt/:videoId', downloadController.downloadTXT);
router.get('/json/:videoId', downloadController.downloadJSON);

module.exports = router;
