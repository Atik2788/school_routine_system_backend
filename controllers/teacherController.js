const Teacher = require('../models/Teacher');

/**
 * 1. Add a new teacher (Admin only)
 */
exports.addTeacher = async (req, res) => {
    try {
        const { 
            name, whatsappNumber, subject, 
            teacherType, perClassRate, offDays, shifts 
        } = req.body;

        const newTeacher = new Teacher({
            name,
            phone: whatsappNumber,
            userId: whatsappNumber,
            password: whatsappNumber,
            subject,
            teacherType,
            perClassRate: teacherType === 'Per-Class' ? perClassRate : 0,
            offDays: Array.isArray(offDays) ? offDays : [], // নিশ্চিত করা হলো এটি অ্যারে হিসেবে যাচ্ছে
            shifts,
            isDeleted: false,
            customLeaves: [] // ডিফল্ট খালি অ্যারে
        });

        await newTeacher.save();
        res.status(201).json({ success: true, message: "Teacher Added!" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 2. Update Teacher Info (সপ্তাহে একাধিক অফ-ডে সাপোর্টসহ)
 */
exports.updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, perClassRate, teacherType, offDays, status, subject, image, shifts } = req.body;

        let teacher = await Teacher.findById(id);
        if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });

        // বেসিক ফিল্ডস আপডেট
        if (name) teacher.name = name;
        if (image) teacher.image = image;
        if (phone) {
            teacher.phone = phone;
            teacher.userId = phone;
        }
        if (subject) teacher.subject = subject;
        if (teacherType) teacher.teacherType = teacherType;
        if (perClassRate !== undefined) teacher.perClassRate = perClassRate;
        if (shifts) teacher.shifts = shifts;
        if (status) teacher.status = status;

        // সপ্তাহে ১ দিন বা একাধিক অফ-ডে (Array) আপডেট করার লজিক
        if (offDays && Array.isArray(offDays)) {
            teacher.offDays = offDays;
        }

        await teacher.save();
        res.json({ success: true, message: "Updated!", teacher });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 3. Get all teachers list (Active Only)
 */
exports.getAllTeachers = async (req, res) => {
    try {
        // নতুন ও পুরাতন সব টিচার হ্যান্ডেল করতে $ne: true ব্যবহার করা হয়েছে
        const teachers = await Teacher.find({ isDeleted: { $ne: true } }).sort({ name: 1 });
        res.json({ success: true, count: teachers.length, teachers });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 4. Get Deleted Teachers (Archive/Trash)
 */
exports.getDeletedTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.find({ isDeleted: true }).sort({ updatedAt: -1 });
        res.json({ success: true, count: teachers.length, teachers });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 5. Soft Delete Teacher (Move to Archive)
 */
exports.deleteTeacher = async (req, res) => {
    try {
        const { id } = req.params;

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            id,
            { 
                isDeleted: true, 
                status: 'Inactive' 
            },
            { new: true }
        );

        if (!updatedTeacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        res.json({ success: true, message: "Teacher moved to archive successfully" });
    } catch (err) {
        console.error("Error in deleteTeacher backend:", err);
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 6. Restore Teacher (Bring back from Archive)
 */
exports.restoreTeacher = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });

        teacher.isDeleted = false;
        teacher.status = 'Active'; 
        await teacher.save();

        res.json({ success: true, message: "Teacher restored to main list" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 7. Get Single Teacher Info
 */
exports.getTeacherById = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ message: "Teacher not found" });
        res.json({ success: true, teacher });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 8. Add Custom Leave Date (নির্দিষ্ট তারিখে ছুটি যোগ করা)
 * রিকোয়েস্ট বডিতে ডেট ফরম্যাট হবে: "YYYY-MM-DD"
 */
exports.addCustomLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { date } = req.body; 

        if (!date) return res.status(400).json({ success: false, message: "Date is required" });

        // $addToSet ব্যবহার করা হয়েছে যাতে একই ডেট ডুপ্লিকেট না হয়
        const teacher = await Teacher.findByIdAndUpdate(
            id,
            { $addToSet: { customLeaves: date } },
            { new: true }
        );

        if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });

        res.json({ success: true, message: "Leave date added successfully", customLeaves: teacher.customLeaves });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 9. Remove Custom Leave Date (নির্দিষ্ট তারিখের ছুটি বাতিল করা)
 */
exports.removeCustomLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { date } = req.body; 

        if (!date) return res.status(400).json({ success: false, message: "Date is required" });

        // $pull দিয়ে অ্যারে থেকে নির্দিষ্ট তারিখটি রিমুভ করা হচ্ছে
        const teacher = await Teacher.findByIdAndUpdate(
            id,
            { $pull: { customLeaves: date } },
            { new: true }
        );

        if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });

        res.json({ success: true, message: "Leave date removed successfully", customLeaves: teacher.customLeaves });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};