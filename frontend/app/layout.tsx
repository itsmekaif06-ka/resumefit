import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import Navbar from "@/components/Navbar";
import FitBotIntro from "@/components/FitBotIntro";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://resumefit-psi.vercel.app"),
  title: {
    default: "ResumeFit — All-Field Resume Analyzer & Role Recommender",
    template: "%s | ResumeFit",
  },
  description:
    "Upload a PDF or DOCX resume to get 65+ role-fit scores across Software, Mechanical, ECE, EEE, Civil, Finance, HR and more, with explainable ratings and resume quality feedback.",
  keywords: [
    "ResumeFit",
    "resume analyzer",
    "resume checker",
    "ATS score",
    "role fit",
    "career recommender",
  ],
  robots: { index: true, follow: true },
  verification: {
    google: "O3QCQL-WF3_vyWbG0SR37lkOvi4att9A0NA32TKe4YM",
  },
  openGraph: {
    title: "ResumeFit — All-Field Resume Analyzer & Role Recommender",
    description:
      "Get 65+ role-fit scores and resume quality feedback from your PDF or DOCX resume.",
    url: "https://resumefit-psi.vercel.app",
    siteName: "ResumeFit",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AuthProvider>
          <FitBotIntro />
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
