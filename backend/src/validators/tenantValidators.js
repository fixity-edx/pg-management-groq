import { body } from "express-validator";

export const upsertRules = [
  body("email").isEmail().withMessage("Valid email required"),
  body("roomNo").trim().isLength({ min: 1 }).withMessage("Room required"),
  body("monthlyRent").isNumeric().withMessage("monthlyRent must be numeric"),
  body("dueAmount").isNumeric().withMessage("dueAmount must be numeric"),
  body("paymentStatus").isIn(["paid","unpaid","overdue"]).withMessage("Invalid paymentStatus"),
  body("issueNotes").optional().trim(),
];
