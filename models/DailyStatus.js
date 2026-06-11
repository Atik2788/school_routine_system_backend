const mongoose = require('mongoose');

const dailyStatusSchema = new mongoose.Schema({
    date: { type: Date, required: true },
    routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Routine' }, // মাস্টার রুটিনের লিঙ্ক
    actualTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' }, // যদি টিচার চেঞ্জ হয়
    actualSubject: String,
    messageSent: { type: Boolean, default: false },
    whatsappMessage: String, // কী মেসেজ পাঠানো হয়েছে তার রেকর্ড
    
    // পেমেন্ট সেকশন (শুধু গেস্ট টিচারদের জন্য)
    isPaidTeacher: { type: Boolean, default: false },
    paymentAmount: { type: Number, default: 0 } // ঐ দিনের ঐ ক্লাসের পেমেন্ট
}, { timestamps: true });

module.exports = mongoose.model('DailyStatus', dailyStatusSchema);