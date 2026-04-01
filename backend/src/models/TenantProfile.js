import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },

    roomNo: { type: String, default: "" },
    monthlyRent: { type: Number, default: 0 },

    dueAmount: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ["paid","unpaid","overdue"], default: "unpaid" },

    issueNotes: { type: String, default: "" },

    aiReminder: { type: String, default: "" },
    aiIssueSummary: { type: String, default: "" },

    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("TenantProfile", tenantSchema);
