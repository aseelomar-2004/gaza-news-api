const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // الرابط الطويل (Standard Connection String) - أكثر استقراراً
        const atlasURI = "mongodb://aseelomar1782004_db_user:aseelom178@cluster0-shard-00-00.i5baiju.mongodb.net:27017,cluster0-shard-00-01.i5baiju.mongodb.net:27017,cluster0-shard-00-02.i5baiju.mongodb.net:27017/gaza_news_db?ssl=true&replicaSet=atlas-kvm9m7-shard-0&authSource=admin&retryWrites=true&w=majority";
        
        console.log("⏳ Connecting to MongoDB Atlas (Standard Mode)...");
        const conn = await mongoose.connect(atlasURI);
        console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Connection Error: ${error.message}`);
        console.log("تأكدي من أن حالة الـ Cluster في موقع MongoDB هي 'Active' وليست 'Paused'");
    }
};

module.exports = connectDB;
