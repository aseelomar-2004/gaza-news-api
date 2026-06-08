const News = require('../models/News');
const { scrapeNews } = require('../services/scraperService');

/**
 * @desc    Get all news with filtering, sorting, and pagination
 * @route   GET /api/news
 */
exports.getNews = async (req, res) => {
    try {
        const { title, date, sort, page = 1, limit = 10 } = req.query;
        
        const query = {};
        
        // Filtering by title
        if (title) {
            query.title = { $regex: title, $options: 'i' };
        }
        
        // Filtering by date
        if (date) {
            const searchDate = new Date(date);
            const nextDay = new Date(date);
            nextDay.setDate(nextDay.getDate() + 1);
            query.publishDate = { $gte: searchDate, $lt: nextDay };
        }
        
        // Sorting
        let sortOptions = { publishDate: -1 }; // Default: newest first
        if (sort === 'date_asc') sortOptions = { publishDate: 1 };
        if (sort === 'date_desc') sortOptions = { publishDate: -1 };
        
        // Pagination
        const skip = (page - 1) * limit;
        
        const news = await News.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await News.countDocuments(query);
        
        res.status(200).json({
            success: true,
            count: news.length,
            total,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit)
            },
            data: news
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * @desc    Like a news item
 * @route   POST /api/news/:id/like
 */
exports.likeNews = async (req, res) => {
    try {
        const news = await News.findById(req.params.id);
        
        if (!news) {
            return res.status(404).json({ success: false, message: 'الخبر غير موجود' });
        }
        
        news.likes += 1;
        await news.save();
        
        res.status(200).json({
            success: true,
            message: 'تمت إضافة الإعجاب بنجاح',
            data: { likes: news.likes }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * @desc    Trigger scraping manually
 * @route   POST /api/news/scrape
 */
exports.triggerScrape = async (req, res) => {
    try {
        const scrapedData = await scrapeNews(10);
        let addedCount = 0;
        
        for (const item of scrapedData) {
            // Check if exists to avoid duplicates (as per requirements)
            const exists = await News.findOne({ title: item.title });
            if (!exists) {
                await News.create(item);
                addedCount++;
            }
        }
        
        res.status(200).json({
            success: true,
            message: `تمت عملية الجلب بنجاح. تم إضافة ${addedCount} خبر جديد.`,
            totalScraped: scrapedData.length
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
