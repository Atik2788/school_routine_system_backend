const Setting = require('../models/Setting');

// ১. সেটিংস গেট করা
exports.getSettings = async (req, res) => {
    try {
        const { category } = req.params;
        const settings = await Setting.findOne({ category });
        if (!settings) {
            return res.status(200).json({ success: true, settings: null });
        }
        res.status(200).json({ success: true, settings });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// ২. শিফট টাইমিং আপডেট (১ম, ২য় ও ৩য় শিফট)
exports.updateShiftTiming = async (req, res) => {
    try {
        const { firstShift, secondShift, thirdShift } = req.body;

        const updateData = {
            category: 'shift_timing',
            shiftTiming: {
                firstShift: firstShift,
                secondShift: secondShift,
                thirdShift: thirdShift
            }
        };

        const updatedSetting = await Setting.findOneAndUpdate(
            { category: 'shift_timing' },
            updateData,
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        res.status(200).json({ success: true, message: "Shift timings updated!", data: updatedSetting });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// ৩. UI কনফিগ আপডেট
exports.updateUIConfig = async (req, res) => {
    try {
        const { electronColor, alphaColor, offDayColor } = req.body;
        const updatedSetting = await Setting.findOneAndUpdate(
            { category: 'ui_config' },
            { 
                category: 'ui_config',
                uiConfig: { electronColor, alphaColor, offDayColor }
            },
            { upsert: true, new: true }
        );
        res.status(200).json({ success: true, data: updatedSetting });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};