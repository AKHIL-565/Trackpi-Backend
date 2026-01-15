const mongoose = require("mongoose");
const Company = require("../models/companySchema");

// 🔹 Register a new company
exports.registerCompany = async (req, res) => {
    try {
        let { companyName, industry, website, pincode, country, state, city, companySize } = req.body;

        // 🔸 Normalize input (remove commas and normalize hyphens)
        companySize = companySize.replace(/,/g, "").replace(/–/g, "-").trim();

        // 🔸 Validate required fields
        if (!companyName || !industry || !website || !pincode || !country || !state || !city || !companySize) {
            return res.status(400).json({ error: "All fields are required!" });
        }

        // 🔸 Check if companySize is valid
        const validSizes = ["1-10", "11-50", "51-100", "101-500", "501-1000", "1001-5000", "5001-10000", "10000+"];
        if (!validSizes.includes(companySize)) {
            return res.status(400).json({ error: `Invalid company size. Allowed values: ${validSizes.join(", ")}` });
        }

        // 🔸 Save new company
        const newCompany = new Company({ companyName, industry, website, pincode, country, state, city, companySize });
        await newCompany.save();

        res.status(201).json({ message: "Registration successful!", companyId: newCompany._id });
    } catch (error) {
        console.error("Error registering company:", error.message);
        res.status(500).json({ error: "Error registering company" });
    }
};

// 🔹 Get all companies
exports.getCompanies = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const companies = await Company.find()
            .skip((page - 1) * limit)
            .limit(Number(limit))
            .sort({ createdAt: -1 }); // Sort by creation date

        res.json(companies);
    } catch (error) {
        console.error("Error fetching companies:", error.message);
        res.status(500).json({ error: "Error fetching companies" });
    }
};

// 🔹 Delete a company by _id
exports.deleteCompany = async (req, res) => {
    try {
        const { _id } = req.params; // Changed from `id` to `_id`

        // 🔸 Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(_id)) {
            return res.status(400).json({ error: "Invalid company ID!" });
        }

        const company = await Company.findByIdAndDelete(_id);
        if (!company) {
            return res.status(404).json({ error: "Company not found!" });
        }

        res.status(200).json({ message: "Company deleted successfully!" });
    } catch (error) {
        console.error("Error deleting company:", error.message);
        res.status(500).json({ error: "Error deleting company" });
    }
};
