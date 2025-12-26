import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string().min(1)
      })
    )
    .min(1),
  tone: z.string().optional(),
  scenario: z.string().optional()
});

const openai =
  typeof process.env.OPENAI_API_KEY === "string" && process.env.OPENAI_API_KEY.length > 0
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

const fallbackSummary = (body: z.infer<typeof requestSchema>) => {
  const lastUserMessage = [...body.messages].reverse().find((message) => message.role === "user");
  const description =
    lastUserMessage?.content ??
    "The customer shared a request but it was not captured. Follow up to gather the missing context.";

  return [
    "### Draft Reply",
    `Hey there — thanks for reaching out! I just reviewed your message: "${description}".`,
    "It looks like we may need a little more information on your end before we can move forward. Could you share a screenshot or any specific links tied to this request? I want to get this resolved right away for you.",
    "",
    "### Notes for CRM",
    "- Ticket auto-categorised: General Support\n- Awaiting customer follow-up for extra context\n- No SLA impact yet",
    "",
    "### Recommended Next Steps",
    "1. Set a reminder to follow up in 2 business hours.\n2. Escalate to billing triage if the user confirms the issue involves invoices.\n3. Log any attachments inside the 'Customer Files' module."
  ].join("\n");
};

export async function POST(request: Request) {
  try {
    const body = requestSchema.parse(await request.json());

    if (!openai) {
      return NextResponse.json(
        {
          message: fallbackSummary(body),
          warning: "OPENAI_API_KEY not set. Responding with deterministic fallback."
        },
        { status: 200 }
      );
    }

    const systemPrompt = [
      "You are Aurora, an elite B2B SaaS customer support co-pilot.",
      "You produce output in markdown with three sections:",
      "1. Draft Reply — empathetic, concise, immediately usable.",
      "2. Notes for CRM — bullet list of key facts, blockers, commitments.",
      "3. Recommended Next Steps — numbered checklist for the human agent.",
      "Align to enterprise support tone. Obey provided tone + scenario as soft goals. Assume knowledge base information is accurate."
    ].join("\n");

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      max_tokens: 600,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "system",
          content: `Scenario focus: ${body.scenario ?? "General support triage"} | Preferred tone: ${
            body.tone ?? "Balanced"
          }`
        },
        ...body.messages
      ]
    });

    const choice = response.choices[0]?.message?.content ?? fallbackSummary(body);

    return NextResponse.json({ message: choice }, { status: 200 });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Aurora agent failed to respond.",
        message:
          "Draft Reply\nWe're experiencing a brief outage while routing to the AI agent. Please retry, and if the issue persists escalate to the human triage team.\n\nNotes for CRM\n- AI channel returned an error\n- Human agent notified to take over\n\nRecommended Next Steps\n1. Re-run the AI agent in 1 minute\n2. If failure continues, move the ticket to Tier 2\n3. Capture logs in the incident tracker"
      },
      { status: 500 }
    );
  }
}
