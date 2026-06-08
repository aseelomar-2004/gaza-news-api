const express = require('express');
const router = express.Router();
const { getNews, likeNews, triggerScrape } = require('../controllers/newsController');

// Route to get news with filtering, sorting, and pagination
router.get('/', getNews);

// Route to like a news item
router.post('/:id/like', likeNews);

// Route to manually trigger scraping
router.post('/scrape', triggerScrape);

module.exports = router;
