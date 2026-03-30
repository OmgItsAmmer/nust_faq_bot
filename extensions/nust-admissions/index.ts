// Resolve from this package's node_modules so the gateway does not pick an older
// global `openclaw` install that lacks `plugin-sdk/plugin-entry` (see package exports).
import { definePluginEntry } from "./node_modules/openclaw/dist/plugin-sdk/plugin-entry.js";
import { Type } from "@sinclair/typebox";

const RAG_SERVICE_URL = "http://127.0.0.1:8765";

interface RagResponse {
  answer: string;
  sources: string[];
  confidence: number;
  low_confidence: boolean;
  interpreted_as: string;
}

export default definePluginEntry({
  id: "nust-admissions",
  name: "NUST Admissions Assistant",
  description: "Offline RAG tool for NUST admissions questions",

  register(api) {
    api.registerTool({
      name: "nust_admissions_lookup",
      label: "NUST admissions lookup",
      description: `Answer questions about NUST university admissions.
Use this for: NET test, fees, hostel, scholarships, departments, merit cutoffs,
application process, documents required, contacts. Handles English, Urdu, and mixed queries.`,

      parameters: Type.Object({
        question: Type.String({
          description: "The student's question about NUST admissions, in any language",
        }),
      }),

      async execute(_id, params) {
        let data: RagResponse;

        try {
          const res = await fetch(`${RAG_SERVICE_URL}/ask`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: params.question }),
          });

          if (!res.ok) {
            throw new Error(`RAG service returned ${res.status}`);
          }

          data = await res.json() as RagResponse;
        } catch (err) {
          return {
            content: [{
              type: "text",
              text: "RAG service is not reachable. Make sure `python server.py` is running in rag_service/.",
            }],
            details: undefined,
          };
        }

        // Format the response so the agent has full context
        const confidenceNote = data.low_confidence
          ? "\n\n⚠️ Low confidence — this answer may be incomplete. Advise the student to verify with NUST directly."
          : "";

        const sourcesNote = data.sources.length > 0
          ? `\n\nSources used:\n${data.sources.map(s => `- ${s}`).join("\n")}`
          : "";

        const interpretedNote = data.interpreted_as !== params.question
          ? `\n\n(Query interpreted as: "${data.interpreted_as}")`
          : "";

        const fullText = `${data.answer}${confidenceNote}${sourcesNote}${interpretedNote}`;

        return {
          content: [{ type: "text", text: fullText }],
          details: undefined,
        };
      },
    });
  },
});