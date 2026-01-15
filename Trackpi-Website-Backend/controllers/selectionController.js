const Selection = require("../models/selectionSchema");
const mongoose = require("mongoose");

// 🔹 Fetch all selections (without userId)
exports.getSelection = async (req, res) => {
  try {
      const selections = await Selection.find({}, { selectedVouchers: 1, selectedTools: 1, noGift: 1 }); // Exclude unnecessary fields

      if (!selections.length) {
          return res.status(404).json({ message: "No selections found" });
      }

      res.status(200).json({ message: "Selections retrieved successfully", data: selections });
  } catch (error) {
      console.error("Error fetching selections:", error);
      res.status(500).json({ message: "Internal server error" });
  }
};

exports.saveSelection = async (req, res) => {
  try {
      const { companyId, selectedVouchers, selectedTools, noGift } = req.body;

      // Ensure companyId is provided and is a valid ObjectId
      if (!companyId || !mongoose.Types.ObjectId.isValid(companyId)) {
          return res.status(400).json({ message: "Invalid or missing companyId" });
      }

      if (!Array.isArray(selectedVouchers) || !Array.isArray(selectedTools)) {
          return res.status(400).json({ message: "Invalid input format for vouchers or tools" });
      }

      if (typeof noGift !== "boolean") {
          return res.status(400).json({ message: "Invalid input format for noGift" });
      }

      if (selectedVouchers.length > 2) {
          return res.status(400).json({ message: "Only 2 vouchers can be selected" });
      }

      if (selectedTools.length > 4) {
          return res.status(400).json({ message: "Only 4 tools can be selected" });
      }

      // Convert companyId to ObjectId
      const selection = new Selection({
          companyId: new mongoose.Types.ObjectId(companyId),
          selectedVouchers,
          selectedTools,
          noGift
      });

      await selection.save();
      res.status(201).json({ message: "Selection saved successfully", selection });

  } catch (error) {
      console.error("Error saving selection:", error);
      res.status(500).json({ message: "Internal server error" });
  }
};


// Fetch selected vouchers by ID
exports.getSelectedVouchersById = async (req, res) => {
  try {
    const { id } = req.params;
    const selection = await Selection.findById(id);
    
    if (!selection) {
      return res.status(404).json({ message: "Selection not found" });
    }

    // Assuming you have voucher images stored with URLs
    const voucherImages = selection.selectedVouchers.map(voucher => ({
      imageUrl: `/public/assets/svg/${voucher}.jpg`, // Adjust the path as per your setup
    }));

    res.status(200).json(voucherImages);
  } catch (error) {
    console.error("Error fetching vouchers:", error);
    res.status(500).json({ message: "Internal server error" });
  }

};
