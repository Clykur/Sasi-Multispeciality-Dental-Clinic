"use client";

import { useState } from "react";
import { APPOINTMENT_TREATMENT_OPTIONS } from "@/config/clinic";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Treatments } from "@/components/sections/Treatments";
import { Procedures } from "@/components/sections/Procedures";
import { Doctor } from "@/components/sections/Doctor";
import { ClinicGallery } from "@/components/sections/ClinicGallery";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";

export function HomeClient() {
  const [selectedTreatment, setSelectedTreatment] = useState<string | undefined>(undefined);

  const handleSelectTreatment = (treatmentTitle: string) => {
    const match = APPOINTMENT_TREATMENT_OPTIONS.find((opt) =>
      opt.toLowerCase().includes(treatmentTitle.split(" ")[0].toLowerCase())
    );
    setSelectedTreatment(match ?? APPOINTMENT_TREATMENT_OPTIONS[0]);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <About />
        <Treatments onSelectTreatment={handleSelectTreatment} />
        <Procedures />
        <Doctor />
        <ClinicGallery />
        <Faq />
        <Contact preselectedTreatment={selectedTreatment} />
      </main>
      <Footer />
    </>
  );
}
