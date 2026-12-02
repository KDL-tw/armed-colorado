/**
 * National Landmark 2A Cases — static reference data for the
 * "National Landmark 2A Cases" section of /litigation.
 *
 * Facts verified against official SCOTUS docket pages and opinion PDFs
 * (supremecourt.gov) and, for the three oldest cases, the official
 * U.S. Reports PDFs hosted by the Library of Congress (supremecourt.gov
 * does not host opinion PDFs for those terms). Each entry carries a
 * source comment recording where its dates/parties were confirmed.
 *
 * Ordered chronologically by majority-opinion release date; the single
 * pending case is last.
 */

export type NationalCaseStatus =
  | "DECIDED"
  | "ACTIVE"
  | "WRIT GRANTED"
  | "WRIT DENIED"
  | "SCHEDULED FOR CONFERENCE"
  | "SCHEDULED FOR ARGUMENT";

export type NationalCase = {
  /** Stable list key (not user-facing) */
  id: string;
  /** Official case name, exactly as captioned at the Supreme Court */
  title: string;
  /** Official SCOTUS case number + term, e.g. "No. 22-976, October Term 2023" */
  caseNumber: string;
  /** Original complaint/indictment filing date (lower court), or null if unrecoverable */
  filed: string | null;
  /** Majority-opinion release date, or null for pending cases */
  decided: string | null;
  /** Oral-argument date for pending cases */
  argumentDate?: string;
  /** Official majority-opinion PDF (supremecourt.gov; LOC U.S. Reports for the 1939/2008/2010 cases); docket page for pending cases */
  opinionUrl: string;
  /** Official docket page */
  docketUrl: string;
  /** "Petitioners: …" display line (official caption) */
  petitioners: string;
  /** "Respondents: …" display line (official caption) */
  respondents: string;
  /** The question the case presents — rendered on its own line, after the respondents */
  question: string;
  status: NationalCaseStatus;
  /** 4–5 sentences: brief history and final ruling (see plan rubric); the question is a separate field */
  summary: string;
  /** Optional note (renamed case, consolidation) — renders as an amber callout */
  note?: string;
};

