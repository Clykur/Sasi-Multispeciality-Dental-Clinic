export interface Treatment {
  id: string;
  num: string;
  title: string;
  bookingOption: AppointmentTreatmentOption;
  summary: string;
  problemSolved: string;
  whatItIs: string;
  howItWorks: string;
  details: string;
  points: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ProcedureStep {
  step: string;
  title: string;
  description: string;
  outcome: string;
}

export interface ClinicPhotoSlot {
  id: string;
  title: string;
  src: string;
  alt: string;
  orientation: "landscape" | "portrait";
}

export const CLINIC = {
  name: "Dr. Sasi's Multispeciality Dental Clinic",
  shortName: "Dr. Sasi's Dental",
  tagline: "Your Smile Deserves Expert Care",
  motto: "Dental Care with Heart",
  logo: {
    full: "/images/clinic-logo.png",
    alt: "Dr. Sasi's Multispeciality Dental Clinic logo",
  },
  phoneDisplay: "+91 86881 95495",
  phoneHref: "tel:+918688195495",
  whatsappNumber: "918688195495",
  address: "XH6J+Q98, Anandhapuram, Venkatagiri, Andhra Pradesh 524132",
  city: "Venkatagiri",
  state: "Andhra Pradesh",
  postalCode: "524132",
  instagramHandle: "@dr_sasisdental",
  instagramUrl: "https://www.instagram.com/dr_sasisdental/",
  googlePhotosUrl: "https://share.google/9MG4L6EXst5Le9qFn",
  geo: {
    latitude: 13.9543066,
    longitude: 79.5808877,
  },
  googleMapsUrl: "https://maps.app.goo.gl/iL3vtLoVvW5svT7n6",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=13.9543066,79.5808877&t=&z=17&ie=UTF8&iwloc=&output=embed",
  hours: [
    { days: "Monday to Saturday", time: "[Add clinic morning and evening hours]" },
    { days: "Sunday", time: "[Add Sunday timing or closed]" },
  ],
  doctor: {
    name: "Dr. P.C. Sasidhar",
    qualifications: "BDS, MDS",
    specialization: "Conservative Dentist & Endodontist",
    bio: "Dr. P.C. Sasidhar focuses on conservative dentistry and endodontics. His work centres on diagnosing tooth pain accurately, saving natural teeth through root canal and restorative care, and explaining each option clearly before treatment starts.",
    profilePhotoSrc: "/images/doctor-sasidhar.webp",
    details: [
      { label: "Qualification", value: "BDS, MDS" },
      { label: "Specialisation", value: "Conservative Dentist & Endodontist" },
      { label: "Registration No.", value: "[Add State Dental Council Reg. No.]" },
      { label: "Experience", value: "[Add verified years of practice]" },
    ],
  },
  agency: {
    name: "CLYKUR",
    url: "https://clykur.com/",
  },
} as const;

export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Treatments", href: "#treatments" },
  { label: "Procedures", href: "#procedures" },
  { label: "Doctor", href: "#doctor" },
  { label: "Gallery", href: "#gallery" },
  { label: "FAQs", href: "#faqs" },
  { label: "Contact", href: "#contact" },
] as const;

export const APPOINTMENT_TREATMENT_OPTIONS = [
  "General Dental Check-up",
  "Root Canal Treatment",
  "Teeth Cleaning & Scaling",
  "Cosmetic Dentistry",
  "Teeth Whitening",
  "Dental Implants Consultation",
  "Braces & Orthodontics",
  "Crowns & Bridges",
  "Toothache / Emergency Visit",
] as const;

export type AppointmentTreatmentOption = (typeof APPOINTMENT_TREATMENT_OPTIONS)[number];

