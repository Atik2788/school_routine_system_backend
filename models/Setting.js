const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
    // Type of settings (e.g., 'whatsapp', 'ui_config', 'shift_timing')
    category: { 
        type: String, 
        required: true, 
        enum: ['whatsapp', 'ui_config', 'shift_timing'],
        default: 'whatsapp'
    },

    // WhatsApp Configuration details
    whatsapp: {
        senderNumber: String,
        isReady: { type: Boolean, default: false },
        lastConnectedAt: Date
    },

    // Requirement #2: Shift & Timing Management
    shiftTiming: {
        // নতুন যোগ করা হয়েছে: 1st Shift
        firstShift: {
            period1: { start: { type: String, default: "08:00" }, end: { type: String, default: "08:45" } },
            period2: { start: { type: String, default: "08:45" }, end: { type: String, default: "09:30" } }
        },
        secondShift: {
            period1: { start: { type: String, default: "03:00" }, end: { type: String, default: "03:45" } },
            period2: { start: { type: String, default: "03:45" }, end: { type: String, default: "04:30" } }
        },
        thirdShift: {
            period1: { start: { type: String, default: "05:30" }, end: { type: String, default: "06:15" } },
            period2: { start: { type: String, default: "06:15" }, end: { type: String, default: "07:00" } }
        }
    },

    // Requirement #5: UI Color Codes
    uiConfig: {
        electronColor: { type: String, default: "#E0FFFF" }, 
        alphaColor: { type: String, default: "#F0F8FF" },    
        offDayColor: { type: String, default: "#FF0000" }    
    }

}, { timestamps: true });

module.exports = mongoose.model('Setting', settingSchema);