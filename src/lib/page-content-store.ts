import { getDb } from "./mongodb";
import { HOME_ABOUT_BODY, HOME_ABOUT_HEADING } from "@/lib/home-about-content";

async function col() {
  const db = await getDb();
  return db.collection("page_content");
}

// ── Default content for every page ─────────────────────────────────────────

export const PAGE_DEFAULTS: Record<string, unknown> = {

  home: {
    hero: {
      title: "Welcome to\nZF Canada",
      subtitle: "Immigration Consultants Canada",
      description: "Book a consultation with trusted immigration consultants in Canada to explore your visa, PR, and permit options.",
      ctaText: "Explore More",
      ctaHref: "/about",
      videoUrl: "/assets/home-hero-banner-video.webm",
    },
    about: {
      heading: HOME_ABOUT_HEADING,
      body: HOME_ABOUT_BODY,
      highlight: "Trusted immigration support for visa and PR services.",
    },
    stats: [
      { label: "Years of Experience", value: "25+" },
      { label: "Successful Cases",    value: "18K+" },
      { label: "Countries Served",    value: "50+" },
      { label: "Success Rate",        value: "97%" },
    ],
    whyWeAre: {
      heading: "Leading Immigration\nConsulting Firm Canada",
      introParagraphs: [
        "ZF Canada is a leading immigration consultancy firm in Canada, dedicated to providing professional and reliable pathways to Canada. Established in 1992, we bring over 25 years of experience as a Licensed Immigration Consultant Canada, helping clients achieve their immigration goals successfully.",
        "Under the leadership of Sufian Ahmed (RCIC-IRB) - a trusted Immigration Consultant in Canada in good standing with the College of Immigration and Citizenship Consultants (CICC) - our team has grown into one of the Best Immigration Agency Canada.",
        "We are widely recognized as a reliable Canada Visa Consultant Canada, offering expert advice, personalized representation, and a high success rate. Our clients trust us for honest and ethical services across multiple immigration pathways, including:",
      ],
      services: [
        "Express Entry Consultant Canada services",
        "Family Sponsorship (including Spousal Sponsorship in Canada)",
        "Study Permit Consultant Canada guidance",
        "Super Visa & Temporary Visa",
        "Work Permit Consultant Canada solutions",
        "LMIA & PNP Applications",
        "Canadian Citizenship",
      ],
      closingParagraph: "At ZF Canada, we strictly follow professional codes of conduct. Every step of the way, we remain honest, pragmatic, efficient, consistent, unbiased, and genuine. This commitment sets us apart as a Licensed Immigration Consultant Canada.",
      ctaText: "SPEAK WITH OUR EXPERTS",
      ctaHref: "/free-assessment",
      image: "/assets/home-who-zfc-skyline-flag.webp",
    },
    countries: {
      heading: "Licensed Canada Immigration Consultant Serving Applicants From All Over the World",
      body: "We help you migrate smoothly with expert guidance and tailored solutions for your needs.",
      otherCount: "50+",
    },
    servicesSection: {
      heading: "ZF Canada Immigration Consultants Offer Services Tailored to Your Needs",
      intro: "",
      cards: [
        { title: "Refused Applications",         description: "We assist in reapplying and appealing refused immigration applications.", href: "/services/refused-applications",        image: "/assets/svc-refused-applications-home.webp" },
        { title: "Humanitarian & Compassionate",  description: "Helping individuals gain PR based on exceptional circumstances.", href: "/services/humanitarian-compassionate", image: "/assets/svc-humanitarian-compassionate.webp" },
        { title: "Inadmissibility",               description: "Overcoming criminal, medical, or misrepresentation inadmissibility issues.", href: "/services/inadmissibility",             image: "/assets/svc-inadmissibility-home.webp" },
        { title: "Misrepresentation",             description: "Providing false or misleading information can lead to refusals or a five-year ban.", href: "/services/misrepresentation",           image: "/assets/svc-misrepresentation-home.webp" },
        { title: "Sponsorship",                   description: "Assisting in family reunification through sponsorship programs", href: "/services/sponsorship",                 image: "/assets/svc-sponsorship-documents-home.webp" },
        { title: "Refugee Claim Application",     description: "Helping asylum seekers file refugee claims in Canada.", href: "/services/refugee-claim",               image: "/assets/svc-refugee-claim-home.webp" },
        { title: "IRB – Hearing & Appeals",       description: "Legal representation for immigration and refugee appeals.", href: "/services/irb-hearings",               image: "/assets/svc-irb-hearings.svg" },
        { title: "Temporary Residence",           description: "Assistance with visas, work permits, and temporary stays.", href: "/services/temporary-residence",         image: "/assets/svc-temporary-residence-home.webp" },
        { title: "PR Card / Citizenship",         description: "Helping with PR card renewals and citizenship applications.", href: "/services/pr-card-citizenship",         image: "/assets/svc-pr-card-citizenship.svg" },
        { title: "Permanent Residency",           description: "Guiding applicants through Express Entry and PNP programs.", href: "/services/permanent-residency",         image: "/assets/svc-permanent-residency-home.webp" },
      ],
    },
    testimonialsSection: {
      heading: "WHAT OUR CLIENTS SAY",
      subheading: "Community development is often linked with community work or community planning, and may involve stakeholders, foundations,",
    },
    testimonials: [
      { photo: "", text: "I would like to thank ZF Canada for their help and support in finding possible ways for our process. They are providing excellent services and their professional gesture is commendable. I am also grateful for the extraordinary support throughout the entire process.", name: "Anila Rafiq", role: "Google Review", rating: 5 },
      { photo: "", text: "I would like to thank ZF Canada to workout the very difficult & complex case to a happy ending. Highly qualified & professional attorney with a great experience in immigration process. I appreciate your support & generosity for this difficult case.", name: "DR AJ", role: "Google Review · Local Guide", rating: 5 },
      { photo: "", text: "I am impressed with the services provided. They informed me about various possible options and the requirements. Also guided us at every stage of the process. I found them professional in their responses and always replied to queries/questions in a timely manner.", name: "Mehdi Kazani", role: "Google Review", rating: 5 },
      { photo: "", text: "", name: "Sohel Ghori", role: "Google Review · Local Guide", rating: 5 },
    ],
    whyChooseSection: {
      heading: "Why Choose ZF Canada for All Immigration Services?",
      cards: [
        { title: "CICC Licensed", body: "We are a Licensed Immigration Consultant Canada, authorized by the College of Immigration and Citizenship Consultants (CICC - formerly ICCRC), allowing us to represent clients before Immigration, Refugees and Citizenship Canada (IRCC)." },
        { title: "Advice You Can Trust", body: "Experienced and knowledgeable Immigration Consultant in Canada with more than a decade of professional expertise." },
        { title: "Proven Success", body: "We’ve helped 18k+ clients from 50+ countries with our trusted Canada Visa Consultant services." },
        { title: "No Hassle Service", body: "We leverage technology for a simple and hassle-free experience for our clients.\nWe Speak for You.\nWe Make the Law Work for You" },
        { title: "Speak Different Languages", body: "We speak different languages like English, Urdu, Hindi, Punjabi, BENGALI." },
      ],
    },
    visaStepsSection: {
      heading: "Steps to Apply for Your Visa With ZF Canada",
      ctaText: "A REGULATED CANADIAN IMMIGRATION CONSULTANT (RCIC)",
      steps: [
        { title: "Choose Your Immigration Program", body: "Select the right visa, PR, study permit, work permit, or immigration pathway based on your goals and eligibility." },
        { title: "Contact Our Immigration Team", body: "Get in touch with ZF Canada to discuss your immigration options and receive professional guidance from our experienced team." },
        { title: "Submit Required Documents", body: "Provide all necessary documents and information so we can prepare and process your application accurately." },
        { title: "Application Processing & Updates", body: "Our team will manage your application process and keep you informed with regular updates at every stage." },
        { title: "Receive Your Visa Decision", body: "Once your application is approved, we will guide you through the next steps for your move to Canada." },
      ],
    },
    videoTestimonialsSection: {
      reviews: [
        { text: "The team at ZF Canada helped us navigate a very complex immigration case. Their professionalism and dedication made all the difference for our family.", name: "Waliya", role: "Client", rating: 5 },
        { text: "Exceptional service from start to finish. They guided us through every step of the process with patience and expertise.", name: "Ahmed", role: "Client", rating: 5 },
      ],
    },
    faqSection: {
      heading: "Frequently Ask Questions",
      questions: [
        "What immigration services does ZF Canada offer?",
        "Can ZF Canada help with visa refusals?",
        "Do I need a job offer for immigration?",
        "How do I know if I qualify for the Start-Up Visa?",
        "What is LMIA and why do I need it?",
      ],
      // Parallel to `questions` by index. Any entry left blank falls back to
      // a generic line in FAQSection — filling these in is optional.
      answers: ["", "", "", "", ""],
    },
    mapSection: {
      embedUrl: "https://www.google.com/maps?q=214-808+Britannia+Rd+W,+Mississauga,+Ontario+L5V+0A7,+Canada&output=embed",
    },
  },

  about: {
    hero: {
      title: "About Us",
      breadcrumb: "About",
    },
    intro: {
      heading: "ZF Canada - Trusted Canada Visa Consultants Since 1992",
      body: [
        "ZF Canada is a trusted Canada Visa Consultant guiding individuals, families, and businesses through the Canadian immigration process. Since 1992, we have provided expert advice and personal assistance to clients around the world.",
        "The company is led by Sufian Ahmed (RCIC-IRB) alongside a team of professionals who provide reliable advice and tailored immigration strategies. Sufian is an active member of the College of Immigration and Citizenship Consultants (CICC), the main regulator for immigration consultants in Canada.",
        "With decades of experience, the ZF Canada team is known for honest guidance, careful preparation, and responsive service. We stay up to date on Canadian immigration laws to help clients move forward accurately and efficiently.",
        "Integrity, transparency, and client-first service are central to our work. For refused or complicated applications, our team can evaluate your situation, explain your options, and guide you toward the best path for reaching your immigration goals in Canada.",
      ].join("\n\n"),
      image: "/assets/about-company-consultation.webp",
    },
    commitment: {
      commitmentHeading: "Our Commitment",
      commitmentParagraphs: [
        "ZF Canada combines careful case preparation with practical immigration guidance. We review each application against current visa office expectations, client circumstances, and the latest Canadian immigration requirements.",
        "Our team monitors policy updates, process changes, and visa office trends so clients receive accurate, timely, and personalized advice. The goal is to prepare every file with clarity, consistency, and the strongest possible strategy.",
      ],
      commitmentImage: "/assets/about-commitment-canada-crowd.webp",
      careHeading: "We Care",
      careParagraphs: [
        "Choosing the right immigration representative is an important step in your Canada journey. At ZF Canada, every client receives personal attention, honest advice, and confidential support throughout the process.",
        "We take time to understand your goals, background, and challenges before recommending a path forward. Whether the application is straightforward or complex, our team stays focused on clear communication and dependable service from start to finish.",
      ],
      careImage: "/assets/about-care-team.webp",
    },
  },

  contact: {
    hero: {
      title: "Contact Us",
      breadcrumb: "Contact us",
    },
    office: {
      heading: "FIND OUR OFFICE",
      sub: "Explore Our Office Worldwide",
      phone: "+1 (905) 858-5589",
      email: "info@zfcanada.com",
      address: "214-808 Britannia Rd W,\nMississauga, Ontario L5V 0A7,\nCanada",
      mapEmbedUrl: "https://www.google.com/maps?q=214-808+Britannia+Rd+W,+Mississauga,+Ontario+L5V+0A7,+Canada&output=embed",
    },
    formSection: {
      heading: "LET'S CONNECT",
      sub: "Don't Hesitate to Contact Us",
    },
    cta: {
      heading: "Choose The Right\nWay to Canada",
      text: "Navigate your immigration journey with clarity, expert guidance, and the right strategy.",
      buttonText: "Service More",
      buttonHref: "/services",
    },
  },

  "our-client": {
    hero: {
      title: "Our Client",
      breadcrumb: "Our Client",
    },
    intro: {
      heading: "Our Client",
      paragraphs: [
        "Our clients include all types of prospective immigrants to Canada. We've served foreign skilled workers, students, refugees, entrepreneurs and most of all – businesses of all sizes (who seek us out for solutions to immigration issues related to human resources).",
        "In today's global market, borders no longer bind enterprises, and to remain competitive they must be able to relocate skilled professionals from abroad, quickly and efficiently. With a thorough knowledge of all government programs currently available to facilitate the entry of foreign workers, we focus on achieving this goal. We advise corporate clients on a broad spectrum of issues; from obtaining temporary employment authorizations for foreign workers and compliance that both protect the employers interests and are sensitive to the particular concerns of recently arrived employees. Our mission is to unite corporate clients with the skilled foreign professionals they require.",
      ],
    },
  },

  "free-assessment": {
    hero: {
      title: "Free Assessment",
      breadcrumb: "Free Assessment",
    },
    intro: {
      heading: "Start Your Free Immigration Assessment",
      body: "Fill out the form below and one of our Regulated Canadian Immigration Consultants will review your information and contact you within 1–2 business days.",
    },
    submitButtonText: "Submit Assessment",
  },

  services: {
    hero: {
      title: "Our Services",
      breadcrumb: "Services",
    },
    intro: {
      heading: "ZF Canada Immigration Consultants Offer Services Tailored to Your Needs",
      body: "",
    },
  },

  "svc-permanent-residency": {
    hero: { title: "Permanent Residency" },
    intro: {
      heading: "Start Your Permanent Residency\nJourney in Canada",
      subheading: "What Is Permanent Residency in Canada?",
      body: "Canada's Permanent Residency (PR) program allows non-Canadians to reside, work, and study throughout Canada permanently without being citizens of Canada. PR entitles the holder to a wide range of privileges enjoyed by Canadian citizens. These include health care coverage, social security benefits, and the right to legal protection accorded to Canadians.\n\nThere are several options available for foreigners wishing to apply for Canadian PR. Among them are the Express Entry system, Provincial Nominee Programs (PNPs), family sponsorship, and other eligible programs. Permanent residents are obligated to comply with some conditions regarding their residency. After complying with all the requisite requirements, permanent residents become eligible for naturalization as Canadian citizens.",
      ctaText: "Check Your PR Eligibility",
      image: "/assets/permanent-residency-intro.webp",
    },
    benefits: {
      heading: "Key Benefits of Permanent\nResidency in Canada",
      intro: "There are many benefits that come with becoming a permanent resident of Canada. Becoming a permanent resident comes with many of the same privileges that citizens of Canada have while retaining your nationality at the same time.",
      image: "/assets/permanent-residency-benefits.webp",
    },
    benefitList: {
      heading: "What Is Permanent Residency in Canada?",
      items: [
        { title: "Live Anywhere in Canada", body: "Choose to live in any province or territory based on your personal, educational, or career goals." },
        { title: "Work for Most Canadian Employers", body: "Access a wide range of employment opportunities across various industries without requiring a separate work permit." },
        { title: "Study in Canada", body: "Enroll in Canadian educational institutions and pursue academic and professional development opportunities." },
        { title: "Access Public Healthcare", body: "Benefit from Canada's publicly funded healthcare system, subject to provincial eligibility requirements." },
        { title: "Enjoy Social Benefits", body: "Eligible permanent residents may access certain social programs and benefits available under Canadian law." },
        { title: "Sponsor Eligible Family Members", body: "Help reunite with loved ones by sponsoring eligible family members for immigration to Canada." },
        { title: "Protection Under Canadian Law", body: "Receive legal rights and protections under the Canadian Charter of Rights and Freedoms and other applicable laws." },
        { title: "Travel In and Out of Canada", body: "Maintain the ability to travel internationally while retaining permanent resident status, provided residency obligations are met." },
        { title: "Pathway to Canadian Citizenship", body: "Permanent residency can be an important step toward becoming a Canadian citizen once eligibility requirements are fulfilled." },
        { title: "Build a Secure Future", body: "Establish long-term roots, career growth, and greater opportunities for yourself and your family in Canada." },
      ],
    },
    eligibility: {
      heading: "Eligibility Requirements for Permanent\nResidency in Canada",
      image: "/assets/permanent-residency-eligibility.webp",
      body: "The eligibility criteria for obtaining permanent residency in Canada varies depending on which immigration program is used. Age, education, work experience, proficiency in the language, and adaptability may be some of the considerations made during the evaluation process. Other special requirements may be made in relation to employment, sponsorship by the applicant's family members, investments in business ventures, or humanitarian grounds.\n\nApplicants should expect to submit documentation of various types, go through medical testing, and get clearance from the police department. Proving funds for settlement and passing the language proficiency test may also be among the requirements. Among the popular immigration programs to become a Canadian citizen are Express Entry, PNPs, Family Sponsorship, and Humanitarian streams.\n\nAs different immigrant programs have distinct eligibility criteria, an expert eligibility assessment is recommended to choose the best pathway.",
      ctaText: "Book a Consultation Today",
    },
    basic: {
      heading: "Basic Eligibility Requirements for\nPermanent Residency",
      image: "/assets/permanent-residency-basic-eligibility.webp",
      intro: "While eligibility criteria may differ from one immigration program to another, most of the immigration programs used to get permanent residency in Canada evaluate applications according to some crucial aspects. Satisfying the above-stated criteria could help you gain permanent residence.",
      items: [
        { title: "Age", body: "Some immigration programs award points based on the applicant's age." },
        { title: "Education", body: "Educational qualifications may be assessed to determine eligibility and ranking." },
        { title: "Work Experience", body: "Relevant skilled work experience is often an important requirement for many PR programs." },
        { title: "Language Proficiency", body: "Applicants may need to demonstrate their English and/or French language abilities through approved language tests." },
        { title: "Medical Examination", body: "A medical assessment may be required to confirm admissibility to Canada." },
        { title: "Police Clearance Certificates", body: "Applicants may need to provide police certificates from countries where they have lived." },
        { title: "Proof of Funds", body: "Certain immigration pathways require applicants to show they have sufficient financial resources to settle in Canada." },
        { title: "Program-Specific Requirements", body: "Additional criteria may apply depending on the immigration stream, such as job offers, provincial nominations, family sponsorship, or business qualifications." },
      ],
      closing: "A professional assessment can help determine which permanent residency pathway best matches your qualifications and immigration goals.",
    },
    refusals: {
      heading: "Common Reasons Permanent Residency\nApplications Are Refused",
      image: "/assets/permanent-residency-refusal-reasons.webp",
      intro: "Permanent Residency applications may get rejected based on the following grounds, among others:",
      list: [
        "Missing or inadequate supporting documents",
        "Wrong or inaccurate information provided",
        "Not meeting eligibility criteria of the program",
        "Inadequate work experience or educational credentials",
        "Unsatisfactory language test scores",
        "Medical grounds for inadmissibility",
        "Inadmissibility related to criminal history",
        "Inability to provide sufficient evidence of settlement money (when necessary)",
      ],
      closing: "Ensuring your application is well prepared with the right information will go a long way towards avoiding a rejection.",
    },
    process: {
      heading: "Start Your Permanent Residency\nJourney With ZF Canada",
      body: "Whether you are applying through Express Entry, a Provincial Nominee Program (PNP), family sponsorship, or another immigration pathway, ZF Canada is here to help you navigate the process with confidence. Our experienced team will assess your eligibility, prepare your application, and provide guidance throughout every stage of your permanent residency journey.",
    },
  },

  "svc-sponsorship": {
    hero: { title: "Sponsorship" },
    intro: {
      heading: "Helping Families Reunite Through\nSponsorship in Canada",
      subheading: "What Is Sponsorship in Canada?",
      body: "The Canadian sponsorship program helps families reunite by allowing Canadian citizens and permanent residents to sponsor eligible family members for permanent residence.",
      items: [
        { title: "Eligible family members", body: "may include a spouse, common-law partner, children, parents, and grandparents." },
        { title: "Sponsor responsibility", body: "includes financially supporting the sponsored person and confirming they will not need social assistance in Canada." },
        { title: "Complete documentation", body: "is important because family sponsorship depends on eligibility, relationship proof, and the right supporting evidence." },
      ],
      ctaText: "Book a Consultation",
      image: "/assets/sponsorship-family.webp",
    },
    qualifies: {
      heading: "Who Qualifies for Family Sponsorship in\nCanada?",
      image: "/assets/sponsorship-qualifies-family.webp",
      body: "To be eligible for Family Sponsorship in Canada, both the sponsor and the sponsored individual need to fulfill particular criteria set out by IRCC (Immigration, Refugees, and Citizenship Canada). Normally, the sponsor should be a Canadian citizen or permanent resident, have attained 18 years or older, and have the capability to meet all obligations related to sponsorship.\n\nThe family sponsorship program in Canada enables individuals to sponsor particular members of their family for residency. Possible sponsors for this program could include:",
      items: [
        { title: "Spouses", body: "and legally married partners" },
        { title: "Common-law partners", body: "who have lived together in a marriage-like relationship" },
        { title: "Conjugal partners", body: "in exceptional circumstances" },
        { title: "Dependent children,", body: "including adopted children who meet eligibility requirements" },
        { title: "Parents and grandparents", body: "through the Parents and Grandparents Sponsorship Program" },
        { title: "Certain other relatives", body: "in limited situations where no closer family members are available for sponsorship" },
      ],
      criteria: [
        "The sponsor should be a Canadian citizen or permanent resident.",
        "The sponsor must be 18 years or older.",
        "The sponsor needs to meet all obligations related to sponsorship.",
        "The sponsor must financially support the sponsored relative during the required time frame.",
        "Additional requirements may depend on the program type, relationship, and applicant's immigration history.",
      ],
      closing: "Due to the diversity of criteria used, one may benefit from receiving expert advice prior to applying for sponsorship in order to comply with all relevant eligibility criteria.",
      ctaText: "Speak With an Advisor",
    },
    programs: {
      items: [
        { title: "Spousal Sponsorship", body: "Canadian citizens and permanent residents may apply for their spouses or partners to receive permanent residency status. Proof of an authentic relationship and complete IRCC documentation are essential." },
        { title: "Parents and Grandparents Sponsorship", body: "Canadian citizens and permanent residents may sponsor parents or grandparents for immigration to Canada when they meet IRCC eligibility requirements." },
        { title: "Dependent Child Sponsorship", body: "Eligible Canadian citizens and permanent residents can sponsor dependent children so families can remain united in Canada." },
      ],
      image: "/assets/sponsorship-programs-family.webp",
    },
    trust: {
      heading: "Why Families Trust ZF Canada for\nSponsorship Applications",
      intro: "At ZF Canada, we understand that family sponsorship applications are about more than paperwork—they are about bringing loved ones together. Families trust us because we provide:",
      list: [
        "Personalized guidance tailored to each family's situation",
        "Careful review of eligibility and supporting documents",
        "Clear communication throughout the application process",
        "Assistance with complex sponsorship and immigration matters",
        "Professional support from submission to final decision",
        "A client-focused approach built on integrity and transparency",
      ],
      closing: "Our goal is to help make your sponsorship journey as smooth and stress-free as possible.",
      ctaHeading: "Begin Your Family Sponsorship\nApplication Today",
      ctaText: "Reuniting with your loved ones starts with the right guidance. Whether you are sponsoring a spouse, child, parent, or grandparent, ZF Canada is here to help. Our team can assess your eligibility, prepare your application, and support you throughout the process.",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Refused Visa Applications?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-temporary-residence": {
    hero: { title: "Temporary Residence" },
    intro: {
      heading: "Apply for Temporary Residence in\nCanada With Confidence",
      subheading: "Understanding Temporary Residence in Canada",
      body: "Temporary residence in Canada provides foreigners with the opportunity to enter Canada temporarily for purposes like tourism, family visit, studies, employment, or business. The visa requirement depends on the individual's purpose of entering the country. For example, one needs either a visitor visa, a study permit, or a work permit to be able to enter the country temporarily. One will need to understand the different types of visa options in order to select the best one.",
      ctaText: "Let Our Experts Guide",
      image: "/assets/temporary-residence-intro.webp",
    },
    services: {
      heading: "Types of Temporary Residence Services\nZF Canada Offer",
      body: "ZF Canada offers expert advice on all types of temporary resident applications. If you plan to visit, study, work, or handle any intricate immigration issue, our professionals can guide you in making decisions about your application process.",
      image: "/assets/temporary-residence-services.webp",
    },
    applications: {
      items: [
        { title: "Visitor Visa Applications", body: "A visitor visa permits qualified foreign citizens to enter Canada as tourists, visitors, businessmen, or for a temporary period. We provide assistance in determining your eligibility, completing documentation, and submitting applications in order to make your application more favorable." },
        { title: "Super Visa Applications", body: "The Super Visa program targets parents and grandparents of Canadians. It is a good option compared to normal visitor visa application since it permits long-term visits to Canada. We assist you in fulfilling all the conditions necessary for the issuance of this special permit." },
        { title: "Work Permit Applications", body: "Should you have an employment offer or be eligible for a certain work permit program, we would be able to help with your application preparation process. We have experts who will guide you regarding the necessary steps that need to be taken." },
        { title: "Study Permit Applications", body: "Canada is a popular destination for international students. We help prospective students navigate the study permit process, including admission requirements, financial documentation, and application preparation." },
        { title: "Intra-Company Transfers (ICT)", body: "The owners, managers, and essential employees can be transferred from the foreign-based company to their Canada-based branch/affiliate. We assist our clients through the entire Intra-Company Transfer process in establishing and developing their businesses in Canada." },
        { title: "Temporary Resident Permit (TRP) Applications", body: "Individuals who are inadmissible to Canada due to criminal, medical, or other concerns may still be eligible for entry through a Temporary Resident Permit. We assess your circumstances and help prepare a comprehensive application where appropriate." },
        { title: "Status Extension or Restoration", body: "In case you are in Canada on a temporary basis and you are approaching the end of your validity period, then you have the chance of getting yourself extended or having your status restored. We are here to assist you and take you through the process smoothly." },
        { title: "Refused Temporary Residence Applications", body: "A refusal is not necessarily a stop sign on your road to immigration. We look into your rejection letters, point out possible issues, and work with you on strategies for another attempt at immigration." },
      ],
    },
    refusals: {
      heading: "Common Reasons Temporary Residence in\nCanada Applications Are Refused",
      image: "/assets/temporary-residence-refusals.webp",
      body: "Getting Temporary Residence in Canada might turn out to be a difficult endeavor, especially when there are problems with meeting the conditions set by immigration officers. Even small errors or lack of details may lead to the refusal of one's application.",
      listLabel: "Common reasons for refusal include:",
      list: [
        "Insufficient financial evidence to support your stay in Canada.",
        "An unclear purpose for travel, study, work, or family visits.",
        "Lack of strong ties to your home country, such as employment, family, or property ownership.",
        "Missing, incomplete, or inconsistent supporting documents.",
        "Concerns that the applicant may not leave Canada at the end of their authorized stay.",
        "Previous immigration violations or negative travel history.",
        "Medical, criminal, or security-related inadmissibility issues.",
        "Misrepresentation or inaccurate information provided during the application process.",
      ],
      closing: "When applying for Temporary Residence in Canada, it is important to submit a complete and well-documented application. At ZF Canada, we help clients identify potential concerns, strengthen their applications, and address refusal issues to improve their chances of success.",
      ctaText: "Book a Consultation With ZF Canada",
    },
    documents: {
      heading: "Key Documents Required for a Temporary\nResidence in Canada Application",
      image: "/assets/temporary-residence-documents.webp",
      items: [
        { title: "Valid Passport:", body: "A passport that remains valid for the duration of your intended stay in Canada." },
        { title: "Completed Application Forms", body: "All required immigration forms completed accurately and signed where necessary." },
        { title: "Proof of Financial Support", body: "Bank statements, pay slips, tax documents, or other evidence showing you can support yourself during your stay." },
        { title: "Purpose of Visit Documents", body: "Travel itinerary, invitation letter, conference registration, school acceptance letter, or employment documents, depending on your application type." },
        { title: "Employment or Business Evidence", body: "Employment letters, business registration documents, or proof of ongoing professional commitments." },
        { title: "Proof of Home Country Ties", body: "Documents demonstrating family, employment, property ownership, or other reasons to return home after your temporary stay." },
        { title: "Travel History Records", body: "Copies of previous visas, entry stamps, and travel records, where applicable." },
        { title: "Photographs", body: "Recent photographs that meet Canadian immigration specifications." },
        { title: "Medical Examination Results", body: "Required for certain applicants depending on their circumstances and length of stay." },
        { title: "Police Clearance Certificates", body: "May be requested for specific temporary residence applications." },
        { title: "Additional Supporting Documents", body: "Any other documents requested by Immigration, Refugees and Citizenship Canada (IRCC) based on your individual case." },
      ],
    },
    process: {
      helpHeading: "Need Help With Temporary\nResidence in Canada?",
      helpBody: "Temporary residence applications can be refused if the purpose, documents, or eligibility are not presented clearly. ZF Canada can review your situation, prepare your application, and guide you through the right pathway.",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Refused Visa Applications?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-refugee-claim": {
    hero: { title: "Refugee Claim Application" },
    intro: {
      heading: "Refugee Claim Applications and\nProcess in Canada",
      subheading: "What Is a Refugee Claim in Canada?",
      body: "A refugee claim is a claim filed by an individual who feels they would be persecuted, tortured, and harmed if they were to go back to their own country. There are people who receive protection from Canada on the condition that they meet all the criteria laid out in the Canadian immigration law as being a Convention refugee or a person in need of protection. The refugee claim is evaluated by the Immigration and Refugee Board of Canada.",
      image: "/assets/refugee-claim-intro.webp",
    },
    eligibility: {
      heading: "Who Can Apply for Refugee\nProtection in Canada?",
      image: "/assets/refugee-claim-eligibility.webp",
      body: "People who are in Canada and have concerns about going back to their country of origin due to reasons such as persecution, war, torture, threat to one's life or violence should apply for refugee protection. Such people could be at risk due to reasons relating to their religion, race, nationality, or political opinions or being part of certain social groups. Every case will be considered separately through the Immigration and Refugee Board of Canada (IRB)",
    },
    process: {
      heading: "Step-by-Step Refugee Claim Process in Canada",
      steps: [
        { title: "Step 1: Determine Your Eligibility", body: "Before a refugee claim can move forward, Canadian authorities assess whether you are eligible to make a claim. Factors such as your immigration history, previous claims, and country of origin may affect eligibility." },
        { title: "Step 2: Submit Your Refugee Claim", body: "You can make a refugee claim either after arriving in Canada or at a Canadian port of entry. The information you provide at this stage is important and should be accurate and complete." },
        { title: "Step 3: Complete the Basis of Claim (BOC) Form", body: "The Basis of Claim form explains why you are seeking protection in Canada. It outlines your personal circumstances, fears, and the reasons you cannot safely return to your home country." },
        { title: "Step 4: Gather Supporting Evidence", body: "Supporting documents play a vital role in strengthening your claim. Evidence may include identity documents, medical records, police reports, witness statements, and country-condition information." },
        { title: "Step 5: Prepare for the Refugee Hearing", body: "Proper preparation helps you present your case clearly and consistently. Reviewing your documents and understanding the hearing process can improve your confidence and readiness." },
        { title: "Step 6: Attend the IRB Hearing", body: "An Immigration and Refugee Board member will review your evidence and ask questions about your claim. The hearing provides an opportunity to explain your circumstances and present your case." },
        { title: "Step 7: Receive a Decision", body: "After considering all evidence and testimony, the IRB will make a decision on your refugee claim. If approved, you may be eligible to remain in Canada and pursue permanent residence." },
      ],
      ctaText: "Get Professional Refugee Claim Support",
    },
    refusals: {
      heading: "Common Reasons Refugee Claims Are Refused",
      list: ["Insufficient evidence", "Credibility concerns", "Inconsistent information", "Eligibility issues", "Failure to meet refugee protection requirements"],
      image: "/assets/refugee-claim-refusals.webp",
    },
    strengthen: {
      heading: "How to Strengthen Your Refugee Claim",
      body: "Proper preparation of the case can be quite effective when you are going to make your case in front of the board. You must try to submit all necessary information, which is relevant and credible for your case. Make sure that all forms, statements, evidence and other materials are consistent. It will not be good if your documents are incomplete because they may take time. Applicants should prepare properly for their case by going through their cases and preparing themselves for questioning.\n\nThey should also try to ensure that their answers are consistent with the information they have submitted so far in order to enhance credibility of the case. Professional advice on such cases can also be helpful in many ways.",
      image: "/assets/refugee-claim-strengthen.webp",
    },
    start: {
      heading: "Start Your Refugee Claim Process\nin Canada Today",
      body: "Seeking protection in Canada can be a life-changing decision, and having the right support can make all the difference. Whether you are preparing a new refugee claim, gathering supporting evidence, or getting ready for an IRB hearing, ZF Canada is here to guide you every step of the way. Our team can assess your situation, explain your options, and help you navigate the refugee claim process with confidence.",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Refused Visa Applications?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-irb-hearings": {
    hero: { title: "IRB – Hearing & Appeals" },
    intro: {
      heading: "Immigration and Refugee Board (IRB)\nHearings & Appeals Consultation",
      subheading: "Trusted IRB Hearing and Appeal Support in Canada",
      body: "The process of dealing with the Immigration and Refugee Board may be difficult without the necessary guidance and assistance. ZF Canada offers you a professional service in regards to the IRB – Hearing & Appeals Consultation in Canada which will make the immigration process more manageable and understandable.\n\nOur company will assist you in dealing with a range of matters from refugee hearing to appeal of refusal of an application, dealing with your admissibility issue, and even removing an order. We will carefully examine your situation, organize documentation, recognize possible problems, and get you ready for any procedure.\n\nWe can deal with such types of consultations as refugee claim hearing, refugee appeal, sponsorship appeal, detention review, residency obligation appeal, and admissibility hearing. Our main aim is to present your case effectively and efficiently.\n\nIn other words, the process is in our hands, and your understanding of it will not be a problem.",
      image: "/assets/irb-hearings-consultation.webp",
    },
    board: {
      heading: "What Is the Immigration and\nRefugee Board of Canada?",
      image: "/assets/irb-board-hearing.webp",
      body: "The Immigration and Refugee Board of Canada (IRB) is a separate entity which makes decisions related to immigration and refugees. These include decisions on refugees, refugee appeal hearings, sponsor appeal hearings, admissibility hearings, detention hearings, and residency obligation hearings. The decision of the IRB is done independently of immigration authorities. This decision is made based on Canadian immigration legislation and evidence produced during hearing. Such a decision might have major implications for the future of an individual's stay or entry to Canada.",
    },
    services: {
      heading: "Our IRB – Hearing & Appeals Consultation in\nCanada Services",
      image: "/assets/irb-consultation-services.webp",
    },
    divisions: {
      items: [
        { title: "Refugee Protection Division (RPD)", body: "The Refugee Protection Division (RPD) is responsible for hearing refugee claims and determining eligibility for protection under Canadian law. Applicants must provide strong evidence to support their case.\n\nThrough our IRB – Hearing & Appeals Consultation in Canada, we help clients prepare detailed case files, gather supporting documents, and represent them during hearings to improve their chances of success." },
        { title: "Refugee Appeal Division (RAD)", body: "If a refugee claim is refused, individuals may appeal the decision through the Refugee Appeal Division (RAD). A successful appeal requires new evidence, strong legal arguments, and clear identification of errors in the initial decision.\n\nOur team offers strategic support under IRB – Hearing & Appeals Consultation in Canada, helping clients build compelling appeals and seek fair reconsideration." },
        { title: "Immigration Appeal Division (IAD)", body: "The Immigration Appeal Division (IAD) deals with appeals related to sponsorship refusals, residency obligations, and removal orders. Individuals can challenge decisions based on inadmissibility or insufficient documentation.\n\nWith our IRB – Hearing & Appeals Consultation in Canada, we prepare thorough legal submissions, supporting evidence, and represent clients to strengthen their appeal." },
        { title: "Immigration Division (ID)", body: "The Immigration Division (ID) handles admissibility hearings, detention reviews, and removal orders. Individuals facing deportation or inadmissibility may have their cases reviewed here.\n\nOur experienced team provides guidance through IRB – Hearing & Appeals Consultation in Canada, ensuring clients understand their rights, prepare strong defenses, and explore all legal options to remain in Canada." },
      ],
    },
    hearing: {
      heading: "What Happens at an IRB Hearing?",
      intro: "An IRB hearing is a formal process where a board member reviews your case and the information you have submitted.",
      list: [
        "The board member reviews your application, documents, and supporting evidence.",
        "You may be asked questions about your case and the information you submitted.",
        "Witnesses or interpreters may be included when the case requires them.",
        "Hearings may take place in person, by videoconference, or by telephone.",
        "After reviewing the information, the board member issues a decision.",
      ],
      image: "/assets/irb-hearing-approval.webp",
    },
    closing: {
      heading: "Common Mistakes That Can Affect IRB Cases",
      image: "/assets/irb-common-mistakes.webp",
      mistakes: [
        "Inconsistent statements",
        "Weak or missing evidence",
        "Poor preparation before the hearing",
        "Late document submission",
        "Unclear explanation of risk or hardship",
        "Not understanding the role of CBSA or the IRB member",
      ],
      consultationHeading: "Book an IRB Hearing & Appeals\nConsultation in Canada",
      consultationBody: "Facing an IRB hearing or appeal can be stressful, but you do not have to navigate the process alone. Whether you are preparing for a refugee hearing, responding to an admissibility concern, appealing a sponsorship refusal, or challenging a removal order, ZF Canada is here to help. Our experienced team can assess your case, explain your options, help prepare supporting documentation, and guide you through every stage of the process.",
      consultationImage: "/assets/irb-book-consultation.webp",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Refused Visa Applications?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-refused-applications": {
    hero: { title: "Refused Applications" },
    main: {
      heading: "Professional Support for\nRefused Applications in Canada",
      subheading: "Canadian Immigration Application Refusal: What to do Next?",
      body: "Refused applications in Canada can be super stressful and let's face it, pretty disappointing too. It's a bummer after you put in all that time, energy, and money into your immigration process. But here's the thing, getting refused doesn't automatically slam the door on you.\n\nThere are times when those decisions can be challenged. For instance, if mistakes were made, or if the process wasn't fair, or if the info just didn't quite add up right. The first thing you should do is find out why your application was refused. That can point you towards what you need to do next.\n\nThat's where places like ZF Canada Immigration come in. They look closely at refused applications, figure out what went wrong, and help people think about their choices. These choices could be resubmitting an application, asking for another look, going through an appeal, or even a judicial review. They want to help you get clear on your rights and give you a shot at getting a different result.\n\nSo, if you hear back that your application was refused, reach out to the ZF Canada Immigration team for some solid guidance.",
      ctaText: "Re Apply Today",
      image: "/assets/refused-applications-passports-hd.webp",
    },
    reasons: {
      heading: "Common Reasons Why Canadian Visa Applications Get Refused",
      intro: "Refused Applications in Canada can be frustrating and stressful, especially when your plans to visit, study, work, or settle in Canada are affected by an unexpected decision. It is important to know the reason for the refusal as this will help you decide the best way forward and increase your chances of success in the future.\n\nSome of the major reasons for visa and immigration refusals include:",
      items: [
        { title: "Insufficient Proof of Funds", body: "Not providing enough evidence that you can financially support yourself during your stay in Canada." },
        { title: "Weak Ties to Your Home Country", body: "Lack of employment, family, property, or other commitments that demonstrate your intention to return home." },
        { title: "Unclear Purpose of Travel", body: "Failure to clearly explain the reason for your visit, study, work, or immigration plans." },
        { title: "Incomplete or Incorrect Documentation", body: "Missing, inaccurate, or inadequate supporting documents." },
        { title: "Previous Immigration Violations", body: "A history of visa overstays, deportation, or non-compliance with immigration rules." },
        { title: "Health or Criminal Inadmissibility", body: "Medical or criminal issues that may affect eligibility." },
        { title: "Misrepresentation", body: "Providing false, misleading, or incorrect information in your application." },
      ],
      closing: "If you have received a refusal, professional guidance can help you understand the decision and explore options such as reapplying, requesting reconsideration, or pursuing an appeal where applicable.",
    },
    approach: {
      heading: "Our Approach to Resolving\nRefused Applications in Canada",
      body: "Rejection from IRCC can really let you down, but that doesn't necessarily close the door on your immigration dreams. At ZF Canada Immigration, we offer expert guidance to help folks navigate through application refusals and find the best way ahead.\n\nFirst off, our process starts with diving into the refusal letter and the application itself. We figure out why it got rejected – it could be about funds, past travels, job status, family connections, papers submitted, or admissibility problems.\n\nWith that info, we tailor a plan just for you. This might mean resubmitting your application, asking for a second look, filling in gaps, or exploring appeal or judicial review possibilities when those are available.\n\nOur team is there every step of the way, working hard to fortify your application. That includes fixing errors, making sure everything's complete and accurate, and presenting it clearly.\n\nAt ZF Canada Immigration, we know how vital this is to you. No matter if it's a visitor visa, study permit, work permit, or application for permanent residence that got denied, we're dedicated to guiding you forward confidently, with strategies for achieving success.",
      image: "/assets/refused-approach-canada-flag-crowd.webp",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Refused Visa Applications?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-humanitarian-compassionate": {
    hero: { title: "Humanitarian & Compassionate" },
    intro: {
      heading: "Expert Assistance for Humanitarian &\nCompassionate Applications in Canada",
      subheading: "What Does Humanitarian & Compassionate in Canada Mean for Applicants?",
      body: "The Humanitarian and Compassionate route in Canada lets some people apply for permanent residency if they have unique personal situations. Even if they don't fit standard program requirements, this lets them stay if they show exceptional circumstances.",
      listLabel: "Key points about Humanitarian & Compassionate in Canada include:",
      items: [
        { title: "Available to Individuals in Canada", body: "H&C applications are generally submitted by people who are already living in Canada." },
        { title: "Based on Compassionate Circumstances", body: "Applications are assessed based on factors such as hardship, family ties, establishment in Canada, and other humanitarian considerations." },
        { title: "Best Interests of Children", body: "IRCC may consider the impact a decision could have on any children affected by the application." },
        { title: "Exemption from Certain Immigration Requirements", body: "Applicants can request special consideration when they do not qualify under traditional immigration pathways." },
        { title: "Strong Supporting Evidence Is Required", body: "Documents and detailed explanations are essential to demonstrate why special consideration should be granted." },
        { title: "Each Case Is Reviewed Individually", body: "There are no automatic approvals, and every application is assessed on its own merits." },
        { title: "Approval Is Not Guaranteed", body: "Decisions are discretionary and depend on the strength of the application and supporting evidence." },
      ],
      closing: "A well-prepared Humanitarian & Compassionate application in Canada can help set out your circumstances clearly and improve your chances of a favourable outcome.",
      image: "/assets/humanitarian-compassionate-team-hd.webp",
    },
    eligibility: {
      heading: "Who Is Eligible for Humanitarian Compassionate Cases in Canada?",
      body: "Canadian Humanitarian Compassionate Cases are a way for individuals with unique circumstances to apply for permanent residence when they do not qualify through standard immigration programs.",
      eligibleLabel: "You may be eligible to apply if:",
      eligible: [
        "You are currently living in Canada without valid immigration status, such as after a visa overstay.",
        "You have received a removal order but have compelling reasons to remain in Canada.",
        "Returning to your home country would cause significant personal, financial, medical, or family hardship.",
        "You have established strong ties to Canada through work, education, community involvement, or long-term residence.",
        "Your departure from Canada would have a serious impact on your spouse, partner, children, or other close family members.",
        "The best interests of a child would be negatively affected if you were required to leave Canada.",
      ],
      ineligibleLabel: "However, you may not be eligible for Humanitarian Compassionate Cases in Canada if:",
      ineligible: [
        "You currently have an active refugee claim being processed by Canadian immigration authorities.",
        "You received a negative refugee decision within the last 12 months, unless specific exceptions or extraordinary circumstances apply.",
        "You do not have sufficient evidence to demonstrate hardship or compassionate grounds.",
      ],
      closing: "Each case is different and eligibility will be decided by your individual circumstances and evidence you provide with your application.",
    },
    common: {
      heading: "Common Humanitarian Compassionate Cases in Canada",
      image: "/assets/humanitarian-common-cases-portrait.webp",
      intro: "Humanitarian Compassionate Cases in Canada are often used by individuals facing exceptional personal circumstances that make it difficult or unreasonable for them to leave the country. Some common situations include:",
      items: [
        { title: "Parents of Canadian-Born Children", body: "Individuals who have spent years raising children in Canada and whose removal could significantly affect their children's well-being and stability." },
        { title: "Long-Term Residents Without Status", body: "People who have lived, worked, and contributed to Canadian communities for an extended period despite lacking valid immigration status." },
        { title: "Caregivers for Family Members", body: "Individuals who provide essential care and support to relatives with serious medical conditions, disabilities, or special needs." },
        { title: "Individuals Facing Significant Hardship", body: "People who may not qualify for refugee protection but would experience serious personal, financial, social, or humanitarian hardship if required to return to their home country." },
        { title: "Victims of Abuse or Domestic Violence", body: "Individuals who cannot safely return to their country of origin due to domestic violence, abuse, or other vulnerable circumstances." },
      ],
      closing: "Each case is different and eligibility will be decided by your individual circumstances and evidence you provide with your application. Each application is considered on its own merits, based on the applicant's circumstances, supporting evidence, family ties, settling in Canada and the level of hardship they may face if they are asked to leave Canada.",
    },
    strengthen: {
      heading: "Circumstances That May Strengthen a Humanitarian & Compassionate Application",
      intro: "When people find themselves in extraordinary circumstances that make it difficult to leave their country, they often turn to Humanitarian Compassionate Cases in Canada. Typical examples are:",
      circumstances: [
        "Parents raising Canadian-born children whose lives would be significantly affected by a parent's removal.",
        "Individuals who have lived, worked, and contributed to their communities in Canada for many years without legal status.",
        "People providing care and support to family members with serious medical conditions or special needs.",
        "Failed refugee claimants who may not qualify for refugee protection but would face significant hardship if required to return home.",
        "Victims of domestic violence, abuse, or vulnerable situations who cannot safely return to their country of origin.",
      ],
      image: "/assets/humanitarian-strengthen-application.webp",
      evidenceHeading: "How to Strengthen Your Application",
      evidenceIntro: "A strong application can improve your chances of success. Supporting evidence may include:",
      evidence: [
        "Proof of employment, education, tax filings, housing arrangements, and community involvement.",
        "Letters from employers, schools, community leaders, or religious organizations.",
        "Medical and psychological reports that explain health concerns or special circumstances.",
        "Documentation showing the impact a decision may have on children and family members.",
        "Evidence demonstrating the hardship you may face if required to leave Canada.",
      ],
      evidenceClosing: "And a detailed personal statement is a must too. It should clearly state your situation, your ties to Canada and why you should be considered on compassionate grounds.",
      processingHeading: "Processing Times and Legal Support",
      processingBody: "Applying for Humanitarian and Compassionate (H&C) cases in Canada takes several months, and each one is judged based on its own strengths. If accepted, you could get permanent residency.\n\nAt ZF Canada Immigration, we aid clients in assembling robust H&C applications. We gather support, highlight hardships, and polish how your situation is presented. Our team strives to boost your odds of success.",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Refused Visa Applications?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-inadmissibility": {
    hero: { title: "Inadmissibility" },
    intro: {
      heading: "Get Reliable Inadmissibility\nConsultation in Canada",
      body: "Being found inadmissible to Canada means you might not get a visa, enter the country, or gain temporary or permanent resident status. Under Canadian law, folks can be turned away for lots of reasons - criminal history, health problems, lying on forms, money troubles, or past rule breaking.\n\nThis finding can happen when you apply for a visa, perm residenceness, get checked at the border, or try to come into the country. It's a stressful situation that blocks your immigration hopes.\n\nAt ZF Canada, we offer pro inadmissibility consultations to help people figure out why they got denied and how to fix it. Our expert team looks over your situation, sees what legal choices you've got, and comes up with a plan just for you.\n\nSo whether you've been rejected already or think you might run into trouble, our consultation service can help you handle things with confidence. Get in touch with ZF Canada for reliable advice and personal support on your immigration journey.",
      image: "/assets/inadmissibility-consultation-review.webp",
    },
    admissibility: {
      heading: "Trusted Immigration\nAdmissibility Services in Canada",
      body: "ZF Canada offers professional Inadmissibility Consultations for folks facing Canadian immigration hurdles due to things like criminal records or old removal orders. They help people spot possible issues and find ways to beat those barriers too.",
      listLabel: "Our services include:",
      items: [
        { title: "Procedural Fairness Letters", body: "Assistance in responding to concerns raised by Canadian immigration authorities before a decision is made on your application." },
        { title: "Medical Inadmissibility", body: "Guidance for applicants facing refusal due to health-related concerns or excessive demand findings." },
        { title: "Foreign Criminal Charges or Convictions (Denied Entry Into Canada)", body: "Support for individuals who have been refused entry due to criminal records outside Canada." },
        { title: "In Canada Charges or Convictions", body: "Professional advice for temporary residents, international students, workers, and permanent residents facing criminal charges within Canada." },
        { title: "Authorizations to Return to Canada (ARC)", body: "Assistance with ARC applications for individuals who require permission to return to Canada after a deportation order." },
      ],
      closing: "Our experienced team will thoroughly review your case and create a strategy specifically designed to help you achieve your immigration goals with confidence.",
      ctaText: "Get Expert Immigration Advice",
      image: "/assets/about-care-team.webp",
    },
    reasons: {
      heading: "Why Someone May Become\nInadmissible to Canada",
      intro: "Individuals may be found inadmissible to Canada for various reasons, including:",
      items: [
        { title: "Criminal Convictions", body: "DUI, assault, theft, fraud, or drug-related offences." },
        { title: "Misrepresentation", body: "Providing false, misleading, or incomplete information on an immigration application." },
        { title: "Medical Inadmissibility", body: "Health conditions that may place excessive demand on Canada's healthcare system." },
        { title: "Security Concerns", body: "Involvement in espionage, terrorism, organized crime, or war crimes." },
        { title: "Financial Insufficiency", body: "Inability to demonstrate adequate funds to support your stay in Canada." },
        { title: "Immigration Violations", body: "Overstaying a visa, unauthorized work, or failure to comply with immigration conditions." },
      ],
      closing: "Each case is unique and may require a different approach to overcome inadmissibility concerns.",
      image: "/assets/inadmissibility-passport-consultation.webp",
      ctaHeading: "Need Professional Inadmissibility\nConsultation in Canada?",
      ctaText: "If you have been found inadmissible to Canada or are concerned about issues that could affect your immigration application, ZF Canada is here to help. Our experienced team will assess your situation, explain your options, and develop a personalized strategy to help you move forward with confidence.",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Refused Visa Applications?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-misrepresentation": {
    hero: { title: "Misrepresentation" },
    intro: {
      heading: "Professional Assistance for\nMisrepresentation in Canada Cases",
      subheading: "What Is Misrepresentation in Canada?",
      body: "Misrepresentation in Canada arises where the relevant immigration authorities, namely IRCC or CBSA, receive wrong, misleading, inaccurate, or insufficient information about an applicant during the immigration application or process. The misrepresentation could be made in good faith or bad faith, but there may be negative consequences on one's immigration status.",
      listLabel: "Common examples of misrepresentation include:",
      list: [
        "Failing to disclose a previous visa refusal from Canada or another country",
        "Submitting documents that are false, altered, or non-genuine",
        "Omitting information about a spouse, child, or other family member",
        "Claiming work experience, qualifications, or education that cannot be verified",
        "Obtaining immigration status through a marriage or relationship that is not genuine",
        "Providing incomplete or inaccurate information in immigration forms or supporting documents",
      ],
      closing: "Misinformation can be supplied by the applicant, by a family member, or perhaps by the authorized representative. In Canada, however, in terms of immigration legislation, it is necessary to mention that the primary responsibility for all provided information rests with the applicant. Any inaccurate or incomplete information supplied must be verified and corrected as early as possible.",
      ctaText: "Book a Misrepresentation Consultation",
      image: "/assets/misrepresentation-intro.webp",
    },
    accused: {
      heading: "What Can You Do If You Are Accused of\nMisrepresentation in Canada?",
      body: "When IRCC feels that some information contained in your application might not be accurate, complete, or even misleading, you will be given an opportunity to respond prior to the issuance of a decision. The name of this procedure is procedural fairness, and it usually means receipt of a Procedural Fairness Letter (PFL). You should study the letter carefully and respond in time according to the requirement - either in writing or during an interview.\n\nA conclusion on Misrepresentation in Canada entails certain penalties. Once IRCC finds out that there was misrepresentation, both you and your family members who accompany you are likely to become inadmissible to Canada. As a result, your applications for temporary/permanent residency will be refused, and in addition, you could be banned from submitting other immigration applications for the next five years.\n\nIn case you receive a Procedural Fairness Letter, getting expert advice at an early stage can play a big role. An adequately prepared response with supporting documentation may serve the purpose of clearing up any misunderstanding. At ZF Canada, we work with people to prepare comprehensive responses and develop sound strategies for preserving their immigration rights.",
      image: "/assets/about-care-team.webp",
    },
    challenge: {
      heading: "Can a Misrepresentation Decision in\nCanada Be Challenged?",
      intro: "Misrepresentation is not necessarily a last resort in the event of its determination within Canada. In light of the unique circumstances of your situation, you may find yourself able to explore other legal avenues and immigration opportunities.",
      items: [
        { title: "Reconsideration Requests", body: "There might be instances where it is possible for one to request the IRCC to reconsider their decision. It will be most appropriate to do this in cases where the information provided is new, crucial information has been left out, or if there has been any mistake in the evaluation of the application." },
        { title: "Federal Court Judicial Review", body: "In the event that you think the decision was unreasonable and was done in an improper way, there is a chance that you could be entitled to seek a Judicial Review from the Federal Court of Canada. The court does not redo the process but determines if the decision was made in an appropriate manner according to the law." },
        { title: "Appeals (Where Applicable)", body: "In some cases, appeals may be available based on certain aspects of immigration applications depending on the nature of such applications and the personal situation of the applicant. Appeals enable one to submit more information in order to overturn a decision made." },
        { title: "Humanitarian and Compassionate Considerations", body: "In certain situations, applicants may ask for consideration based on humanitarian and compassionate reasons. These include family ties in Canada, best interests of the child, establishment in Canada, and possible hardship that could arise from not being allowed to enter the country." },
        { title: "Legal Submissions to IRCC", body: "Legal submissions in great detail can be made to counter any issues that the immigration officer may have regarding possible misrepresentation of the case at hand. Good evidence and legal grounds for the case can assist a lot in protecting the immigrant's status in Canada." },
      ],
      ctaText: "Book an Appointment",
    },
    trust: {
      heading: "Why ZF Canada Is a Trusted Choice\nfor Complex Immigration Matters?",
      text: "We at ZF Canada know for certain that immigration cases can be very complex in nature, thus demanding much attention, precision, and a proper course of action. We give careful consideration to each and every case, determining possible difficulties and finding ways to tackle them with efficiency and ease. Be it a matter of misrepresentation, inadmissibility, visa denial, or some other kind of immigration difficulty, rest assured that you will receive expert guidance along the way.",
      ctaHeading: "Facing a Misrepresentation Allegation?\nSpeak With Our Team Today",
      ctaText: "Facing a misrepresentation allegation can put your immigration future at risk, but timely action can make a significant difference. Whether you have received a Procedural Fairness Letter, a visa refusal, or concerns about information submitted in your application, ZF Canada is here to help. To discuss your situation and understand your available options, contact our team at +1 (905) 858-5589 and schedule a confidential consultation.",
    },
    faq: {
      questions: [
        "How Do I Start My Canada Immigration Process?",
        "Benefits of Choosing ZF Canada?",
        "Can You Help With Misrepresentation Allegations?",
        "Do You Assist Clients Outside Canada?",
        "How Long Does the Immigration Process Take?",
        "Do You Provide Personalized Immigration Solutions?",
        "Can I Apply for Permanent Residency in Canada?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "svc-pr-card-citizenship": {
    hero: { title: "PR Card / Citizenship" },
    intro: {
      heading: "PR Card and Canadian Citizenship\nSupport for Permanent Residents",
      subheading: "What Are PR Cards and Canadian Citizenship?",
      body: "Permanent Resident (PR) Card is the legal documentation that proves that you are a permanent resident of Canada. This card serves as a proof that you have the right to live, work, and study in Canada and is commonly required upon entering the country after traveling. Citizenship comes afterward in many cases for those who qualify as permanent residents to apply. With Canadian citizenship comes the right to vote, hold a Canadian passport, and even participate in politics by standing for elections.",
      ctaText: "Get Professional Advice",
      image: "/assets/pr-card-citizenship-intro.webp",
    },
    benefits: {
      heading: "Benefits of Permanent Resident Status\nin Canada",
      intro: "Permanent residency in Canada provides many benefits and possibilities for people interested in settling in Canada for their future. Permanent residents have similar rights and privileges to that of Canadian citizens but still hold their own nationality.",
      image: "/assets/pr-card-permanent-resident-benefits.webp",
      listLabel: "Some key benefits of permanent resident status include:",
      items: [
        { title: "Live Anywhere in Canada", body: "Choose to live in any province or territory across Canada." },
        { title: "Work for Most Employers", body: "Access a wide range of employment opportunities without requiring a work permit." },
        { title: "Study in Canada", body: "Enroll in educational institutions and pursue academic or professional goals." },
        { title: "Access Healthcare Benefits", body: "Qualify for provincial or territorial healthcare coverage, subject to local requirements." },
        { title: "Sponsor Eligible Family Members", body: "Help certain family members immigrate to Canada through family sponsorship programs." },
        { title: "Protection Under Canadian Law", body: "Benefit from the rights and protections provided by Canadian laws and the Canadian Charter of Rights and Freedoms." },
        { title: "Pathway to Canadian Citizenship", body: "Eligible permanent residents may apply for Canadian citizenship after meeting the required criteria." },
        { title: "Build a Stable Future", body: "Enjoy long-term opportunities for personal, educational, and professional growth in Canada." },
      ],
      closing: "Permanent resident status is an important step toward establishing a successful life in Canada and may eventually lead to Canadian citizenship for eligible applicants.",
    },
    citizenship: {
      heading: "Who Can Apply for Canadian Citizenship?",
      image: "/assets/pr-card-citizenship-eligibility.webp",
      body: "Canadian citizenship is generally available to permanent residents who meet the eligibility requirements established by Immigration, Refugees and Citizenship Canada (IRCC). Applicants must typically have permanent resident status, meet physical presence requirements, and comply with applicable tax obligations. Depending on their age, they may also need to demonstrate English or French language proficiency and pass a citizenship test. Applications must be complete, accurate, and supported by the required documentation. At ZF Canada, we help eligible permanent residents assess their qualifications and navigate the Canadian citizenship application process with confidence.",
      ctaText: "Check Your Eligibility Today",
    },
    checklist: {
      heading: "Common Issues That Can Delay PR Card\nor Citizenship Applications",
      list: [
        "Incomplete application forms or missing supporting documents.",
        "Errors or inconsistencies in personal information.",
        "Failure to meet the required physical presence requirements.",
        "Insufficient proof of language proficiency, where applicable.",
        "Unresolved income tax filing obligations.",
        "Misrepresentation or inaccurate information provided in the application.",
        "Criminal charges, convictions, or ongoing legal matters.",
        "Failure to respond to additional document requests from IRCC.",
        "Missing travel history or residency records.",
        "Eligibility requirements not fully met at the time of application.",
      ],
      closing: "ZF Canada can help review your eligibility, prepare supporting documents, and ensure your citizenship application is complete and accurate before submission.",
    },
    help: {
      heading: "How We Help With PR Card\nand Citizenship Applications",
      ctaHeading: "Ready to Apply for a PR Card or\nCanadian Citizenship?",
      ctaText: "Ready to renew your PR card, replace a lost card, apply for a Permanent Resident Travel Document, or pursue Canadian citizenship? ZF Canada is here to help. Our experienced team can assess your eligibility, prepare your application, and guide you through every step of the process.",
    },
    faq: {
      questions: [
        "How Do I Start My PR Card Renewal or Citizenship Application?",
        "Can You Help Replace a Lost or Expired PR Card?",
        "What If I Have Not Met the Residency Obligation?",
        "Can You Help With a Permanent Resident Travel Document?",
        "How Long Does a PR Card or Citizenship Application Take?",
        "What Documents Do I Need for Canadian Citizenship?",
        "Can You Review My Application Before Submission?",
        "How Can I Book a Consultation With ZF Canada?",
        "Is My Information Kept Confidential?",
      ],
    },
  },

  "book-consultation": {
    hero: { title: "Book a Consultation" },
  },

  blog: {
    hero: { title: "Blog & Articles" },
    main: { heading: "All Articles" },
  },
};

// ── Deep-merge: fill missing keys from defaults without overwriting saved values ──

function deepMerge(defaults: unknown, saved: unknown): unknown {
  if (
    typeof defaults === "object" && defaults !== null && !Array.isArray(defaults) &&
    typeof saved   === "object" && saved   !== null && !Array.isArray(saved)
  ) {
    const out: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
    for (const key of Object.keys(saved as Record<string, unknown>)) {
      out[key] = deepMerge(
        (defaults as Record<string, unknown>)[key],
        (saved   as Record<string, unknown>)[key],
      );
    }
    return out;
  }
  return saved !== undefined ? saved : defaults;
}

// ── Public API ──────────────────────────────────────────────────────────────

export async function getPageContent(slug: string): Promise<unknown> {
  const defaults = PAGE_DEFAULTS[slug] ?? {};

  try {
    const c   = await col();
    const doc = await c.findOne({ slug }, { projection: { _id: 0, content: 1 } });
    if (!doc) {
      c.insertOne({ slug, content: defaults }).catch(() => {});
      return defaults;
    }
    return deepMerge(defaults, doc.content as unknown);
  } catch (err) {
    console.error(`[page-content] MongoDB unavailable, using defaults for "${slug}":`, err);
    return defaults;
  }
}

export async function setPageContent(slug: string, content: unknown): Promise<void> {
  const c = await col();
  await c.updateOne({ slug }, { $set: { slug, content } }, { upsert: true });
}

export function listPages(): { slug: string; label: string }[] {
  return [
    { slug: "home",            label: "Home Page"           },
    { slug: "about",           label: "About Us"            },
    { slug: "services",        label: "Services"            },
    { slug: "contact",         label: "Contact Us"          },
    { slug: "our-client",      label: "Our Client"          },
    { slug: "free-assessment", label: "Free Assessment"     },
    { slug: "svc-permanent-residency",        label: "Service: Permanent Residency"        },
    { slug: "svc-sponsorship",                label: "Service: Sponsorship"                },
    { slug: "svc-temporary-residence",        label: "Service: Temporary Residence"        },
    { slug: "svc-refugee-claim",              label: "Service: Refugee Claim"              },
    { slug: "svc-irb-hearings",               label: "Service: IRB Hearings & Appeals"     },
    { slug: "svc-refused-applications",       label: "Service: Refused Applications"       },
    { slug: "svc-humanitarian-compassionate", label: "Service: Humanitarian & Compassionate" },
    { slug: "svc-inadmissibility",            label: "Service: Inadmissibility"            },
    { slug: "svc-misrepresentation",          label: "Service: Misrepresentation"          },
    { slug: "svc-pr-card-citizenship",        label: "Service: PR Card / Citizenship"      },
    { slug: "book-consultation",              label: "Book a Consultation"                 },
    { slug: "blog",                           label: "Blog"                                },
  ];
}
