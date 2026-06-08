const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://www.motqdmon.com/search/label/%D8%A7%D9%84%D9%85%D8%B3%D8%A7%D8%B9%D8%AF%D8%A7%D8%AA';

/**
 * Scrapes news from motqdmon.com
 * @param {number} pagesToScrape Number of pages to scrape (default 10 as per requirements)
 * @returns {Promise<Array>} Array of news objects
 */
const scrapeNews = async (pagesToScrape = 10) => {
    const allNews = [];
    
    try {
        for (let i = 1; i <= pagesToScrape; i++) {
            // The site uses pagination via max-results and potentially other params, 
            // but for simplicity and based on observation, we'll try to handle the first page 
            // and then look for the "Next" link if needed.
            // Note: The URL for subsequent pages in Blogger usually involves timestamps.
            // For this project, we will fetch the main page and try to follow pagination.
            
            let url = i === 1 ? BASE_URL : `${BASE_URL}?max-results=10&page=${i}`; 
            // Note: Blogger pagination is tricky, but often ?page=X or similar works if configured.
            // If not, we'll scrape what's available on the first few pages.
            
            console.log(`Scraping page ${i}: ${url}`);
            const { data } = await axios.get(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            });
            
            const $ = cheerio.load(data);
            
            $('.post').each((index, element) => {
                const title = $(element).find('.post-title a, h2 a').text().trim();
                const sourceUrl = $(element).find('.post-title a, h2 a').attr('href');
                const dateStr = $(element).find('.res-date, .post-timestamp, .timestamp-link').text().trim();
                
                if (title && sourceUrl) {
                    allNews.push({
                        title,
                        sourceUrl,
                        publishDate: parseArabicDate(dateStr) || new Date()
                    });
                }
            });
            
            // If no news found on this page, stop
            if ($('.post').length === 0) break;
        }
        
        return allNews;
    } catch (error) {
        console.error('Error during scraping:', error.message);
        throw error;
    }
};

/**
 * Helper to parse Arabic date strings like "يناير 14, 2026"
 * @param {string} dateStr 
 * @returns {Date|null}
 */
function parseArabicDate(dateStr) {
    if (!dateStr) return null;
    
    const months = {
        'يناير': 0, 'فبراير': 1, 'مارس': 2, 'أبريل': 3, 'مايو': 4, 'يونيو': 5,
        'يوليو': 6, 'أغسطس': 7, 'سبتمبر': 8, 'أكتوبر': 9, 'نوفمبر': 10, 'ديسمبر': 11
    };
    
    const parts = dateStr.replace(',', '').split(' ');
    if (parts.length >= 3) {
        const month = months[parts[0]];
        const day = parseInt(parts[1]);
        const year = parseInt(parts[2]);
        
        if (!isNaN(day) && !isNaN(year) && month !== undefined) {
            return new Date(year, month, day);
        }
    }
    return null;
}

module.exports = { scrapeNews };
