const Routine = require('../models/Routine');
const Teacher = require('../models/Teacher');
const ClassLevel = require('../models/ClassLevel'); // নতুন কালেকশন মডেলটি যুক্ত করা হলো

/**
 * 1. Create or Update Routine for a specific date (With Auto-Saving Custom Classes)
 */
exports.createRoutine = async (req, res) => {
    try {
        const { date, shift, classLevel, batch, periods, cycleId } = req.body;
        
        // ১. ক্লাস লেভেলটি ট্রিম করে ডাটাবেজে স্থায়ীভাবে সেভ বা আপসার্ট করা হচ্ছে
        const cleanedClassLevel = classLevel.trim();
        await ClassLevel.findOneAndUpdate(
            { name: cleanedClassLevel },
            { name: cleanedClassLevel },
            { upsert: true, new: true }
        );

        // ২. রুটিন আপডেট বা নতুন তৈরি (upsert) করা হচ্ছে
        const routine = await Routine.findOneAndUpdate(
            { date: new Date(date), shift, batch },
            { classLevel: cleanedClassLevel, periods, cycleId },
            { upsert: true, new: true }
        );

        res.status(200).json({ success: true, message: "Routine and Class Level saved successfully!", routine });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * 2. Check Teacher Availability (Off Day, Custom Leave & Conflict)
 */
exports.checkTeacherAvailability = async (req, res) => {
    try {
        const { teacherId, date, slotNumber, shift } = req.body;

        const teacher = await Teacher.findOne({ _id: teacherId, isDeleted: false });
        if (!teacher) {
            return res.json({ available: false, message: "Teacher not found or inactive" });
        }

        // ১. সাপ্তাহিক অফ-ডে চেক
        const dateObj = new Date(date);
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayName = days[dateObj.getDay()];

        if (teacher.offDays.includes(dayName)) {
            return res.json({ available: false, message: `Teacher's weekly off-day (${dayName})` });
        }

        // ২. কাস্টম লিভ চেক (নির্দিষ্ট তারিখের ছুটি)
        const formattedDate = date.split('T')[0]; // YYYY-MM-DD ফরম্যাট নিশ্চিত করতে
        if (teacher.customLeaves && teacher.customLeaves.includes(formattedDate)) {
            return res.json({ available: false, message: `Teacher is on custom leave on this date (${formattedDate})` });
        }

        // ৩. টাইম স্লট বা পিরিয়ড ক্লাশ চেক (একই দিনে, একই শিফটে, একই পিরিয়ডে অন্য ক্লাস আছে কি না)
        const conflict = await Routine.findOne({
            date: dateObj,
            shift,
            "periods": {
                $elemMatch: { slotNumber: Number(slotNumber), teacher: teacherId }
            }
        });

        if (conflict) {
            return res.json({ 
                available: false, 
                message: `Conflict: Already teaching Class: ${conflict.classLevel}, Batch: ${conflict.batch}` 
            });
        }

        res.json({ available: true, message: "Teacher is available." });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * 3. Mirror Swapping Logic
 */
exports.swapBatchRoutine = async (req, res) => {
    try {
        const { sourceBatch, targetBatch, date, shift } = req.body;
        const targetDate = new Date(date);

        const sourceRoutine = await Routine.findOne({ 
            date: targetDate, 
            shift, 
            batch: sourceBatch 
        });

        if (!sourceRoutine) {
            return res.status(404).json({ message: `Source batch (${sourceBatch}) routine not found for this day.` });
        }

        // Mirroring Logic: রিভার্স করা হচ্ছে কিন্তু slotNumber সিরিয়াল (১, ২) ঠিক রাখা হচ্ছে
        const mirroredPeriods = [...sourceRoutine.periods].reverse().map((p, index) => ({
            slotNumber: index + 1, // ১ নম্বর স্লট, ২ নম্বর স্লট মেইনটেইন হবে
            startTime: p.startTime,
            endTime: p.endTime,
            subject: p.subject,
            teacher: p.teacher,
            isHoliday: p.isHoliday
        }));

        // টার্গেট ব্যাচে এই মিরর করা পিরিয়ড সেভ করা হচ্ছে
        const updatedRoutine = await Routine.findOneAndUpdate(
            { date: targetDate, shift, batch: targetBatch },
            { 
                periods: mirroredPeriods,
                classLevel: sourceRoutine.classLevel, // ক্লাস লেভেল সেম থাকবে
                isMirrorSwapped: true 
            },
            { upsert: true, new: true }
        );

        res.status(200).json({ success: true, message: "Mirror swap successful!", routine: updatedRoutine });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * 4. 14 Days Cycle Automation
 */
exports.repeatCycle = async (req, res) => {
    try {
        const { targetDate, cycleId } = req.body; 
        
        const currentTargetDate = new Date(targetDate);
        const lookBackDate = new Date(targetDate);
        lookBackDate.setDate(lookBackDate.getDate() - 14); // ঠিক ১৪ দিন আগের তারিখ

        // ১৪ দিন আগের রুটিনগুলো খুঁজে বের করা
        const oldRoutines = await Routine.find({ date: lookBackDate });

        if (oldRoutines.length === 0) {
            return res.status(404).json({ message: "No routine found 14 days ago to repeat." });
        }

        // ওল্ড রুটিনগুলো লুপ ঘুরিয়ে নতুন টার্গেট ডেট দিয়ে ডাটাবেজে আপসার্ট (Upsert) করা
        const bulkOperations = oldRoutines.map(r => {
            return Routine.findOneAndUpdate(
                { date: currentTargetDate, shift: r.shift, batch: r.batch },
                {
                    classLevel: r.classLevel,
                    periods: r.periods,
                    cycleId: cycleId || r.cycleId,
                    isMirrorSwapped: false // নতুন সাইকেলে সোয়াপ ফলস রাখাই বেস্ট
                },
                { upsert: true, new: true }
            );
        });

        await Promise.all(bulkOperations);

        res.json({ success: true, message: "14-day cycle repeated and synchronized successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * 5. Get Unique Class Levels From ClassLevel Collection (With Default Initializer)
 */
exports.getUniqueClassLevels = async (req, res) => {
    try {
        // ১. ClassLevel কালেকশন থেকে ডাটা নিয়ে আসা (Sorting text/number logic safely)
        let classes = await ClassLevel.find().sort({ name: 1 });
        
        // ২. যদি প্রথমবার রান করার কারণে ডাটাবেজ একদম ফাঁকা থাকে, তবে ডিফল্ট ৭টি ক্লাস সিড (Seed) করে নেবে
        if (classes.length === 0) {
            const defaultClasses = ['6', '7', '8', '9', '10', '11', '12'];
            await ClassLevel.insertMany(defaultClasses.map(cls => ({ name: cls })));
            classes = await ClassLevel.find().sort({ name: 1 });
        }

        // ৩. ফ্রন্টএন্ডে সরাসরি জাস্ট একটা অ্যারে আকারে স্ট্রিংগুলো পাঠানো হচ্ছে
        const classNames = classes.map(c => c.name);
        res.json({ success: true, classes: classNames });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};


// ... তোমার আগের সব কোড উপরে থাকবে ...

/**
 * 6. Get All Routines by Date (ফ্রন্টএন্ড ভিউয়ারের জন্য নতুন যুক্ত করা হলো)
 * @route GET /api/routine?date=YYYY-MM-DD
 */
/**
 * 6. Get All Routines by Date or Date Range (400 Error Fixer)
 * @route GET /api/routine
 */
exports.getRoutinesByDate = async (req, res) => {
    try {
        const { date, startDate, endDate } = req.query;

        let queryCondition = {};

        // ১. যদি ফ্রন্টএন্ড থেকে পুরো মাসের রেঞ্জ পাঠানো হয় (startDate & endDate)
        if (startDate && endDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);

            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);

            queryCondition.date = { $gte: start, $lte: end };
        } 
        // ২. যদি ফ্রন্টএন্ড থেকে শুধু একটি নির্দিষ্ট দিনের ডেট পাঠানো হয় (?date=2026-05-18)
        else if (date) {
            const targetDate = new Date(date);
            const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
            const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

            queryCondition.date = { $gte: startOfDay, $lte: endOfDay };
        } 
        // ৩. যদি কোনো প্যারামিটারই না থাকে
        else {
            return res.status(400).json({ 
                success: false, 
                message: "Please provide either 'date' or both 'startDate' and 'endDate' parameters." 
            });
        }

        // ডাটাবেজ থেকে কুয়েরি করা এবং টিচারের নাম পপুলেট করা
        const routines = await Routine.find(queryCondition)
            .populate('periods.teacher', 'name')
            .exec();

        res.status(200).json({
            success: true,
            count: routines.length,
            routines
        });
    } catch (error) {
        console.error("Error in getRoutinesByDate:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};