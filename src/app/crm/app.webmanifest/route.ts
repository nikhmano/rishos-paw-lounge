/** Makes the back office installable ("Add to Home Screen"). iPhones only allow notifications for installed apps. */
export function GET() {
  return Response.json(
    {
      name: "Risho's Paw Lounge",
      short_name: "Paw Lounge",
      id: "/crm",
      start_url: "/crm",
      scope: "/crm",
      display: "standalone",
      background_color: "#000000",
      theme_color: "#000000",
      icons: [
        { src: "/lounge-app/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/lounge-app/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/lounge-app/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    { headers: { "content-type": "application/manifest+json" } },
  );
}
