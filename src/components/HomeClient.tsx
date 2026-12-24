"use client";

import { useState } from "react";
import { APPOINTMENT_TREATMENT_OPTIONS, type AppointmentTreatmentOption } from "@/config/clinic";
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
  const [selectedTreatment, setSelectedTreatment] = useState<string>(APPOINTMENT_TREATMENT_OPTIONS[0]);

  const handleSelectTreatment = (bookingOption: AppointmentTreatmentOption) => {
    setSelectedTreatment(bookingOption);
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
        <Contact
          selectedTreatment={selectedTreatment}
          onTreatmentChange={setSelectedTreatment}
        />
      </main>
      <Footer />
    </>
  );
}
