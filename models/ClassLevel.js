const mongoose = require('mongoose');

const classLevelSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true } // যেমন: "6", "7", "Admission"
}, { timestamps: true });

module.exports = mongoose.model('ClassLevel', classLevelSchema);