export const TREATMENTS: Treatment[] = [
  {
    id: "root-canal",
    num: "01",
    title: "Root Canal Treatment",
    bookingOption: "Root Canal Treatment",
    summary: "Save an infected or painful natural tooth without rushing to extraction.",
    problemSolved: "Severe toothache, deep decay, or infection reaching the nerve inside the tooth.",
    whatItIs: "A tooth-saving endodontic procedure that clears infected pulp tissue from inside the roots.",
    howItWorks: "Under local anaesthesia, the inner canals are gently cleaned, disinfected, sealed, and protected with a crown when needed.",
    details:
      "Infected pulp tissue is gently cleaned, disinfected, and sealed under local anaesthesia so the natural tooth can stay strong and functional.",
    points: ["Performed under local anaesthesia", "Focus on saving the natural tooth", "Crown planning when needed"],
  },
  {
    id: "cosmetic-dentistry",
    num: "02",
    title: "Cosmetic Dentistry",
    bookingOption: "Cosmetic Dentistry",
    summary: "Natural-looking fillings, bonding, and smile corrections.",
    problemSolved: "Chipped edges, small gaps, uneven tooth shapes, or visible worn enamel.",
    whatItIs: "Custom veneers, composite bonding, and shade-matched restorations that blend seamlessly with your smile.",
    howItWorks: "Thin tooth-coloured material is shaped and bonded onto the front surface of the tooth with minimal enamel removal.",
    details:
      "Tooth-coloured composite restorations and aesthetic adjustments matched closely to your existing enamel shade and tooth shape.",
    points: ["Shade-matched composite repairs", "Minimal enamel removal", "Personalised consultation"],
  },
  {
    id: "teeth-whitening",
    num: "03",
    title: "Teeth Whitening",
    bookingOption: "Teeth Whitening",
    summary: "Dentist-supervised brightening for stained or dull teeth.",
    problemSolved: "Yellowing or surface stains caused by tea, coffee, ageing, or everyday foods.",
    whatItIs: "A safe, clinical brightening treatment tailored to your enamel and sensitivity level.",
    howItWorks: "After checking gums and existing fillings, a controlled whitening gel lifts deep stains to reveal a brighter natural shade.",
    details:
      "Safe clinical brightening planned after checking enamel thickness, existing fillings, and sensitivity levels.",
    points: ["Pre-treatment sensitivity check", "Supervised shade improvement", "Simple home aftercare advice"],
  },
  {
    id: "dental-implants",
    num: "04",
    title: "Dental Implants",
    bookingOption: "Dental Implants Consultation",
    summary: "Fixed, sturdy replacements for missing teeth.",
    problemSolved: "Missing teeth that make chewing difficult or leave gaps in your smile.",
    whatItIs: "A biocompatible titanium root replacement topped with a natural-looking ceramic crown.",
    howItWorks: "A precision post anchors in the jawbone like a natural root, followed by an abutment and custom crown once healed.",
    details:
      "Implant consultations and staged restoration planning to bring back comfortable chewing and balanced spacing.",
    points: ["Clear step-by-step plan", "Natural bite alignment", "Long-term maintenance guidance"],
  },
  {
    id: "braces-orthodontics",
    num: "05",
    title: "Braces & Orthodontics",
    bookingOption: "Braces & Orthodontics",
    summary: "Alignment care for crowding, gaps, and bite concerns.",
    problemSolved: "Crooked teeth, crowding, spacing, or an uneven bite that affects cleaning and confidence.",
    whatItIs: "Structured orthodontic care using brackets, archwires, or clear aligners to guide teeth into alignment.",
    howItWorks: "Gentle, steady pressure applied through scheduled adjustments gradually shifts teeth into healthier positions.",
    details:
      "Structured orthodontic evaluations for teenagers and adults, with regular check-ins and post-treatment retention care.",
    points: ["Spacing and bite assessment", "Scheduled progress visits", "Retainer guidance after removal"],
  },
  {
    id: "teeth-cleaning",
    num: "06",
    title: "Teeth Cleaning & Scaling",
    bookingOption: "Teeth Cleaning & Scaling",
    summary: "Routine plaque and tartar removal for healthier gums.",
    problemSolved: "Hardened tartar build-up, bleeding gums, and bad breath that brushing alone cannot clear.",
    whatItIs: "Professional ultrasonic scaling and polishing for teeth and along the gumline.",
    howItWorks: "Deposits are gently lifted off the enamel surface, then teeth are smoothed and polished to slow future build-up.",
    details:
      "Professional scaling and polishing helps prevent bleeding gums, bad breath, and early decay around hard-to-brush areas.",
    points: ["Gentle tartar removal", "Gum health check", "Everyday brushing tips"],
  },
  {
    id: "crowns-bridges",
    num: "07",
    title: "Crowns & Bridges",
    bookingOption: "Crowns & Bridges",
    summary: "Protective caps and fixed bridges built for daily chewing.",
    problemSolved: "Cracked, worn, or weakened teeth—especially after a root canal or large filling.",
    whatItIs: "A custom-fitted protective ceramic cap (or fixed bridge) designed to match your natural tooth shape and shade.",
    howItWorks: "The tooth is gently shaped and measured so a strong custom crown can seat securely over it and restore full strength.",
    details:
      "Custom crowns protect weakened or root-canal-treated teeth, while bridges fill small gaps cleanly and comfortably.",
    points: ["Balanced bite fit", "Natural shade matching", "Clear material comparison"],
  },
  {
    id: "general-checkup",
    num: "08",
    title: "Family Check-ups & Fillings",
    bookingOption: "General Dental Check-up",
    summary: "Straightforward routine care for children, adults, and seniors.",
    problemSolved: "Early cavities, mild sensitivity, and hidden issues caught before they turn into pain.",
    whatItIs: "A complete oral exam paired with tooth-coloured fillings when small areas of decay are found.",
    howItWorks: "Dr. Sasidhar inspects your teeth, gums, and bite; any small cavity is gently cleaned and sealed with natural-looking composite.",
    details:
      "Early detection exams, cavity fillings, and practical dental advice so small issues stay small.",
    points: ["Early cavity screening", "Plain-language explanations", "Routine recall planning"],
  },
];

