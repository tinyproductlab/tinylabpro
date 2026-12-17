import document from "./document.json";
export function GET() { return new Response(document, { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
