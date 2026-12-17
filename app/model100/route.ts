export function GET(request: Request) {
  const query = new URL(request.url).search;
  return new Response(null, {
    status: 308,
    headers: { Location: `/modalh100${query}` },
  });
}
