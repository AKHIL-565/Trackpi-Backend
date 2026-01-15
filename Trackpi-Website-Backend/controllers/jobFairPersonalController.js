const JobFair = require("../models/jobFairPersonalSchema");
const Company = require("../models/companySchema");

// 🔹 Add Job Fair with companyId
exports.addJobFair = async (req, res) => {
    try {
        const { fullName, designation, email, phone, alternateContact, companyId } = req.body;

        if (!fullName || !designation || !email || !phone) {
            return res.status(400).json({ message: "All required fields must be filled!" });
        }

        const company = await Company.findById(companyId);
        if (!company) {
            return res.status(400).json({ message: "Invalid company ID provided!" });
        }

        const newEntry = new JobFair({ fullName, designation, email, phone, alternateContact, companyId });
        await newEntry.save();

        res.status(201).json({ message: "Job Fair entry added successfully", data: newEntry });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// 🔹 Get Job Fairs and populate company details
exports.getJobFairs = async (req, res) => {
    try {
        const { companyId, page = 1, limit = 10 } = req.query;
        const query = companyId ? { companyId } : {};

        const jobFairs = await JobFair.find(query)
            .skip((page - 1) * limit)
            .limit(Number(limit))
            .populate("companyId")
            .sort({ createdAt: -1 }); // Ensure sorting works

        res.status(200).json({ message: "Job Fair entries retrieved successfully", data: jobFairs });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// 🔹 Delete Job Fair by ID
exports.deleteJobFair = async (req, res) => {
    try {
        const { id } = req.params;
        const jobFairEntry = await JobFair.findById(id);

        if (!jobFairEntry) {
            return res.status(404).json({ message: "Job fair entry not found" });
        }

        await JobFair.findByIdAndDelete(id);
        await Company.updateOne({ _id: jobFairEntry.companyId }, { $pull: { jobFairs: jobFairEntry._id } });

        res.status(200).json({ message: "Job Fair entry deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
