const Company = require("../models/companySchema");
const JobFair = require("../models/jobFairPersonalSchema");
const Selection = require("../models/selectionSchema");

// Fetch and combine data from all three collections
exports.getAllUserDetails = async (req, res) => {
    try {
        console.log("Fetching companies...");
        const companies = await Company.find();
        console.log("Companies fetched:", companies.length);

        if (!companies.length) {
            return res.status(404).json({ message: "No companies found" });
        }

        console.log("Fetching job fair users...");
        const jobFairUsers = await JobFair.find().populate("companyId");
        console.log("Job fair users fetched:", jobFairUsers.length);

        if (!jobFairUsers.length) {
            console.warn("No job fair users found");
        }

        console.log("Fetching selections...");
        const selections = await Selection.find();
        console.log("Selections fetched:", selections.length);

        if (!selections.length) {
            console.warn("No selections found");
        }

        // Combine the data
        const combinedData = companies.map(company => {
            // Find the corresponding job fair user for the company
            const jobFairUser = jobFairUsers.find(user => {
                if (!user.companyId || !user.companyId._id) {
                    console.warn("JobFair user has invalid companyId:", user);
                    return false;
                }
                return user.companyId._id.toString() === company._id.toString();
            });

            // Find the corresponding selection for the company
            const selection = selections.find(sel => {
                if (!sel.companyId) {
                    console.warn("Selection has invalid companyId:", sel);
                    return false;
                }
                return sel.companyId.toString() === company._id.toString();
            });

            return {
                company: company,
                jobFairUser: jobFairUser || { fullName: "N/A", email: "N/A", phone: "N/A" },
                selection: selection || { selectedVouchers: [], selectedTools: [] },
            };
        });

        res.status(200).json({ message: "All user details fetched successfully", data: combinedData });
    } catch (error) {
        console.error("Error in getAllUserDetails:", error);
        res.status(500).json({ message: "Error fetching user details", error: error.message });
    }
};