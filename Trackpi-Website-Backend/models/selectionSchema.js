const mongoose = require("mongoose");

const selectionSchema = new mongoose.Schema({
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },  // Required field
    selectedVouchers: { type: [String], required: true },
    selectedTools: { type: [String], required: true },
    noGift: { type: Boolean, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Selection", selectionSchema);

