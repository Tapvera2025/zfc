import { readFileSync } from "fs";
import { MongoClient } from "mongodb";

const envText = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const line = envText.split("\n").find((l) => l.startsWith("MONGODB_URI="));
const uri = line.slice("MONGODB_URI=".length).trim().replace(/^["']|["']$/g, "");

// ── HTML helpers, matching the Tiptap rich-text editor's output shape ──────
const p  = (text) => `<p>${text}</p>`;
const h2 = (text) => `<h2><strong>${text}</strong></h2>`;
const ul = (items) => `<ul>${items.map((i) => `<li><p>${i}</p></li>`).join("")}</ul>`;

function buildIntroBody(d) {
  return [
    p(d.p1), p(d.p2),
    h2(d.h2_1), p(d.p3), p(d.p4), p(d.p5),
    h2(d.h2_2), p(d.leadIn1), ul(d.list1), p(d.closing1),
    h2(d.h2_3), p(d.leadIn2), ul(d.list2), p(d.closing2),
    h2(d.h2_4), p(d.p6), p(d.p7),
  ].join("");
}

function slugify(city) {
  return city.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// ── Content, transcribed from the user's supplied copy ─────────────────────
const RAW = [
  {
    city: "British Columbia",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving British Columbia since 1992. Trusted help with PR, work permits, study permits & sponsorship.",
    p1: "Looking for a trusted Immigration Consultant in British Columbia? ZF Canada Immigration Consultants provides reliable Canadian immigration services for individuals, families, international students, skilled workers, and business owners across Vancouver, Surrey, Burnaby, Richmond, Coquitlam, Langley, Delta, Abbotsford, Chilliwack, Maple Ridge, New Westminster, North Vancouver, West Vancouver, Port Coquitlam, Port Moody, White Rock, Nanaimo, Victoria, Kelowna, Kamloops, Prince George, Penticton, Vernon, and Campbell River. Under the leadership of licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest guidance, personalized strategies, and dependable support.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to guiding clients throughout Vancouver, Surrey, Burnaby, Richmond, Coquitlam, Langley, Delta, Abbotsford, Chilliwack, Maple Ridge, New Westminster, North Vancouver, West Vancouver, Port Coquitlam, Port Moody, White Rock, Nanaimo, Victoria, Kelowna, Kamloops, Prince George, Penticton, Vernon, and Campbell River through every stage of their Canadian immigration journey. Wherever you are located in British Columbia, our experienced immigration consultants provide trusted advice, personalized solutions, and professional support to help you achieve your Canadian immigration goals with confidence and clarity.",
    h2_1: "Trusted Immigration Consultant Serving British Columbia",
    p3: "British Columbia is one of Canada&rsquo;s most desirable provinces, offering a thriving economy, diverse employment opportunities, world-renowned educational institutions, and an exceptional quality of life. From bustling metropolitan centres to welcoming communities, the province attracts thousands of newcomers every year who wish to study, work, invest, or settle permanently in Canada.",
    p4: "Navigating Canada&rsquo;s immigration system can be complex, with multiple programs and eligibility requirements to consider. At ZF Canada Immigration Consultants, we carefully assess your qualifications, immigration history, career objectives, and personal circumstances before recommending the immigration pathway that best aligns with your goals.",
    p5: "Our team provides clear, practical advice, assists with preparing accurate documentation, and supports you throughout the entire application process. From your initial consultation to the submission of your application, we focus on making your immigration experience efficient, transparent, and stress-free.",
    h2_2: "Personalized Immigration Services for British Columbia",
    leadIn1: "Every immigration case is unique, which is why we develop customized immigration strategies based on your specific needs and long-term objectives. Our comprehensive immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Provincial Nominee Programs (PNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our consultants stay updated with the latest Canadian immigration regulations and program changes, ensuring you receive accurate advice and professional representation throughout your application.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can significantly improve your immigration experience. Clients across British Columbia choose ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "Trusted immigration experience since 1992", "Tailored immigration strategies for every client", "Honest and transparent communication", "Assistance with both simple and complex immigration cases", "Support for applicants inside and outside Canada", "End-to-end guidance from consultation to final application submission"],
    closing2: "Our commitment is to simplify the immigration process while providing dependable support and personalized service every step of the way.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are planning to start your Canadian immigration journey or need professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our knowledgeable team offers personalized immigration advice and practical solutions designed around your individual circumstances and future aspirations.",
    p7: "Contact us today to schedule a consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence that comes from having experienced immigration professionals by your side.",
  },
  {
    city: "Alberta",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Alberta since 1992. Trusted help with PR, work permits, study permits, and sponsorship.",
    p1: "Looking for a reliable Immigration Consultant in Alberta? ZF Canada Immigration Consultants provides trusted Canadian immigration services for individuals, families, students, skilled professionals, and business owners across Calgary, Edmonton, Red Deer, Lethbridge, Medicine Hat, Airdrie, St. Albert, Sherwood Park, Grande Prairie, Fort McMurray, Spruce Grove, Leduc, Okotoks, and Cochrane. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been assisting clients with their Canadian immigration goals since 1992 through professional guidance, transparent advice, and tailored immigration solutions.",
    p2: "Whether you are planning to apply for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to helping clients throughout Alberta confidently navigate every stage of the Canadian immigration process. No matter where you are located in Calgary, Edmonton, Red Deer, Lethbridge, Medicine Hat, Airdrie, St. Albert, Sherwood Park, Grande Prairie, Fort McMurray, Spruce Grove, Leduc, Okotoks, or Cochrane, our team is here to provide trusted immigration advice and dependable support.",
    h2_1: "Professional Immigration Services in Alberta",
    p3: "Alberta is one of Canada&rsquo;s most sought-after provinces, known for its thriving economy, world-class universities, breathtaking natural landscapes, and excellent quality of life. With growing opportunities in technology, healthcare, construction, tourism, and skilled trades, the province attracts newcomers from around the world who are looking to build a successful future in Canada.",
    p4: "However, Canadian immigration policies can be complex, and selecting the right immigration pathway requires careful planning. At ZF Canada Immigration Consultants, we take the time to understand your background, qualifications, immigration history, career goals, and personal circumstances before recommending the most suitable immigration option.",
    p5: "Our team provides clear guidance throughout the entire process, ensuring your application is complete, accurate, and submitted with confidence. From your initial consultation to the final decision, we are dedicated to making your immigration journey as smooth and stress-free as possible.",
    h2_2: "Personalized Immigration Solutions for Alberta",
    leadIn1: "Every immigration case is unique. That&rsquo;s why we create customized strategies designed to improve your chances of success. Our consultants provide professional support for a wide range of Canadian immigration programs, including:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Provincial Nominee Programs (PNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "We stay informed about the latest immigration policies and program updates to provide practical advice based on current Canadian immigration regulations.",
    h2_3: "Why Choose ZF Canada Immigration Consultants?",
    leadIn2: "Thousands of clients have trusted ZF Canada with their immigration journey because we are committed to professionalism, transparency, and client-focused service. Our advantages include:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than three decades of immigration experience since 1992", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication", "Support for both simple and complex immigration cases", "Assistance for applicants inside and outside Canada", "End-to-end guidance from consultation to application submission"],
    closing2: "Our priority is to simplify the immigration process while providing dependable support at every stage.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "If you&rsquo;re planning to study, work, live, or settle permanently in Canada, ZF Canada Immigration Consultants is ready to help. Our experienced team offers personalized immigration advice and practical solutions based on your unique situation and long-term goals.",
    p7: "Contact us today to schedule your consultation and take the next step toward achieving your Canadian immigration dreams with confidence and trusted professional guidance.",
  },
  {
    city: "Saskatchewan",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Saskatchewan since 1992. Trusted help with PR, SINP, work permits, and study permits.",
    p1: "Looking for a trusted Immigration Consultant in Saskatchewan? ZF Canada Immigration Consultants provides reliable Canadian immigration services for individuals, families, international students, skilled workers, and business owners across Saskatoon, Regina, Prince Albert, Moose Jaw, Swift Current, Yorkton, North Battleford, and Estevan. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized support, and dependable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to guiding clients throughout Saskatoon, Regina, Prince Albert, Moose Jaw, Swift Current, Yorkton, North Battleford, and Estevan through every stage of their Canadian immigration journey. Wherever you are located in Saskatchewan, our experienced immigration consultants provide trusted advice, personalized solutions, and professional support to help you achieve your Canadian immigration goals with confidence and peace of mind.",
    h2_1: "Trusted Immigration Consultant Serving Saskatchewan",
    p3: "Saskatchewan is one of Canada&rsquo;s fastest-growing provinces, offering a strong economy, expanding employment opportunities, affordable living, and welcoming communities. Known for its thriving agriculture, mining, healthcare, manufacturing, and technology sectors, Saskatchewan continues to attract newcomers seeking to study, work, invest, and build a successful future in Canada.",
    p4: "With numerous Canadian immigration pathways available, choosing the right program can be challenging without professional guidance. At ZF Canada Immigration Consultants, we carefully assess your qualifications, immigration history, career aspirations, and personal circumstances before recommending the immigration option that best suits your goals.",
    p5: "Our consultants provide clear, practical advice, help prepare complete and accurate documentation, and support you throughout every stage of the application process. From your first consultation to the final submission of your application, we are committed to making your immigration experience transparent, efficient, and stress-free.",
    h2_2: "Personalized Immigration Services for Saskatchewan",
    leadIn1: "Every applicant has unique goals and circumstances, which is why we offer customized immigration solutions designed to maximize your chances of success. Our immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Saskatchewan Immigrant Nominee Program (SINP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our team stays current with the latest Canadian immigration policies and program updates, ensuring you receive accurate advice and trusted representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can make a significant difference in the success of your application. Clients throughout Saskatchewan choose ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "Over 30 years of immigration experience since 1992", "Personalized immigration strategies tailored to your needs", "Honest, transparent communication at every stage", "Comprehensive guidance from consultation to final application submission", "Assistance with both routine and complex immigration cases", "Support for applicants inside and outside Canada"],
    closing2: "Our goal is to simplify the immigration process while providing reliable support and professional service from start to finish.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are preparing to begin your Canadian immigration journey or need expert assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our knowledgeable team provides personalized immigration advice and practical solutions based on your unique circumstances and long-term goals.",
    p7: "Contact us today to schedule a consultation and take the next step toward studying, working, living, or permanently settling in Canada with the support of experienced immigration professionals.",
  },
  {
    city: "Manitoba",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Manitoba since 1992. Trusted help with PR, MPNP, work permits, and study permits.",
    p1: "Looking for a reliable Immigration Consultant in Manitoba? ZF Canada Immigration Consultants offers professional Canadian immigration services for individuals, families, international students, skilled professionals, and business owners across Winnipeg, Brandon, Steinbach, Thompson, Portage la Prairie, Selkirk, and Winkler. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been providing trusted immigration guidance since 1992, helping clients achieve their Canadian immigration goals through honest advice, personalized solutions, and dependable support.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or need assistance with a refused application, we are dedicated to guiding clients throughout Winnipeg, Brandon, Steinbach, Thompson, Portage la Prairie, Selkirk, and Winkler through every step of the Canadian immigration process. Wherever you are located in Manitoba, our experienced immigration consultants provide trusted advice, personalized immigration solutions, and dependable support to help you achieve your Canadian immigration goals with confidence and clarity.",
    h2_1: "Trusted Immigration Consultant Serving Manitoba",
    p3: "Manitoba is a welcoming Canadian province known for its diverse economy, affordable cost of living, growing job market, and excellent educational opportunities. With thriving industries such as agriculture, manufacturing, transportation, healthcare, technology, and skilled trades, Manitoba continues to attract newcomers looking to build successful careers and establish a new life in Canada.",
    p4: "Canada offers several immigration pathways, and choosing the right one can be overwhelming without experienced professional guidance. At ZF Canada Immigration Consultants, we carefully review your qualifications, work experience, immigration history, and long-term objectives before recommending the immigration pathway best suited to your situation.",
    p5: "Our team provides straightforward advice, helps prepare accurate and complete documentation, and offers continuous support throughout the application process. From your initial consultation to the final submission, we strive to make your immigration journey smooth, transparent, and stress-free.",
    h2_2: "Personalized Immigration Services for Manitoba",
    leadIn1: "Every client has unique immigration goals, which is why we create tailored strategies designed to improve your chances of success. Our immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Manitoba Provincial Nominee Program (MPNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our consultants stay informed about the latest Canadian immigration laws, policy updates, and program requirements, ensuring you receive accurate advice and professional representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can have a significant impact on the success of your application. Clients across Manitoba trust ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of immigration experience since 1992", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "Complete guidance from your first consultation to final application submission"],
    closing2: "Our commitment is to simplify the immigration process while providing reliable support and exceptional service at every stage.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are planning to start your Canadian immigration journey or require professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team offers personalized immigration advice and practical solutions tailored to your individual circumstances and future goals.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals by your side.",
  },
  {
    city: "Quebec",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Quebec since 1992. Trusted help with PR, work permits, study permits, and sponsorship.",
    p1: "Looking for a trusted Immigration Consultant in Quebec? ZF Canada Immigration Consultants provides professional Canadian immigration services for individuals, families, international students, skilled workers, and business owners across Montreal, Laval, Longueuil, Quebec City, Gatineau, Sherbrooke, Trois-Rivi&egrave;res, Drummondville, Saint-Jean-sur-Richelieu, Repentigny, Brossard, Terrebonne, Blainville, Granby, and Saint-J&eacute;r&ocirc;me. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients navigate the Canadian immigration process since 1992 by offering honest advice, personalized guidance, and reliable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or need assistance with a refused application, we are committed to supporting clients throughout Montreal, Laval, Longueuil, Quebec City, Gatineau, Sherbrooke, Trois-Rivi&egrave;res, Drummondville, Saint-Jean-sur-Richelieu, Repentigny, Brossard, Terrebonne, Blainville, Granby, and Saint-J&eacute;r&ocirc;me at every stage of their Canadian immigration journey. Wherever you are located in Quebec, our experienced immigration consultants provide trusted advice, personalized immigration solutions, and dependable support to help you achieve your Canadian immigration goals with confidence and peace of mind.",
    h2_1: "Trusted Immigration Consultant Serving Quebec",
    p3: "Quebec is one of Canada&rsquo;s most distinctive provinces, celebrated for its vibrant culture, thriving economy, internationally recognized educational institutions, and excellent quality of life. With strong opportunities across industries such as technology, aerospace, healthcare, manufacturing, finance, and skilled trades, Quebec attracts newcomers from around the world who are looking to study, work, invest, or settle permanently in Canada.",
    p4: "Because Quebec has its own immigration programs and selection requirements alongside federal immigration pathways, choosing the right option can be complex. At ZF Canada Immigration Consultants, we carefully assess your qualifications, work experience, immigration background, and long-term goals before recommending the immigration pathway that best aligns with your circumstances.",
    p5: "Our consultants provide practical guidance, assist with preparing complete and accurate documentation, and support you throughout the entire application process. From your initial consultation to your final application submission, we are dedicated to making your immigration experience straightforward, transparent, and stress-free.",
    h2_2: "Personalized Immigration Services for Quebec",
    leadIn1: "Every client has unique immigration goals, which is why we create tailored strategies designed to improve your chances of success. Our immigration services include:",
    // Source text said "Quebec Provincial Nominee Program (MPNP)" — MPNP is Manitoba's
    // program code, not Quebec's, and Quebec doesn't run a federal PNP at all (it
    // selects immigrants under its own separate system). Using a safe generic label
    // here instead of repeating that mismatched acronym — flagged to Sahil separately.
    list1: ["Permanent Residency (PR)", "Express Entry", "Quebec Immigration Programs", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our consultants stay informed about the latest Canadian immigration laws, policy updates, and program requirements, ensuring you receive accurate advice and professional representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can have a significant impact on the success of your application. Clients across Quebec trust ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of immigration experience since 1992", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "Complete guidance from your first consultation to final application submission"],
    closing2: "Our commitment is to simplify the immigration process while providing reliable support and exceptional service at every stage.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are planning to start your Canadian immigration journey or require professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team offers personalized immigration advice and practical solutions tailored to your individual circumstances and future goals.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals by your side.",
  },
  {
    city: "Nova Scotia",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Nova Scotia since 1992. Trusted help with PR, NSNP, work permits, and study permits.",
    p1: "Looking for a reliable Immigration Consultant in Nova Scotia? ZF Canada Immigration Consultants offers trusted Canadian immigration services for individuals, families, international students, skilled professionals, and business owners across Halifax, Dartmouth, Sydney, Truro, New Glasgow, and Bridgewater. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized solutions, and dedicated support.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or need assistance with a refused application, we are committed to guiding clients throughout Halifax, Dartmouth, Sydney, Truro, New Glasgow, and Bridgewater through every stage of the Canadian immigration process with professionalism, transparency, and confidence. Wherever you are located in Nova Scotia, our experienced immigration consultants provide trusted advice, personalized immigration solutions, and dependable support to help you achieve your Canadian immigration goals.",
    h2_1: "Trusted Immigration Consultant Serving Nova Scotia",
    p3: "Nova Scotia is a welcoming Atlantic province known for its growing economy, coastal lifestyle, excellent educational institutions, and expanding employment opportunities. With strong industries in healthcare, information technology, ocean sciences, manufacturing, tourism, and skilled trades, the province continues to attract newcomers seeking to build rewarding careers and enjoy a high quality of life in Canada.",
    p4: "Navigating Canada&rsquo;s immigration system can be challenging, especially with multiple provincial and federal immigration pathways available. At ZF Canada Immigration Consultants, we carefully evaluate your qualifications, work experience, immigration history, and future goals before recommending the immigration program that best fits your individual circumstances.",
    p5: "Our team provides clear and practical guidance, assists with preparing complete and accurate documentation, and supports you throughout every stage of the application process. From your first consultation to the final submission of your application, we are committed to making your immigration journey simple, transparent, and stress-free.",
    h2_2: "Personalized Immigration Services for Nova Scotia",
    leadIn1: "Every immigration application is unique, which is why we develop customized strategies based on your personal circumstances and long-term objectives. Our comprehensive immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Nova Scotia Nominee Program (NSNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our consultants remain up to date with the latest Canadian immigration regulations and Nova Scotia immigration programs, ensuring you receive accurate advice and trusted professional representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can greatly influence the success of your application. Clients throughout Nova Scotia choose ZF Canada Immigration Consultants because we offer:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of Canadian immigration experience", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both routine and complex immigration matters", "Support for applicants both inside and outside Canada", "End-to-end guidance from consultation to final application submission"],
    closing2: "Our commitment is to simplify the immigration process while delivering dependable support and exceptional client service from start to finish.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are beginning your Canadian immigration journey or seeking professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our knowledgeable team provides personalized immigration advice and practical solutions designed around your unique circumstances and future goals.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the support of experienced immigration professionals who are committed to your success.",
  },
  {
    city: "New Brunswick",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving New Brunswick since 1992. Trusted help with PR, NBPNP, work permits, and study permits.",
    p1: "Looking for a trusted Immigration Consultant in New Brunswick? ZF Canada Immigration Consultants provides reliable Canadian immigration services for individuals, families, international students, skilled workers, and business owners across Moncton, Saint John, Fredericton, Bathurst, Edmundston, and Miramichi. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized guidance, and dependable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to supporting clients throughout Moncton, Saint John, Fredericton, Bathurst, Edmundston, and Miramichi at every stage of their Canadian immigration journey. Wherever you are located in New Brunswick, our experienced immigration consultants provide trusted advice, personalized immigration solutions, and professional support to help you achieve your Canadian immigration goals with confidence and clarity.",
    h2_1: "Trusted Immigration Consultant Serving New Brunswick",
    p3: "New Brunswick is a vibrant Atlantic province known for its welcoming communities, growing economy, affordable lifestyle, and excellent educational opportunities. With expanding industries in healthcare, information technology, manufacturing, transportation, forestry, and skilled trades, the province continues to attract newcomers who are looking to study, work, invest, and build a successful future in Canada.",
    p4: "Canada offers a variety of immigration pathways, and selecting the right one can be challenging without experienced professional guidance. At ZF Canada Immigration Consultants, we carefully evaluate your qualifications, work experience, immigration background, and long-term goals before recommending the immigration program that best suits your individual circumstances.",
    p5: "Our consultants provide practical advice, assist with preparing complete and accurate documentation, and support you throughout every stage of the application process. From your initial consultation to the final submission of your application, we are dedicated to making your immigration experience transparent, efficient, and stress-free.",
    h2_2: "Personalized Immigration Services for New Brunswick",
    leadIn1: "Every applicant has unique goals and circumstances, which is why we develop customized immigration strategies designed to maximize your chances of success. Our services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "New Brunswick Provincial Nominee Program (NBPNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our team stays informed about the latest Canadian immigration policies and New Brunswick immigration programs, ensuring you receive accurate guidance and trusted representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can make a significant difference in the success of your application. Clients across New Brunswick choose ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of Canadian immigration experience", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "Complete guidance from consultation to final application submission"],
    closing2: "Our goal is to simplify the immigration process while delivering reliable support and exceptional service every step of the way.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are preparing to begin your Canadian immigration journey or require professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team offers personalized immigration advice and practical solutions tailored to your unique circumstances and future aspirations.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals by your side.",
  },
  {
    city: "Newfoundland and Labrador",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Newfoundland and Labrador since 1992. Trusted help with PR, work permits, and study permits.",
    p1: "Looking for a trusted Immigration Consultant in Newfoundland and Labrador? ZF Canada Immigration Consultants provides professional Canadian immigration services for individuals, families, international students, skilled workers, and business owners across St. John&rsquo;s, Mount Pearl, Corner Brook, and Gander. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 by delivering honest advice, personalized guidance, and dependable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or need assistance with a refused application, we are committed to guiding clients throughout St. John&rsquo;s, Mount Pearl, Corner Brook, and Gander through every stage of their Canadian immigration journey. Wherever you are located in Newfoundland and Labrador, our experienced immigration consultants provide trusted advice, personalized immigration solutions, and professional support to help you achieve your Canadian immigration goals with confidence and peace of mind.",
    h2_1: "Trusted Immigration Consultant Serving Newfoundland and Labrador",
    p3: "Newfoundland and Labrador is Canada&rsquo;s easternmost province, known for its welcoming communities, natural beauty, growing economy, and excellent quality of life. The province offers promising opportunities across industries such as healthcare, fisheries, energy, mining, construction, tourism, and skilled trades, making it an attractive destination for newcomers looking to study, work, invest, or settle permanently in Canada.",
    p4: "With several federal and provincial immigration pathways available, selecting the right program can be challenging without experienced professional guidance. At ZF Canada Immigration Consultants, we carefully evaluate your qualifications, work experience, immigration background, and future goals before recommending the immigration pathway best suited to your individual circumstances.",
    p5: "Our consultants provide practical advice, assist with preparing complete and accurate documentation, and support you throughout every stage of the application process. From your initial consultation to the final submission of your application, we are dedicated to making your immigration experience simple, transparent, and stress-free.",
    h2_2: "Personalized Immigration Services for Newfoundland and Labrador",
    leadIn1: "Every immigration journey is unique, which is why we create customized immigration strategies tailored to your specific goals and eligibility. Our comprehensive immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Newfoundland and Labrador Provincial Nominee Program (NLPNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our team stays current with the latest Canadian immigration regulations and Newfoundland and Labrador immigration programs, ensuring you receive accurate advice and trusted professional representation throughout your application process.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can significantly improve your immigration experience. Clients throughout Newfoundland and Labrador trust ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of Canadian immigration experience", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "Complete guidance from your initial consultation to final application submission"],
    closing2: "Our mission is to simplify the Canadian immigration process while providing dependable support and exceptional client service every step of the way.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are planning to begin your Canadian immigration journey or require expert assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team provides personalized immigration advice and practical solutions designed around your unique circumstances and long-term aspirations.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals by your side.",
  },
  {
    city: "Prince Edward Island",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Prince Edward Island since 1992. Trusted help with PR, work permits, and study permits.",
    p1: "Looking for a trusted Immigration Consultant in Prince Edward Island? ZF Canada Immigration Consultants provides professional Canadian immigration services for individuals, families, international students, skilled workers, and business owners. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized guidance, and reliable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to supporting you throughout every stage of your Canadian immigration journey with confidence and clarity.",
    h2_1: "Trusted Immigration Consultant Serving Prince Edward Island",
    p3: "Prince Edward Island is Canada&rsquo;s smallest province, renowned for its welcoming communities, high quality of life, growing economy, and strong employment opportunities. The province offers excellent prospects in agriculture, tourism, healthcare, manufacturing, fisheries, and skilled trades, making it an attractive destination for newcomers seeking to study, work, invest, or settle permanently in Canada.",
    p4: "With a variety of federal and provincial immigration pathways available, choosing the right program can be challenging without experienced professional guidance. At ZF Canada Immigration Consultants, we carefully assess your qualifications, work experience, immigration history, and future aspirations before recommending the immigration pathway that best matches your individual goals.",
    p5: "Our consultants provide practical advice, assist with preparing complete and accurate documentation, and offer ongoing support throughout the application process. From your initial consultation to your final application submission, we are committed to making your immigration experience straightforward, transparent, and stress-free.",
    h2_2: "Personalized Immigration Services for Prince Edward Island",
    leadIn1: "Every immigration journey is unique, which is why we develop customized immigration strategies designed to maximize your chances of success. Our comprehensive immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Prince Edward Island Provincial Nominee Program (PEI PNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our team stays updated with the latest Canadian immigration regulations and Prince Edward Island immigration programs, ensuring you receive accurate advice and trusted professional representation throughout your immigration process.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can make a significant difference in the success of your application. Clients throughout Prince Edward Island choose ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of Canadian immigration experience", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "Comprehensive guidance from consultation to final application submission"],
    closing2: "Our commitment is to simplify the immigration process while providing dependable support and exceptional client service every step of the way.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are preparing to begin your Canadian immigration journey or require expert assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team offers personalized immigration advice and practical solutions based on your unique circumstances and long-term goals.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals guiding your journey.",
  },
  {
    city: "Northwest Territories",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving the Northwest Territories since 1992. Trusted help with PR, work permits, and study permits.",
    p1: "Looking for a trusted Immigration Consultant in Northwest Territories? ZF Canada Immigration Consultants provides professional Canadian immigration services for individuals, families, international students, skilled workers, and business owners. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized guidance, and dependable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to guiding you through every stage of your Canadian immigration journey with confidence and clarity.",
    h2_1: "Trusted Immigration Consultant Serving Northwest Territories",
    p3: "The Northwest Territories offers a unique combination of career opportunities, natural beauty, and welcoming communities. With growing demand for skilled workers across industries such as mining, construction, healthcare, transportation, public services, and tourism, the territory continues to attract newcomers who are looking to build rewarding careers and establish a future in Canada.",
    p4: "Navigating Canada&rsquo;s immigration system can be complex, particularly when provincial and territorial immigration pathways have specific eligibility requirements. At ZF Canada Immigration Consultants, we carefully evaluate your qualifications, work experience, immigration history, and long-term goals before recommending the immigration pathway that best aligns with your circumstances.",
    p5: "Our consultants provide practical guidance, assist with preparing complete and accurate documentation, and support you throughout every stage of the application process. From your first consultation to your final application submission, we are dedicated to making your immigration experience transparent, efficient, and stress-free.",
    h2_2: "Personalized Immigration Services for Northwest Territories",
    leadIn1: "Every immigration case is unique, which is why we create customized immigration strategies designed to maximize your chances of success. Our comprehensive immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Northwest Territories Nominee Program (NTNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our team stays up to date with the latest Canadian immigration regulations and Northwest Territories immigration programs, ensuring you receive accurate advice and trusted professional representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can make a significant difference in the success of your application. Clients across the Northwest Territories choose ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of Canadian immigration experience", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "End-to-end guidance from consultation to final application submission"],
    closing2: "Our mission is to simplify the immigration process while delivering dependable support and exceptional client service at every stage.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are planning to begin your Canadian immigration journey or require professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team offers personalized immigration advice and practical solutions tailored to your unique circumstances and future goals.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals by your side.",
  },
  {
    city: "Yukon",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Yukon since 1992. Trusted help with PR, YNP, work permits, and study permits.",
    p1: "Looking for a trusted Immigration Consultant in Yukon? ZF Canada Immigration Consultants provides professional Canadian immigration services for individuals, families, international students, skilled workers, and business owners across Whitehorse and Dawson City. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized guidance, and dependable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to supporting clients throughout Whitehorse and Dawson City at every stage of their Canadian immigration journey. No matter where you are located in Yukon, our experienced immigration consultants provide trusted advice, tailored solutions, and professional support to help you achieve your Canadian immigration goals with confidence and clarity.",
    h2_1: "Trusted Immigration Consultant Serving Yukon",
    p3: "Yukon is a vibrant northern territory known for its breathtaking landscapes, welcoming communities, strong economy, and excellent quality of life. With growing opportunities in mining, tourism, healthcare, construction, transportation, government services, and skilled trades, Yukon continues to attract newcomers seeking to work, study, invest, and build a successful future in Canada.",
    p4: "Choosing the right Canadian immigration pathway can be challenging without professional guidance. At ZF Canada Immigration Consultants, we carefully assess your qualifications, work experience, immigration history, and long-term goals before recommending the immigration program that best matches your individual circumstances.",
    p5: "Our consultants provide clear and practical advice, assist with preparing complete and accurate documentation, and support you throughout every stage of the application process. From your first consultation to the final submission of your application, we are committed to making your immigration experience transparent, efficient, and stress-free.",
    h2_2: "Personalized Immigration Services for Yukon",
    leadIn1: "Every immigration journey is unique, which is why we develop customized immigration strategies tailored to your personal goals and eligibility. Our comprehensive immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Yukon Nominee Program (YNP)", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our team stays informed about the latest Canadian immigration regulations and Yukon immigration programs, ensuring you receive accurate advice and trusted professional representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can make a significant difference in the success of your application. Clients across Yukon trust ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of Canadian immigration experience", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "End-to-end guidance from consultation to final application submission"],
    closing2: "Our commitment is to simplify the immigration process while delivering dependable support and exceptional client service from start to finish.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are preparing to begin your Canadian immigration journey or require professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team provides personalized immigration advice and practical solutions designed around your unique circumstances and long-term goals.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals supporting you every step of the way.",
  },
  {
    city: "Nunavut",
    metaDescription: "Licensed RCIC-IRB immigration consultants serving Nunavut since 1992. Trusted help with PR, work permits, and study permits.",
    p1: "Looking for a trusted Immigration Consultant in Nunavut? ZF Canada Immigration Consultants provides professional Canadian immigration services for individuals, families, international students, skilled workers, and business owners across Iqaluit, Rankin Inlet, and Cambridge Bay. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized guidance, and dependable immigration solutions.",
    p2: "Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or require assistance with a refused application, we are committed to supporting clients throughout Iqaluit, Rankin Inlet, and Cambridge Bay at every stage of their Canadian immigration journey. No matter where you are located in Nunavut, our experienced immigration consultants provide trusted advice, personalized solutions, and professional support to help you achieve your immigration goals with confidence and clarity.",
    h2_1: "Trusted Immigration Consultant Serving Nunavut",
    p3: "Nunavut is Canada&rsquo;s largest and northernmost territory, offering unique opportunities for individuals seeking a peaceful lifestyle, growing employment prospects, and close-knit communities. The territory continues to develop across sectors such as public administration, healthcare, education, construction, mining, transportation, and skilled trades, making it an attractive destination for newcomers looking to build a future in Canada.",
    p4: "Understanding Canada&rsquo;s immigration system can be challenging, especially when choosing the most suitable pathway for your circumstances. At ZF Canada Immigration Consultants, we carefully evaluate your qualifications, work experience, immigration history, and future goals before recommending the immigration program that best aligns with your needs.",
    p5: "Our consultants provide practical advice, help prepare complete and accurate documentation, and offer dedicated support throughout the entire application process. From your initial consultation to the final submission of your application, we strive to make your immigration journey transparent, efficient, and stress-free.",
    h2_2: "Personalized Immigration Services for Nunavut",
    leadIn1: "Every immigration application is unique, which is why we develop customized immigration strategies tailored to your individual circumstances and long-term objectives. Our comprehensive immigration services include:",
    list1: ["Permanent Residency (PR)", "Express Entry", "Federal and Territorial Immigration Pathways", "Study Permits", "Work Permits", "Family Sponsorship", "Visitor Visas", "Canadian Citizenship", "Refused or Returned Applications", "Business and Investor Immigration"],
    closing1: "Our team stays current with the latest Canadian immigration regulations and policy updates, ensuring you receive accurate advice and trusted professional representation throughout your immigration journey.",
    h2_3: "Why Choose ZF Canada?",
    leadIn2: "Choosing the right immigration consultant can make a significant difference in the success of your application. Clients across Nunavut trust ZF Canada Immigration Consultants because we provide:",
    list2: ["Licensed RCIC-IRB immigration representation", "More than 30 years of Canadian immigration experience", "Personalized immigration strategies tailored to your goals", "Honest and transparent communication throughout your case", "Assistance with both straightforward and complex immigration matters", "Support for applicants inside and outside Canada", "Complete guidance from consultation to final application submission"],
    closing2: "Our commitment is to simplify the immigration process while delivering reliable support and exceptional service at every stage.",
    h2_4: "Book Your Immigration Consultation Today",
    p6: "Whether you are planning to begin your Canadian immigration journey or require professional assistance with an existing application, ZF Canada Immigration Consultants is here to help. Our experienced team provides personalized immigration advice and practical solutions designed around your unique circumstances and future aspirations.",
    p7: "Contact us today to schedule your consultation and take the next step toward studying, working, living, or permanently settling in Canada with the confidence of having experienced immigration professionals by your side.",
  },
];

// ── Assemble full Location documents ────────────────────────────────────────
function buildLocationDoc(d, now) {
  const city = d.city;
  const heroHeading = `Immigration Consultant ${city}`;
  const withSuffix = `${heroHeading} - ZF Canada`;
  const metaTitle = withSuffix.length <= 60 ? withSuffix : heroHeading;

  let metaDescription = d.metaDescription;
  if (metaDescription.length > 160) {
    const cut = metaDescription.slice(0, 157);
    metaDescription = `${cut.slice(0, cut.lastIndexOf(" "))}...`;
  }

  const seo = {
    metaTitle,
    metaDescription,
    canonicalUrl: "",
    keywords: [],
    ogTitle: "",
    ogDescription: "",
    ogImage: null,
    noindex: false,
    nofollow: false,
  };

  let seoScore = 100;
  if (!seo.metaTitle) seoScore -= 20;
  if (!seo.metaDescription) seoScore -= 20;
  if (!seo.ogImage) seoScore -= 15;
  const introBody = buildIntroBody(d);
  if (!introBody || introBody.replace(/<[^>]*>/g, "").trim().length < 200) seoScore -= 15;
  if (seo.metaTitle && seo.metaTitle.length > 60) seoScore -= 5;
  if (seo.metaDescription && seo.metaDescription.length > 160) seoScore -= 5;
  if (seo.noindex) seoScore -= 15;
  seoScore = Math.max(0, seoScore);

  return {
    id: "loc-" + Math.random().toString(36).slice(2, 10),
    slug: slugify(city),
    city,
    regionLabel: `${city}, Canada`,
    status: "published",
    heroHeading,
    introBody,
    mapQuery: `${city}, Canada`,
    faqHeading: "Frequently Asked Questions",
    faqs: [],
    relatedServiceSlugs: ["sponsorship", "permanent-residency", "temporary-residence", "refused-applications"],
    seoScore,
    seo,
    createdAt: now,
    updatedAt: now,
    publishedAt: now,
  };
}

// ── Run ──────────────────────────────────────────────────────────────────
const client = new MongoClient(uri);
await client.connect();
const db = client.db();
const col = db.collection("locations");

const now = new Date().toISOString();
const existingCities = new Set((await col.find({}, { projection: { city: 1 } }).toArray()).map((d) => d.city.toLowerCase()));

let inserted = 0, skipped = 0;
for (const raw of RAW) {
  if (existingCities.has(raw.city.toLowerCase())) {
    console.log(`SKIP (already exists): ${raw.city}`);
    skipped++;
    continue;
  }
  const doc = buildLocationDoc(raw, now);
  const titleLen = doc.seo.metaTitle.length;
  const descLen = doc.seo.metaDescription.length;
  console.log(`INSERT: ${doc.city} -> /${doc.slug}  [metaTitle ${titleLen}ch, metaDescription ${descLen}ch, seoScore ${doc.seoScore}]`);
  await col.insertOne(doc);
  inserted++;
}

console.log(`\nDone. Inserted ${inserted}, skipped ${skipped}.`);
const total = await col.countDocuments();
console.log("New total location count:", total);

await client.close();
