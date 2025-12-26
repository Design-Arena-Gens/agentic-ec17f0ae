/* eslint-disable react/no-unescaped-entities */
"use client";

import { useRef, useState } from "react";
import { Loader2, Send, Sparkles, Zap, Shield, Brain, Compass, PlusCircle } from "lucide-react";

type Role = "user" | "assistant" | "system";

type Message = {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
};

const cannedPrompts = [
  "A customer is confused about their invoice amount and needs a breakdown.",
  "Someone wants to upgrade from Starter to Growth tier mid-cycle.",
  "An upset user is reporting repeated login failures from the EU region.",
  "Draft a proactive outreach message about an upcoming maintenance window."
];

const knowledgeBase = [
  {
    title: "Subscription Plans",
    bullets: [
      "Starter ($29/mo) — includes 3 team seats, 1k automation runs",
      "Growth ($79/mo) — includes 15 seats, 10k runs, advanced analytics",
      "Scale ($199/mo) — unlimited seats, 100k runs, white-glove onboarding",
      "Annual billing applies a 15% discount across every tier"
    ]
  },
  {
    title: "Service Level Agreements",
    bullets: [
      "Standard SLA — 99.5% uptime, 12h response window",
      "Premium SLA — 99.9% uptime, 2h response window, phone escalation",
      "Incident status is published in real-time at status.aurora.ai"
    ]
  },
  {
    title: "Refund & Credits Policy",
    bullets: [
      "Invoice disputes must be filed within 30 days of billing",
      "Pro-rated credits are issued automatically for downtime beyond SLA",
      "Downtime credits apply to the following billing cycle"
    ]
  }
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: crypto.randomUUID(),
      role: "assistant",
      content:
        "Hi! I'm Aurora, your autonomous support partner. Summarize the customer's request and I’ll craft a ready-to-send response, suggest follow-up steps, and log the conversation notes for you.",
      createdAt: Date.now()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [scenario, setScenario] = useState("Billing clarification");
  const [tone, setTone] = useState("Empathetic");
  const endRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (prompt?: string) => {
    const content = prompt ?? input.trim();
    if (!content || loading) return;

    const newMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: content,
      createdAt: Date.now()
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...messages, newMessage].map(({ role, content }) => ({ role, content })),
          tone,
          scenario
        })
      });

      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const payload = await res.json();
      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: payload.message ?? "I wasn't able to craft a response just yet. Please retry in a few seconds.",
        createdAt: Date.now()
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const fallback: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "I ran into an issue reaching the reasoning engine. Double-check your API credentials and retry. You can also mock a reply by toggling `OPENAI_API_KEY` in your environment.",
        createdAt: Date.now()
      };
      setMessages((prev) => [...prev, fallback]);
      console.error(error);
    } finally {
      setLoading(false);
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <main className="min-h-screen p-6 md:p-10 lg:p-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row">
        <section className="glass flex-1 rounded-3xl p-6 md:p-8 lg:p-10">
          <header className="flex flex-col gap-3 border-b border-slate-700/40 pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm uppercase tracking-wide text-primary-200">
                <Sparkles size={16} />
                <span>Realtime Triage</span>
              </div>
              <h1 className="mt-2 text-3xl font-semibold text-white md:text-4xl">
                Aurora Support Command Console
              </h1>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-primary-500/40 bg-primary-500/10 px-4 py-2 text-sm font-medium text-primary-100">
              <Shield size={16} />
              SOC2 & GDPR Aligned
            </div>
          </header>

          <div className="mt-6 flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-700/40 bg-slate-900/40 p-4">
            <div className="flex items-center gap-3 rounded-xl border border-slate-700/40 bg-slate-900/60 p-3">
              <Compass className="text-primary-300" size={20} />
              <div className="flex w-full flex-wrap gap-3 md:flex-nowrap">
                <label className="flex flex-1 flex-col text-sm text-slate-300">
                  Scenario
                  <select
                    value={scenario}
                    onChange={(event) => setScenario(event.target.value)}
                    className="mt-1 rounded-lg border border-slate-700/60 bg-slate-900/80 px-3 py-2 text-slate-100 shadow-inner shadow-black/30 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-300/30"
                  >
                    <option>Billing clarification</option>
                    <option>Account access</option>
                    <option>Incident response</option>
                    <option>Upsell opportunity</option>
                    <option>Churn recovery</option>
                  </select>
                </label>

                <label className="flex flex-1 flex-col text-sm text-slate-300">
                  Tone
                  <select
                    value={tone}
                    onChange={(event) => setTone(event.target.value)}
                    className="mt-1 rounded-lg border border-slate-700/60 bg-slate-900/80 px-3 py-2 text-slate-100 shadow-inner shadow-black/30 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-300/30"
                  >
                    <option>Empathetic</option>
                    <option>Concise</option>
                    <option>Confident</option>
                    <option>Playful</option>
                    <option>Formal</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-xl bg-slate-900/60 p-4">
              {messages.map((message) => (
                <article
                  key={message.id}
                  className={`w-full max-w-full rounded-2xl border border-slate-700/40 p-4 text-sm leading-relaxed shadow-lg ${
                    message.role === "assistant"
                      ? "bg-slate-900/70 text-slate-100"
                      : "bg-primary-500/10 text-primary-100"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <time className="mt-2 block text-xs uppercase tracking-wide text-slate-500">
                    {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </time>
                </article>
              ))}
              {loading && (
                <div className="flex items-center gap-2 self-start rounded-full border border-slate-700/70 bg-slate-900/60 px-3 py-2 text-xs uppercase tracking-wide text-slate-400">
                  <Loader2 size={14} className="animate-spin text-primary-200" />
                  Drafting escalation notes…
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-slate-700/40 bg-slate-900/70 p-3">
              <label className="text-xs uppercase tracking-wide text-slate-400">
                Customer request
              </label>
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Paste the transcript, summary, or raw request. The agent will craft a response, rundown, and CRM notes for you."
                rows={4}
                className="w-full resize-none rounded-xl border border-slate-700/60 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-300/30"
              />
              <div className="flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap gap-2">
                  {cannedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-700/60 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-300 transition hover:border-primary-300 hover:text-primary-100"
                    >
                      <PlusCircle size={14} />
                      {prompt.slice(0, 48)}…
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => sendMessage()}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-900/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-slate-700"
                >
                  {loading ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                  {loading ? "Drafting" : "Generate Reply"}
                </button>
              </div>
            </div>
          </div>
        </section>

        <aside className="glass w-full max-w-xl rounded-3xl p-6 md:p-8 lg:max-w-sm">
          <div className="flex items-center gap-3 text-sm uppercase tracking-wide text-primary-200">
            <Zap size={18} />
            Autonomous Playbooks
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-white">Lift retention with every touchpoint</h2>
          <p className="mt-2 text-sm text-slate-300">
            Aurora auto-summarises each ticket, drafts empathetic responses, and captures CRM-ready notes. Extend
            knowledge with your docs, changelog, or product telemetry using the ingestion SDK.
          </p>

          <ul className="mt-6 space-y-4 text-sm text-slate-200">
            <li className="rounded-2xl border border-slate-700/40 bg-slate-900/60 p-4">
              <div className="flex items-center gap-2 text-primary-200">
                <Brain size={16} />
                Autonomous Coaching
              </div>
              <p className="mt-2 text-slate-300">
                Inline coaching nudges keep brand voice consistent while escalating complex cases to the right channel.
              </p>
            </li>
            <li className="rounded-2xl border border-slate-700/40 bg-slate-900/60 p-4">
              <div className="flex items-center gap-2 text-primary-200">
                <Shield size={16} />
                Safety Guardrails
              </div>
              <p className="mt-2 text-slate-300">
                Policy-aware reasoning redacts sensitive data and double checks refunds against your finance rules.
              </p>
            </li>
            <li className="rounded-2xl border border-slate-700/40 bg-slate-900/60 p-4">
              <div className="flex items-center gap-2 text-primary-200">
                <Sparkles size={16} />
                Workflow Automations
              </div>
              <p className="mt-2 text-slate-300">
                Automatically generate HubSpot notes, create Jira follow-ups, and document root causes in Confluence.
              </p>
            </li>
          </ul>

          <div className="mt-8 rounded-2xl border border-slate-700/40 bg-slate-900/60 p-4">
            <div className="text-xs uppercase tracking-wide text-primary-200">Knowledge Snapshot</div>
            <div className="mt-3 space-y-3 text-sm text-slate-200">
              {knowledgeBase.map((entry) => (
                <div key={entry.title} className="rounded-xl border border-slate-700/40 bg-slate-950/40 p-3">
                  <h3 className="text-sm font-semibold text-primary-200">{entry.title}</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-400">
                    {entry.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
