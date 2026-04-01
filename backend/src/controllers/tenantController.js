import User from "../models/User.js";
import TenantProfile from "../models/TenantProfile.js";
import { generateTenantAI } from "../services/groqService.js";
import { sendEmail } from "../services/resendService.js";

export async function getMe(req, res, next){
  try{
    const me = await TenantProfile.findOne({ user: req.user._id }).populate("user", "name email");
    res.json(me);
  }catch(err){ next(err); }
}

export async function listAll(req, res, next){
  try{
    const items = await TenantProfile.find().populate("user", "name email").sort({ updatedAt: -1 });
    res.json(items);
  }catch(err){ next(err); }
}

export async function upsertTenant(req, res, next){
  try{
    const { email, roomNo, monthlyRent, dueAmount, paymentStatus, issueNotes } = req.body;

    const targetUser = await User.findOne({ email });
    if(!targetUser){ res.status(400); throw new Error("User not found"); }

    let profile = await TenantProfile.findOne({ user: targetUser._id });
    if(!profile){
      profile = await TenantProfile.create({ user: targetUser._id });
    }

    profile.roomNo = roomNo;
    profile.monthlyRent = monthlyRent;
    profile.dueAmount = dueAmount;
    profile.paymentStatus = paymentStatus;
    profile.issueNotes = issueNotes || "";
    profile.updatedBy = req.user._id;

    // AI generation
    const ai = await generateTenantAI({
      tenantName: targetUser.name,
      roomNo,
      dueAmount,
      paymentStatus,
      issueNotes
    });

    profile.aiReminder = ai.aiReminder;
    profile.aiIssueSummary = ai.aiIssueSummary;

    await profile.save();
    res.status(201).json(profile);
  }catch(err){ next(err); }
}

export async function sendReminder(req, res, next){
  try{
    const { id } = req.params;
    const t = await TenantProfile.findById(id).populate("user", "email name");
    if(!t){ res.status(404); throw new Error("Tenant not found"); }

    // optional email to tenant
    await sendEmail({
      to: t.user.email,
      subject: "PG Rent Reminder",
      html: `<p>${t.aiReminder || "Please pay your dues at the earliest."}</p>`
    }).catch(()=>{});

    res.json({ message: "Reminder generated/sent (if Resend configured)" });
  }catch(err){ next(err); }
}
