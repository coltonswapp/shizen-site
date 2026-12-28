export function GET() {
  return Response.json({
    applinks: {
      details: [{
        appIDs: ["X89M6X46Y8.com.swappfunc.shizen"],
        components: [{ "/": "/beta/*" }],
      }],
    },
  });
}
