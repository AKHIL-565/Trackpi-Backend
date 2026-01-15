const mongoose = require("mongoose");

const JobFairUserSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  designation: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  alternateContact: { type: String },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model("Jobfair", JobFairUserSchema); 