export const CLINIC_PHOTOS: ClinicPhotoSlot[] = [
  {
    id: "reception",
    title: "Reception & Waiting Area",
    src: "/images/clinic-reception.webp",
    alt: "Reception desk, seating area, and glass-partitioned treatment rooms at Dr. Sasi's Multispeciality Dental Clinic",
    orientation: "landscape",
  },
  {
    id: "operatory",
    title: "Dental Treatment Room",
    src: "/images/clinic-operatory.webp",
    alt: "Modern dental chair, overhead lamp, and clean treatment bay inside Dr. Sasi's Multispeciality Dental Clinic",
    orientation: "landscape",
  },
  {
    id: "exterior-day",
    title: "Clinic Building & Signage",
    src: "/images/clinic-exterior-day.webp",
    alt: "Daytime exterior of Dr. Sasi's Multispeciality Dental Clinic showing main signboard in Venkatagiri",
    orientation: "portrait",
  },
  {
    id: "exterior-evening",
    title: "Evening Exterior View",
    src: "/images/clinic-exterior-evening.webp",
    alt: "Lit evening view of Dr. Sasi's Multispeciality Dental Clinic building in Venkatagiri",
    orientation: "portrait",
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "How do I book an appointment?",
    answer:
      "Use the form below to send your name, phone number, treatment, and preferred date directly to our WhatsApp, or call +91 86881 95495.",
  },
  {
    question: "What does a Conservative Dentist & Endodontist treat?",
    answer:
      "Conservative dentistry and endodontics focus on repairing decay, cracks, and deep tooth infections (including root canal therapy) so you can keep your natural teeth wherever possible.",
  },
  {
    question: "Does a root canal hurt?",
    answer:
      "The area is numbed with local anaesthesia before treatment begins, so the procedure is kept as comfortable as possible. Most patients come in with tooth pain and feel relief once the infection is cleared.",
  },
  {
    question: "How often should I get my teeth cleaned?",
    answer:
      "A check-up and cleaning every 6 months works well for most people. Dr. Sasidhar may suggest a different gap depending on your gums and build-up.",
  },
  {
    question: "Where is the clinic in Venkatagiri?",
    answer:
      "XH6J+Q98, Anandhapuram, Venkatagiri, Andhra Pradesh 524132. You can open directions directly from the Google Map in the Contact section.",
  },
  {
    question: "What should I bring to my first visit?",
    answer:
      "Bring any recent dental X-rays, prescriptions, or a note of medicines you take regularly. That helps speed up your examination and keeps treatment safe.",
  },
];

export const CLINIC_PROCEDURES: ProcedureStep[] = [
  {
    step: "01",
    title: "Appointment & Welcome",
    description:
      "Call, message on WhatsApp, or walk in to register. Our desk confirms your slot and notes any pain, swelling, or regular medicines.",
    outcome: "Smooth check-in without confusion",
  },
  {
    step: "02",
    title: "Oral Examination",
    description:
      "Dr. P.C. Sasidhar inspects your teeth, gums, and bite carefully to find the actual cause of discomfort rather than rushing into treatment.",
    outcome: "Clear look at your oral health",
  },
  {
    step: "03",
    title: "Diagnosis & Treatment Plan",
    description:
      "X-rays or scans are reviewed when needed. You get a plain-language explanation of available options, expected visits, and next steps.",
    outcome: "You decide before work begins",
  },
  {
    step: "04",
    title: "Sterilised Preparation",
    description:
      "Clean, prepared instruments and a calm chair setup help every patient settle in. Local anaesthesia is used whenever required for comfort.",
    outcome: "Hygienic and comfortable start",
  },
  {
    step: "05",
    title: "Focused Clinical Care",
    description:
      "Treatment is completed carefully step by step, whether it is a routine cleaning, filling, root canal, extraction, or restoration.",
    outcome: "Built around saving natural teeth",
  },
  {
    step: "06",
    title: "Aftercare & Follow-up",
    description:
      "Before you leave, we walk through simple home care, brushing advice, prescribed medicines if any, and when to return for a review.",
    outcome: "Steady healing and lasting results",
  },
];


