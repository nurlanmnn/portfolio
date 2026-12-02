import type { MetadataRoute } from "next"
import { projects } from "@/lib/data"
import { siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    ...projects.map((p) => ({ url: `${siteUrl}/projects/${p.slug}` })),
  ]
}
