import type { Metadata, Viewport } from "next";
import { CLINIC } from "@/config/clinic";
import "./globals.css";

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600;700&display=swap";

export const viewport: Viewport = {
  themeColor: "#0A3F3F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://drsasidental.example"),
  title: `${CLINIC.name}, Venkatagiri`,
  description:
    "Conservative dentistry, root canal treatment, implants, braces, teeth whitening, and family dental care by Dr. P.C. Sasidhar, BDS, MDS in Venkatagiri, Andhra Pradesh.",
  keywords: [
    "Dr. Sasi's Multispeciality Dental Clinic",
    "Dentist in Venkatagiri",
    "Dr. P.C. Sasidhar",
    "Root Canal Treatment Venkatagiri",
    "Endodontist Venkatagiri",
    "Dental Implants Venkatagiri",
    "Teeth Whitening Venkatagiri",
    "Braces Venkatagiri",
  ],
  openGraph: {
    title: `${CLINIC.name}, Venkatagiri`,
    description:
      "Dr. P.C. Sasidhar, BDS, MDS. Conservative Dentist and Endodontist in Anandhapuram, Venkatagiri, Andhra Pradesh.",
    type: "website",
    locale: "en_IN",
    siteName: CLINIC.name,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: CLINIC.name,
  telephone: CLINIC.phoneDisplay,
  address: {
    "@type": "PostalAddress",
    streetAddress: "XH6J+Q98, Anandhapuram",
    addressLocality: CLINIC.city,
    addressRegion: CLINIC.state,
    postalCode: CLINIC.postalCode,
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: CLINIC.geo.latitude,
    longitude: CLINIC.geo.longitude,
  },
  hasMap: CLINIC.googleMapsUrl,
  medicalSpecialty: ["Dentistry", "Endodontics", "Conservative Dentistry"],
  sameAs: [CLINIC.instagramUrl],
  founder: {
    "@type": "Person",
    name: CLINIC.doctor.name,
    jobTitle: CLINIC.doctor.specialization,
    hasCredential: CLINIC.doctor.qualifications,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div
          aria-hidden="true"
          className="scroll-progress-bar fixed top-0 right-0 left-0 z-50 h-[2px] bg-teal"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
