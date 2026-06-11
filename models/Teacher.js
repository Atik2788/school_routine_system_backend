const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
    name: { type: String, required: true },
    
    // Login & WhatsApp Info
    phone: { type: String, required: true, unique: true }, 
    userId: { type: String, required: true, unique: true }, // For login identity
    password: { type: String, required: true }, 

    // Expertise
    subject: { type: String }, // Expert subject (Single string for primary)
    subjects: [String], // Additional subjects if any

    // Requirement: Shift management (2nd Shift, 3rd Shift etc)
    shifts: { 
        type: [String], 
        enum: ['1st Shift','2nd Shift', '3rd Shift'], 
        default: [] 
    },

    // Payment Logic
    teacherType: { 
        type: String, 
        enum: ['Permanent', 'Per-Class'], 
        default: 'Per-Class' 
    }, 
    perClassRate: { type: Number, default: 0 }, 

    // Conflict Detection: Multiple Off Days
    offDays: {
    type: [String], 
    default: [] 
  },

  customLeaves: {
    type: [String], // আমরা YYYY-MM-DD ফরম্যাটে ডেট স্ট্রিং সেভ রাখব
    default: []
  },

    status: { type: String, enum: ['Active', 'On Leave'], default: 'Active' },
    role: { type: String, default: 'Teacher' },

    image: { type: String, default: "" },
    isDeleted: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

module.exports = mongoose.model('Teacher', teacherSchema);