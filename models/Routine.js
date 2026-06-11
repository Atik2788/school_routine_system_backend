const mongoose = require('mongoose');

const routineSchema = new mongoose.Schema({
    // Date-Wise Setup (Requirement #3)
    date: { type: Date, required: true }, 
    
    // Day of the week for logic (e.g., Saturday) - এটা সেভ করার আগে অটো পোপুলেট করা যায়
    dayName: { type: String }, 

    // Class levels (e.g., 9, 10, 11, 12)
    classLevel: { type: String, required: true }, 

    // Shifts
    shift: { type: String, enum: ['2nd', '3rd'], required: true },

    // Batch Names (Alpha, Beta, Electron, etc.)
    batch: { type: String, required: true }, 

    periods: [{
        slotNumber: { type: Number, required: true }, // Period 1 or 2
        startTime: String, 
        endTime: String,
        subject: String, 
        teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', default: null },
        isHoliday: { type: Boolean, default: false }
    }],

    // Requirement #3: Extra Class or Exam Box
    extraInfo: {
        title: { type: String, default: "" }, // Exam Name or Extra Class details
        isHiddenInPrint: { type: Boolean, default: false } // Requirement #5: Print Option
    },

    // Requirement #3: 14 Days Cycle tracking
    cycleId: { type: String }, // To group routines that belong to the same 14-day cycle

    isMirrorSwapped: { type: Boolean, default: false }

}, { timestamps: true });

// --- গুরুত্বপূর্ণ পরিবর্তন: কম্পাউন্ড ইউনিক ইনডেক্স ---
// এর ফলে একই দিনে, একই শিফটে, একই ব্যাচের দুইটা আলাদা রুটিন ডকুমেন্ট ডাটাবেজে তৈরি হতে পারবে না।
routineSchema.index({ date: 1, batch: 1, shift: 1 }, { unique: true });


// --- প্রি-সেভ মিডলওয়্যার (Mongoose Pre-save Hook) ---
// আপনি যখনই শুধু 'date' পাঠাবেন, ডাটাবেজে সেভ হওয়ার আগে এই কোড অটোমেটিক 'dayName' (যেমন: 'Saturday') বের করে ফিল্ডে বসিয়ে দেবে।
routineSchema.pre('save', function(next) {
    if (this.date) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dateObj = new Date(this.date);
        this.dayName = days[dateObj.getDay()];
    }
    next();
});

module.exports = mongoose.model('Routine', routineSchema);