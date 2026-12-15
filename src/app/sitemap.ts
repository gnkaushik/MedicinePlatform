import type { MetadataRoute } from "next";
import { mockLabTests } from "@/data/healthcare-services";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.URL ?? "http://localhost:3000";
  const publicRoutes = ["", "/lab-tests"];
  return [
    ...publicRoutes.map((route) => ({ url: new URL(route, base).toString(), changeFrequency: "weekly" as const, priority: route === "" ? 1 : 0.8 })),
    ...mockLabTests.map(({ id }) => ({ url: new URL(`/lab-tests/${id}`, base).toString(), changeFrequency: "monthly" as const, priority: 0.5 }))
  ];
}