export const NATIONAL_CASES: NationalCase[] = [
  // source: https://tile.loc.gov/storage-services/service/ll/usrep/usrep307/usrep307174/usrep307174.pdf (caption, "Decided May 15, 1939", syllabus, per curiam) · https://law.justia.com/cases/federal/district-courts/FSupp/26/1002/2593592/ (26 F. Supp. 1002, demurrer sustained) · arrest date: https://encyclopediaofarkansas.net/entries/united-states-v-miller-et-al-4742/ (indictment filing day unrecoverable — year-level fallback per plan)
  {
    id: "us-v-miller",
    title: "United States v. Miller",
    caseNumber: "No. 696, October Term 1938",
    filed: "1938 (arrested April 18, 1938)",
    decided: "May 15, 1939",
    opinionUrl:
      "https://tile.loc.gov/storage-services/service/ll/usrep/usrep307/usrep307174/usrep307174.pdf",
    docketUrl:
      "https://tile.loc.gov/storage-services/service/ll/usrep/usrep307/usrep307174/usrep307174.pdf", // no SCOTUS docket page exists for the 1938 term — links the official opinion (same as opinionUrl)
    petitioners: "Petitioner: United States",
    respondents: "Respondents: Jack Miller and Frank Layton",
    question:
      "Whether the National Firearms Act's requirement to register short-barreled shotguns violated the Second Amendment.",
    status: "DECIDED",
    summary:
      "In April 1938, two men were arrested in Benton County, Arkansas while transporting an unregistered sawed-off shotgun across a state line from Oklahoma. The district court sustained the defendants' demurrer and dismissed the indictment, and the government appealed directly to the Supreme Court. Writing per curiam, the Court unanimously held that nothing in the record or in common knowledge suggested that possession of the particular shotgun at issue had any reasonable relationship to the preservation or efficiency of a public militia. The Court therefore concluded that the Second Amendment cannot be interpreted as guaranteeing the right to keep and bear such a weapon, and the registration requirement was upheld. The opinion was expressly tied to the facts of the case: in the absence of any showing of a connection between the weapon and militia service, the Court could not say the Constitution forbade Congress from regulating it.",
  },
  // source: https://tile.loc.gov/storage-services/service/ll/usrep/usrep554/usrep554570/usrep554570.pdf ("Decided June 26, 2008", 5-4 Scalia, syllabus, procedural history at 575-76 citing Parker v. District of Columbia, 311 F. Supp. 2d 103 (2004) and 478 F. 3d 370 (2007); caption "DISTRICT OF COLUMBIA et al. v. HELLER") · complaint filing date: https://www.courtlistener.com/docket/4961128/parker-v-district-of-columbia/ (D.D.C. No. 1:03-cv-00213, complaint filed Feb. 10, 2003 by six D.C. residents)
  {
    id: "dc-v-heller",
    title: "District of Columbia v. Heller",
    caseNumber: "No. 07-290, October Term 2007",
    filed: "February 10, 2003",
    decided: "June 26, 2008",
    opinionUrl:
      "https://tile.loc.gov/storage-services/service/ll/usrep/usrep554/usrep554570/usrep554570.pdf",
    docketUrl:
      "https://tile.loc.gov/storage-services/service/ll/usrep/usrep554/usrep554570/usrep554570.pdf", // 07-290.html verified HTTP 404 (2026-12-01) — links the official opinion (same as opinionUrl)
    petitioners: "Petitioners: District of Columbia, et al.",
    respondents: "Respondent: Dick Heller",
    question:
      "Whether the Second Amendment protects an individual's right to possess a handgun in the home, unconnected with service in a militia.",
    status: "DECIDED",
    summary:
      "In 2003, a special police officer in the District of Columbia and five other residents sued after the city refused to let them register handguns for home use, arguing that the District's handgun ban, licensing requirement, and trigger-lock mandate violated the Second Amendment. The district court dismissed the suit, but the court of appeals for the District of Columbia reversed in 2007, holding that the Amendment protects an individual right to possess firearms and that the city's total ban on handguns violated that right. In an opinion by Justice Scalia, the Court affirmed 5-4, holding that the Second Amendment protects an individual right to possess a firearm unconnected with service in a militia and to use that arm for traditionally lawful purposes, self-defense within the home. The Court also held that the right is not unlimited: the longstanding prohibitions on possession by felons and in sensitive places, and regulations on the commercial sale of arms, remain valid. Assuming the respondent was not disqualified from exercising Second Amendment rights, the District was required to permit the registration of his handgun and to issue a license to carry it in the home.",
  },
  // source: https://tile.loc.gov/storage-services/service/ll/usrep/usrep561/usrep561742/usrep561742.pdf (5-4, Alito; vacated and remanded) · https://www.supremecourt.gov/docket/docketfiles/html/public/08-1521.html (caption "08-1521 Vide 08-1497; linked with 09A579"; "counsel for respondents City of Chicago and Village of Oak Park") · filed date: https://www.drdocket.com/case/mcdonald-v-city-of-chicago-ilnd-2008 (N.D. Ill. No. 1:08-cv-03645, case date filed Jun 26, 2008; PACER-sourced) · petitioner list: official merits-brief caption (Otis McDonald, Adam Orlov, Colleen Lawson, David Lawson, Second Amendment Foundation, Inc., Illinois State Rifle Association) · district/7th Cir. history: 617 F. Supp. 2d 752 (N.D. Ill. 2008); 567 F.3d 856 (7th Cir. 2009) (Cruikshank/Presser/Miller v. Texas)
  {
    id: "mcdonald-v-chicago",
    title: "McDonald v. City of Chicago",
    caseNumber:
      "No. 08-1521, October Term 2009 (vide No. 08-1497; linked with No. 09A579)",
    filed: "June 26, 2008",
    decided: "June 28, 2010",
    opinionUrl:
      "https://tile.loc.gov/storage-services/service/ll/usrep/usrep561/usrep561742/usrep561742.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/08-1521.html",
    petitioners:
      "Petitioners: Otis McDonald, Adam Orlov, Colleen Lawson, David Lawson, the Second Amendment Foundation, Inc., and the Illinois State Rifle Association",
    respondents: "Respondents: City of Chicago and Village of Oak Park",
    question:
      "Whether the individual right to possess a firearm for self-defense that the Court recognized in its 2008 decision binds the States under the Fourteenth Amendment.",
    status: "DECIDED",
    summary:
      "In June 2008, a Chicago resident and several co-petitioners, including the Second Amendment Foundation and the Illinois State Rifle Association, sued in the U.S. District Court for the Northern District of Illinois, challenging the city's ban on the possession of unregistered handguns. The district court rejected the constitutional challenge, and the Seventh Circuit affirmed in 2009, relying on nineteenth-century precedents that had treated the Second Amendment as a limitation only on the federal government. In an opinion by Justice Alito, the Court held 5-4 that the right recognized in its 2008 decision is fundamental to the American scheme of ordered liberty and is therefore fully applicable to the States under the Fourteenth Amendment. The case had been consolidated with related actions brought by the National Rifle Association challenging the same city ordinance. The judgment of the court of appeals was vacated, and the case was remanded for further proceedings.",
  },
  // source: https://www.supremecourt.gov/opinions/21pdf/20-843_7j80.pdf (6-3, Thomas) · https://www.supremecourt.gov/docket/docketfiles/html/public/20-843.html (caption; 2d Cir. Decision Date Aug. 26, 2020) · complaint filing date: official Joint Appendix for No. 20-843, table of contents ("Complaint (N.D.N.Y. Jan. 31, 2018), JA-27") — N.D.N.Y. No. 1:18-cv-00134 (NYSRPA v. Beach); petitioners: cert petition party section (NYSRPA, Nash, Koch)
  {
    id: "nysrpa-v-bruen",
    title: "New York State Rifle & Pistol Association, Inc. v. Bruen",
    caseNumber: "No. 20-843, October Term 2021",
    filed: "January 31, 2018",
    decided: "June 23, 2022",
    opinionUrl: "https://www.supremecourt.gov/opinions/21pdf/20-843_7j80.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/20-843.html",
    petitioners:
      "Petitioners: New York State Rifle & Pistol Association, Inc., Robert Nash, and Brandon Koch",
    respondents:
      "Respondents: Kevin P. Bruen, in his official capacity as Superintendent of New York State Police, et al.",
    question:
      "Whether the Second Amendment permits the government to require applicants for an unrestricted permit to carry a handgun in public to demonstrate 'proper cause' — a special and individual need for self-defense.",
    status: "DECIDED",
    summary:
      "In 2018, a firearms association and two individual permit applicants sued in the U.S. District Court for the Northern District of New York, challenging New York's requirement that a permit applicant show proper cause to carry a handgun outside the home. New York interpreted 'proper cause' to mean a special and individual need for self-defense, a showing that most applicants could not make. The district court ruled against the plaintiffs, and the court of appeals affirmed. In an opinion by Justice Thomas, the Court held 6-3 that the Second Amendment protects an individual's right to carry a handgun in public for the purpose of self-defense, and that a proper-cause requirement is not consistent with that right. The Court further held that because the right is protected by the text of the Second and Fourteenth Amendments, the government must demonstrate that its regulation is consistent with this Nation's history of regulating the right by methods and measures tailored to its justification.",
  },
  // source: https://www.supremecourt.gov/opinions/23pdf/22-976_e29g.pdf (6-3, Thomas, affirmed) · https://www.supremecourt.gov/docket/docketfiles/html/public/22-976.html (caption: "Merrick B. Garland, Attorney General, et al., Petitioners v. Michael Cargill") · filed date: complaint header of N.D. Tex. No. 1:19-cv-00349-DAE (Document 1, filed 03/25/19; MICHAEL CARGILL, Plaintiff) · 5th Cir. en banc reversal Jan. 6, 2023: https://www.ca5.uscourts.gov/opinions/pub/20/20-51016-CV2.pdf ("FILED January 6, 2023"; "we must REVERSE"; "enter judgment for Cargill")
  {
    id: "garland-v-cargill",
    title: "Garland v. Cargill",
    caseNumber: "No. 22-976, October Term 2023",
    filed: "March 25, 2019",
    decided: "June 14, 2024",
    opinionUrl: "https://www.supremecourt.gov/opinions/23pdf/22-976_e29g.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/22-976.html",
    petitioners: "Petitioners: Merrick B. Garland, Attorney General, et al.",
    respondents: "Respondent: Michael Cargill",
    question:
      "Whether the Attorney General's 2018 rule classifying non-mechanical 'bump stocks' as machine guns is valid under the definition of 'machinegun' in 26 U.S.C. § 5845(b).",
    status: "DECIDED",
    summary:
      "In 2019, a Texas resident sued the Bureau of Alcohol, Tobacco, Firearms and Explosives, challenging the rule's treatment of an aftermarket firearm accessory that could let a shooter fire multiple rounds with a single pull of the trigger. Under the rule, Cargill's existing rifle fitted with the non-mechanical bump stock would have become a machine gun subject to the National Firearms Act's registration and transfer-tax requirements. The district court dismissed the suit, and a panel of the court of appeals affirmed, but the Fifth Circuit sitting en banc reversed on January 6, 2023, holding that the statute does not reach non-mechanical bump stocks. The Supreme Court granted the government's petition for a writ of certiorari. In an opinion by Justice Thomas, the Court affirmed 6-3, holding that the phrase 'operated by a single function of the trigger' excludes non-mechanical bump stocks from the statutory definition of machinegun.",
  },
  // source: https://www.supremecourt.gov/opinions/23pdf/22-915_8o6b.pdf (No. 22-915, Argued November 7, 2023 — Decided June 21, 2024; Roberts, 8-1, Thomas dissenting; caption "UNITED STATES, PETITIONER v. ZACKEY RAHIMI"; 61 F.4th 443, reversed and remanded) · https://www.supremecourt.gov/docket/docketfiles/html/public/22-915.html · indictment filing date: https://www.courtlistener.com/docket/59824322/united-states-v-rahimi/ (N.D. Tex. No. 4:21-cr-00083, Date Filed April 14, 2021) · https://www.ca5.uscourts.gov/opinions/pub/21/21-11001-CR2.pdf (5th Cir. No. 21-11001)
  {
    id: "us-v-rahimi",
    title: "United States v. Rahimi",
    caseNumber: "No. 22-915, October Term 2023",
    filed: "April 14, 2021",
    decided: "June 21, 2024",
    opinionUrl: "https://www.supremecourt.gov/opinions/23pdf/22-915_8o6b.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/22-915.html",
    petitioners: "Petitioner: United States",
    respondents: "Respondent: Zackey Rahimi",
    question:
      "Whether 18 U.S.C. § 922(g)(8), which makes it a federal crime for a person subject to a domestic-violence restraining order that finds he 'represents a credible threat' to the physical safety of a family or household member to possess a firearm, violates the Second Amendment.",
    status: "DECIDED",
    summary:
      "The respondent was subject to a Texas state-court order entered against his former girlfriend on a finding that he had committed family violence and posed a credible threat to her or their child, and he was indicted in the Northern District of Texas on one count of unlawfully possessing a firearm in violation of § 922(g)(8). The district court denied his motion to dismiss the indictment on Second Amendment grounds, and the Fifth Circuit, deciding the case in light of the Court's 2022 decision, reversed and held that the government had not shown the statute fits within the Nation's historical tradition of firearm regulation. The Supreme Court reversed and remanded by a vote of 8-1. Chief Justice Roberts, writing for the Court, held that a person whom a court has found to pose a credible threat to the physical safety of another may be temporarily disarmed consistently with the Second Amendment, reasoning that the restriction rests on the long English and colonial tradition of 'surety of the peace' and 'going armed' laws that disarmed persons who threatened physical harm, while Justice Thomas dissented. The Court emphasized that the disqualification is individualized, resting on a court's finding of danger, and lasts only for the duration of the court order.",
  },
  // source: https://www.supremecourt.gov/opinions/24pdf/23-852_c07d.pdf (No. 23-852, Argued October 8, 2024 — Decided March 26, 2025; Gorsuch, 7-2, Thomas and Alito dissenting; 86 F.4th 179, reversed and remanded; "In 2022, the Bureau ... adopted a rule" at 87 Fed. Reg. 24652 (2022)) · https://www.supremecourt.gov/docket/docketfiles/html/public/23-852.html · complaint filing date: https://www.courtlistener.com/docket/64886994/vanderstok-v-garland/ (N.D. Tex. No. 4:22-cv-00691-O, Complaint Doc 1, August 11, 2022)
  {
    id: "bondi-v-vanderstok",
    title: "Bondi v. VanDerStok",
    caseNumber: "No. 23-852, October Term 2024",
    filed: "August 11, 2022",
    decided: "March 26, 2025",
    opinionUrl: "https://www.supremecourt.gov/opinions/24pdf/23-852_c07d.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/23-852.html",
    petitioners: "Petitioners: Pamela Bondi, Attorney General, et al.",
    respondents: "Respondents: Jennifer VanDerStok, et al.",
    question:
      "Whether the Bureau of Alcohol, Tobacco, Firearms and Explosives' 2022 rule, which interpreted the Gun Control Act's definition of 'firearm' (18 U.S.C. § 921(a)(3)) to reach 'weapon parts kits' and partially complete frames and receivers, is facially invalid under the Administrative Procedure Act.",
    status: "DECIDED",
    summary:
      "Jennifer VanDerStok, along with at-home gunsmiths and 3D-printing companies such as Defense Distributed and Polymer 80, sued federal officials in the Northern District of Texas, challenging the rule's definitions on the ground that the statute cannot fairly be read to reach incomplete kits and unfinished frames. ATF's rule defined 'firearm' to include weapon parts kits and, separately, unfinished or partially machined frames and receivers, bringing at least some such items within the Gun Control Act's manufacturing, marking, and transfer requirements. The district court agreed and vacated the rule, and the Fifth Circuit affirmed, holding that § 921(a)(3)(A) categorically does not reach weapon parts kits and that § 921(a)(3)(B) reaches only finished frames and receivers. The Supreme Court reversed and remanded by a vote of 7-2. Justice Gorsuch, writing for the Court, held that the rule is not facially inconsistent with the Gun Control Act because the statute's 'weapon,' 'frame,' and 'receiver' terms can describe unfinished or partially complete items and plainly reach at least some such kits and frames that take only minutes of work with common tools to complete, while Justices Thomas and Alito dissented.",
    note: "Petitioned for certiorari under Attorney General Merrick B. Garland and formerly styled Garland v. VanDerStock; the caption changed to Bondi v. VanDerStok at the change in the Attorney General.",
  },
  // source: https://www.supremecourt.gov/opinions/24pdf/23-1141_lkgn.pdf (No. 23-1141, Argued March 4, 2025 — Decided June 5, 2025; Kagan, opinion for a unanimous Court, Thomas and Jackson concurring; fn. 1: the seven manufacturers + distributor Witmer Public Safety Group, Inc., d/b/a Interstate Arms; "District Court dismissed the complaint, but the First Circuit reversed") · https://www.supremecourt.gov/docket/docketfiles/html/public/23-1141.html · complaint filing date: D. Mass. No. 1:21-cv-11269 (Judge Saylor), August 4, 2021 — https://www.courtlistener.com/docket/66679287/estados-unidos-mexicanos-v-smith-wesson-brands-inc/ · 1st Cir. No. 22-1823 (appeal from D. Mass.): https://law.justia.com/cases/federal/appellate-courts/ca1/22-1823/22-1823-2024-01-22.html
  {
    id: "smith-wesson-v-mexico",
    title: "Smith & Wesson Brands, Inc. v. Estados Unidos Mexicanos",
    caseNumber: "No. 23-1141, October Term 2024",
    filed: "August 4, 2021",
    decided: "June 5, 2025",
    opinionUrl: "https://www.supremecourt.gov/opinions/24pdf/23-1141_lkgn.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/23-1141.html",
    petitioners:
      "Petitioners: Smith & Wesson Brands, Inc., Barrett Firearms Manufacturing, Inc., Beretta USA Corp., Century International Arms, Inc., Colt's Manufacturing Company, LLC, Glock, Inc., Sturm, Ruger & Co., Inc., and Witmer Public Safety Group, Inc. (a distributor, doing business as Interstate Arms)",
    respondents: "Respondent: Estados Unidos Mexicanos (United Mexican States)",
    question:
      "Whether the Government of Mexico's complaint plausibly alleged, through the Protection of Lawful Commerce in Arms Act's 'predicate exception' (15 U.S.C. § 7903(5)(A)(iii)), that the defendant manufacturers knowingly violated a state or federal law applicable to the sale or marketing of firearms by aiding and abetting unlawful sales, in a way that was a proximate cause of the harm, so as to overcome the PLCAA's bar on the suit.",
    status: "DECIDED",
    summary:
      "Mexico sued seven American gun manufacturers (and one distributor), alleging that the companies aided and abetted unlawful gun sales that routed firearms to Mexican drug cartels and that the manufacturers' failure to exercise 'reasonable care' to prevent such trafficking caused the resulting violence. Mexico's core theory was that the manufacturers continued to sell firearms to U.S. dealers despite knowing that a substantial proportion of those weapons would be trafficked across the border into Mexico. The district court dismissed the complaint as barred by the PLCAA, and the First Circuit reversed, finding that Mexico had plausibly alleged aiding and abetting of illegal firearms sales. The Supreme Court reversed and remanded by a vote of 9-0. Justice Kagan, writing for a unanimous Court, held that although the predicate exception can rest on an aiding-and-abetting violation, Mexico's complaint did not plausibly allege such conduct, because its theories amounted at most to 'passive nonfeasance' and indifference rather than the culpable assistance the exception requires, with Justices Thomas and Jackson concurring.",
  },
  // source: https://www.supremecourt.gov/opinions/25pdf/24-1234_g2bh.pdf (No. 24-1234, Argued March 2, 2026 — Decided June 18, 2026; Gorsuch, 9-0 (all other Justices joined), Affirmed) · https://www.supremecourt.gov/docket/docketfiles/html/public/24-1234.html · indictment filing date: E.D. Tex. No. 4:23-cr-00018, February 8, 2023 — https://www.courtlistener.com/docket/66799720/united-states-v-hemani/ + indictment PDF (RECAP) header "FEB-8 2023 ... INDICTMENT"
  {
    id: "us-v-hemani",
    title: "United States v. Hemani",
    caseNumber: "No. 24-1234, October Term 2025",
    filed: "February 8, 2023",
    decided: "June 18, 2026",
    opinionUrl: "https://www.supremecourt.gov/opinions/25pdf/24-1234_g2bh.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/24-1234.html",
    petitioners: "Petitioner: United States",
    respondents: "Respondent: Ali Danial Hemani",
    question:
      "Whether the government's prosecution of a person under 18 U.S.C. § 922(g)(3), which disarms anyone who is an 'unlawful user of' a controlled substance, violated the Second Amendment as applied to a person who uses marijuana.",
    status: "DECIDED",
    summary:
      "Ali Danial Hemani, a Texas resident, admitted to federal agents during a 2022 search of his home that he used marijuana about every other day, and, more than six months after that search, the government indicted him in the Eastern District of Texas on a single count of knowingly possessing a Glock pistol while an unlawful user of a controlled substance. The statute at issue disarms any person who is an 'unlawful user' of a controlled substance, without requiring the government to prove that the person is impaired or that possession is connected to drug use. The district court granted his motion to dismiss the indictment on Second Amendment grounds, and the Fifth Circuit affirmed. The Supreme Court affirmed by a vote of 9-0. Justice Gorsuch, writing for the Court, held that the government's prosecution of Hemani under § 922(g)(3)'s 'unlawful user' provision is inconsistent with the Second Amendment because the government failed to show that such a categorical, process-less disarmament aligns with the Nation's historical tradition of firearm regulation, and the holding was confined to that as-applied context, expressly leaving open bans on addicts or intoxicated persons, § 922(g)(1)'s felon bar, and prosecutions backed by individualized proof of danger.",
  },
  // source: https://www.supremecourt.gov/opinions/25pdf/24-1046_nmio.pdf (No. 24-1046, Argued January 20, 2026 — Decided June 25, 2026; Alito, 6-3; Kagan dissenting; Jackson dissenting, joined by Sotomayor) · https://www.supremecourt.gov/docket/docketfiles/html/public/24-1046.html (Title: "Jason Wolford, et al., Petitioners v. Anne E. Lopez, Attorney General of Hawaii"; petitioner party names from the docket's counsel listing: Jason Wolford, Alison Wolford, Atom Kasprzycki and the Hawaii Firearms Coalition; Lower Ct: 9th Cir. No. 23-16164, Decision Date September 6, 2024) · complaint filing date: D. Haw. No. 1:23-cv-00265-LEK-WRP, June 23, 2023 — https://www.courtlistener.com/docket/67525716/wolford-v-lopez/ (686 F. Supp. 3d 1034 (D. Haw. 2023))
  {
    id: "wolford-v-lopez",
    title: "Wolford v. Lopez",
    caseNumber: "No. 24-1046, October Term 2025",
    filed: "June 23, 2023",
    decided: "June 25, 2026",
    opinionUrl: "https://www.supremecourt.gov/opinions/25pdf/24-1046_nmio.pdf",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/24-1046.html",
    petitioners:
      "Petitioners: Jason Wolford, Alison Wolford, Atom Kasprzycki, and the Hawaii Firearms Coalition",
    respondents: "Respondent: Anne E. Lopez, Attorney General of Hawaii",
    question:
      "Whether a Hawaii law (H.R.S. § 134-33), adopted after the Court's 2022 decision, that makes it a crime to possess a firearm on private property open to the public without the property owner's express and affirmative consent, violates the Second and Fourteenth Amendments.",
    status: "DECIDED",
    summary:
      "Concealed-carry permit holders — Jason Wolford, Alison Wolford, Atom Kasprzycki, and the Hawaii Firearms Coalition — sued Attorney General Anne E. Lopez in the District of Hawaii to enjoin the law's new default rule. The rule made it a crime to possess a firearm on private property open to the public, such as parking lots, without the property owner's express and affirmative consent, closing off places where the common law had allowed entry with firearms. The district court enjoined the rule as applied to private property open to the public, but the Ninth Circuit reversed the injunction. The Supreme Court reversed and remanded by a vote of 6-3. Justice Alito, writing for the Court, held that the statute's default rule, which inverts the common-law implied license to enter property held open to the public, violates the Second and Fourteenth Amendments as applied to such property, while Justices Kagan and Jackson (joined by Justice Sotomayor) dissented. The holding left intact Hawaii's power to regulate firearms in places not generally open to the public, such as private homes.",
  },
  // source: https://www.supremecourt.gov/docket/docketfiles/html/public/25-238.html (Title: "Christopher Khaya, et al., Petitioners v. Cook County, Illinois, et al."; "Jun 30 2026 — Petition GRANTED. The petition for a writ of certiorari in No. 25-566 is granted as to the question presented by the petition in No. 25-238. The cases are consolidated"; "Sep 04 2026 — SET FOR ARGUMENT on Wednesday, December 2, 2026"; one hour allotted for argument; petitioners styled "Cutberto Viramontes, et al." in the cert-stage entries) · Cook County branch: https://www.courtlistener.com/docket/68369237/cutberto-viramontes-v-county-of-cook/ (N.D. Ill. No. 1:21-cv-04595, filed August 27, 2021; 7th Cir. No. 24-1437, affirmed June 2, 2025) · Connecticut branch: https://www.courtlistener.com/docket/65387008/grant-v-lamont/ (D. Conn. No. 3:22-cv-01223-VDO, filed September 29, 2022; 2d Cir. No. 23-1344, affirmed August 22, 2025) · question line: synthesized from the verified scope of the challenged laws (no opinion yet — swap in the official question presented when the opinion posts)
  {
    id: "khaya-v-cook-county",
    title: "Khaya v. Cook County",
    caseNumber:
      "No. 25-238, October Term 2025 (consolidated with Grant v. Higgins, No. 25-566)",
    filed: "August 27, 2021",
    decided: null,
    argumentDate: "December 2, 2026",
    opinionUrl:
      "https://www.supremecourt.gov/docket/docketfiles/html/public/25-238.html", // docket page until the opinion posts; then swap to the opinion PDF
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/25-238.html",
    petitioners:
      "Petitioners: Christopher Khaya, et al. (Cook County, Illinois); Eddie Grant, Jr., et al. (Connecticut)",
    respondents:
      "Respondents: Cook County, Illinois, et al.; Ronnell Higgins, Commissioner of the Connecticut Department of Emergency Services and Public Protection, et al.",
    question:
      "Whether state and local assault-weapons restrictions — barring the possession of certain semiautomatic rifles and large-capacity magazines — violate the Second and Fourteenth Amendments.",
    status: "SCHEDULED FOR ARGUMENT",
    summary:
      "These consolidated cases challenge two state assault-weapons laws under the Second and Fourteenth Amendments: in the Cook County branch, a ban on the possession, acquisition, and transfer of 'assault weapons' (Cook County, Ill. Code § 54-212, covering certain semiautomatic rifles and a list of named firearms), and in the Connecticut branch, state law restricting the acquisition and possession of 'assault weapons' and 'large capacity magazines.' The Cook County challenge was brought by Christopher Khaya, Cutberto Viramontes, the Firearms Policy Coalition, and the Second Amendment Foundation in the Northern District of Illinois (No. 1:21-cv-04595, filed August 27, 2021); the district court dismissed the facial challenge and the Seventh Circuit affirmed on June 2, 2025. The Connecticut challenge was brought by Eddie Grant Jr., Jennifer Hamilton, Michael Stiefel, and gun-rights organizations in the District of Connecticut (No. 3:22-cv-01223, filed September 29, 2022); the district court denied a preliminary injunction and the Second Circuit affirmed on August 22, 2025. The Supreme Court granted certiorari and consolidated the two cases on June 30, 2026, and set the consolidated matter for oral argument on December 2, 2026, allotting one hour for argument. No decision has been issued.",
    note: "Consolidated with Grant v. Higgins, No. 25-566 (challenge to Connecticut's assault-weapons law). The Cook County case was formerly styled Viramontes v. Cook County.",
  },
];

/** Legend for the status values displayed in the National Landmark 2A Cases section. */
export const STATUS_LEGEND: { status: NationalCaseStatus; description: string }[] = [
  {
    status: "DECIDED",
    description:
      "The Court issued a majority opinion on the merits; the case is closed.",
  },
  {
    status: "ACTIVE",
    description:
      "Pending before the Court after argument, awaiting a decision.",
  },
  {
    status: "WRIT GRANTED",
    description:
      "Certiorari was granted; the Court agreed to hear the case.",
  },
  {
    status: "WRIT DENIED",
    description:
      "Certiorari was denied; the lower court's decision stands and the case is closed.",
  },
  {
    status: "SCHEDULED FOR CONFERENCE",
    description:
      "The petition is distributed to the Justices and set for a conference (the cert vote).",
  },
  {
    status: "SCHEDULED FOR ARGUMENT",
    description: "The case is set for oral argument before the Court.",
  },
];
