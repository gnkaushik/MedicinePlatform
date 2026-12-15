import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/lab-tests/"],
      disallow: ["/app/", "/sign-in/", "/lab-tests/booking/"]
    },
    sitemap: new URL("/sitemap.xml", process.env.URL ?? "http://localhost:3000").toString()
  };
}
