const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        unique: true, // As per requirements: "ضمان عدم التكرار"
        trim: true
    },
    publishDate: {
        type: Date,
        required: true
    },
    sourceUrl: {
        type: String,
        required: true
    },
    likes: {
        type: Number,
        default: 0 // As per requirements: "عدد اللايكات"
    },
    scrapedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexing for better search performance
newsSchema.index({ title: 'text' });

module.exports = mongoose.model('News', newsSchema);
