export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ ok: true, service: "bolnote-demo", llmConfigured: Boolean(process.env.GEMINI_API_KEY) });
}
