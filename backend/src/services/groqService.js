/**
 * Groq AI
 * - generate payment reminder
 * - summarize tenant issues
 */
async function callGroq({ system, prompt, temperature=0.35, max_tokens=220 }){
  const apiKey = process.env.GROQ_API_KEY;
  if(!apiKey) throw new Error("GROQ_API_KEY missing in .env");

  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt }
      ],
      temperature,
      max_tokens
    })
  });

  const data = await response.json();
  if(!response.ok){
    const msg = data?.error?.message || "Groq API error";
    throw new Error(msg);
  }

  return data?.choices?.[0]?.message?.content?.trim() || "";
}

export async function generateTenantAI({ tenantName, roomNo, dueAmount, paymentStatus, issueNotes }){
  const system = "You write polite payment reminders and summarize hostel/PG tenant issues.";
  const prompt = `Tenant:
- name: ${tenantName}
- room: ${roomNo}
- due amount: ₹${dueAmount}
- payment status: ${paymentStatus}
- issue notes: ${issueNotes || "none"}

Generate:
1) Payment Reminder (short message, polite but firm)
2) Issue Summary (2-4 bullets, actionable)`;

  const text = await callGroq({ system, prompt, temperature: 0.35, max_tokens: 240 });

  // naive parsing
  const lines = text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const reminder = lines.slice(0,2).join(" ");
  const issueSummary = lines.slice(2).join("\n");
  return { aiReminder: reminder, aiIssueSummary: issueSummary };
}
