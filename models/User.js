const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { 
        type: String, 
        enum: ['Admin', 'Editor', 'Teacher'], 
        required: true 
    },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' } // শুধু টিচার রোলের জন্য
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);