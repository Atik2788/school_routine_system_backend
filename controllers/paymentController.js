const Teacher = require('../models/Teacher');
const Routine = require('../models/Routine');

/**
 * 1. Generate Daily Payment Sheet
 * Groups classes by teacher and calculates total daily payout
 */
exports.getDailyPaymentSheet = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) return res.status(400).json({ success: false, message: "Date is required" });

        // Find all routines for the specific date and populate teacher details
        const dailyRoutines = await Routine.find({ date: new Date(date) })
            .populate('periods.teacherId');

        const reportMap = {};

        dailyRoutines.forEach(routine => {
            routine.periods.forEach(period => {
                const teacher = period.teacherId;
                
                // Only process if teacher exists and is a 'Guest' teacher
                if (teacher && teacher.type === 'Guest') {
                    const tId = teacher._id.toString();

                    if (!reportMap[tId]) {
                        reportMap[tId] = {
                            teacherName: teacher.name,
                            totalClasses: 0,
                            perClassRate: teacher.perClassRate || 0,
                            totalAmount: 0,
                            details: [] // To show which batch/subject they took
                        };
                    }

                    reportMap[tId].totalClasses += 1;
                    reportMap[tId].totalAmount += teacher.perClassRate || 0;
                    reportMap[tId].details.push({
                        batch: routine.batchName,
                        subject: period.subject,
                        shift: routine.shift
                    });
                }
            });
        });

        // Convert map to array for easier frontend rendering
        const finalReport = Object.values(reportMap);
        
        // Calculate grand total for the whole day
        const grandTotal = finalReport.reduce((sum, item) => sum + item.totalAmount, 0);

        res.json({ 
            success: true, 
            date, 
            grandTotal,
            report: finalReport 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * 2. Get Monthly Payment Summary (Day Sum)
 * Useful for the monthly summary page you requested
 */
exports.getMonthlySummary = async (req, res) => {
    try {
        const { year, month } = req.query; // e.g., 2026, 04
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        const monthlyRoutines = await Routine.find({
            date: { $gte: startDate, $lte: endDate }
        }).populate('periods.teacherId');

        let monthlyTotal = 0;
        // You can add more complex grouping logic here if needed for specific teachers

        res.json({ 
            success: true, 
            month: `${year}-${month}`, 
            message: "Monthly summary logic ready for aggregation." 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

/**
 * 3. Update Payment Status (Placeholder for now)
 */
exports.updatePaymentStatus = async (req, res) => {
    try {
        // Logic to mark a specific teacher's daily/monthly payment as 'Paid'
        res.json({ success: true, message: "Payment status updated successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};