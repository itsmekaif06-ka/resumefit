import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://resumefit-psi.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/login", "/signup", "/analyze", "/history"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
