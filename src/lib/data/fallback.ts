export type TimelineItem = { date: string; label: string };
export type SourceLink = { label: string; url: string };

export type LitigationCase = {
  id?: string;
  slug: string;
  title: string;
  court: string | null;
  docket: string | null;
  /** Exact date the complaint was filed, per the filed court documents */
  filed?: string | null;
  /** Official court documents (docket) page for this specific case */
  docket_url?: string | null;
  /** Note rendered before the description (e.g. consolidation history) */
  note?: string | null;
  /** Legacy single-line parties string (Supabase rows); prefer plaintiffs/defendants */
  parties?: string | null;
  /** Plaintiff line, rendered on its own line (e.g. "Plaintiff: Alicia Garcia") */
  plaintiffs?: string | null;
  /** Defendant line, rendered on its own line (e.g. "Defendant: ...") */
  defendants?: string | null;
  status: string;
  summary: string;
  timeline: TimelineItem[];
  sources: SourceLink[];
  updated_at?: string;
};

export type ResourceLink = {
  id?: string;
  slug: string;
  name: string;
  category: string;
  url: string | null;
  description: string;
  note: string | null;
  colorado_contact: boolean | null;
  sort_order: number;
};

export type FaqEntry = {
  id?: string;
  page_key: string;
  question: string;
  answer: string;
  sort_order: number;
};

export type EventItem = {
  id?: string;
  title: string;
  starts_at: string | null;
  location: string | null;
  url: string | null;
  description: string;
};

export type CcwOrg = {
  id?: string;
  name: string;
  url: string | null;
  region: string | null;
  phone: string | null;
  notes: string | null;
  sort_order: number;
};

export type CountyAvailability = {
  id?: string;
  county: string;
  status: string;
  provider_notes: string | null;
  class_url: string | null;
};

/** Offline fallbacks when Supabase is not configured */
export const FALLBACK_CASES: LitigationCase[] = [
  {
    slug: "garcia-v-polis",
    title: "Garcia v. Polis",
    court: "U.S. District Court for the District of Colorado",
    docket: "1:23-cv-02563",
    filed: "October 1, 2023",
    docket_url:
      "https://www.courtlistener.com/docket/67846039/rocky-mountain-gun-owners-v-polis/",
    plaintiffs: "Plaintiff: Alicia Garcia",
    defendants:
      "Defendant: Jared S. Polis, in his official capacity as Governor of the State of Colorado.",
    status: "active",
    summary:
      "The complaint challenges C.R.S. § 18-12-115, the “Waiting Period Act” enacted by HB23-1219 and signed by Governor Polis on April 28, 2023, which took effect October 1, 2023. The statute makes it unlawful for a seller to deliver a purchased firearm until the later of three days after the background check is initiated or the Colorado bureau’s approval after completing the check, even if the purchaser passes the check immediately. Garcia alleges the Second Amendment’s plain text covers possessing bearable arms, so the Act is presumptively unconstitutional under Bruen and Colorado cannot point to any historical tradition of purchase waiting periods to justify it, the earliest of which dates to 1923. Garcia alleges that on October 1, 2023 she bought a lever-action .357/.38 Special rifle at Triple J Armory, passed her background check, paid the full price, and took title, but the store refused to deliver the firearm solely because of the Act. Garcia seeks a declaratory judgment that the Act is unconstitutional, a TRO and preliminary and permanent injunction against its enforcement, and remedies and attorneys’ fees under 42 U.S.C. § 1983.",
    timeline: [
      { date: "2023-10-01", label: "Complaint filed (1:23-cv-02563)" },
      {
        date: "2023-11",
        label: "Preliminary injunction denied; appeal to 10th Circuit (No. 23-1380)",
      },
    ],
    sources: [
      {
        label: "CourtListener docket",
        url: "https://www.courtlistener.com/docket/67846039/rocky-mountain-gun-owners-v-polis/",
      },
      {
        label: "Complaint (PDF)",
        url: "https://storage.courtlistener.com/recap/gov.uscourts.cod.227987/gov.uscourts.cod.227987.1.0.pdf",
      },
      {
        label: "MSLF case page",
        url: "https://mslegal.org/cases/garcia-v-polis/",
      },
    ],
  },
  {
    slug: "langston-v-humphreys",
    title: "Langston v. Humphreys",
    court: "District Court, Denver County, Colorado",
    docket: "2025CV31185",
    filed: "March 31, 2025",
    docket_url: "https://www.coloradojudicial.gov/dockets",
    plaintiffs:
      "Plaintiffs: Zachary Langston, Magnum Shooting Center of Colorado Springs, LLC, Colorado State Shooting Association, Firearms Policy Coalition, Inc., Second Amendment Foundation, and National Rifle Association of America",
    defendants:
      "Defendants: Heidi Humphreys, in her official capacity as Executive Director of the Department of Revenue, and Michael J. Allen, in his official capacity as District Attorney of the County of El Paso",
    status: "active",
    summary:
      "The complaint challenges Proposition KK, enacted as C.R.S. §§ 39-37-101 et seq., which levies a 6.5% excise tax on the retail sale of “any firearm, firearm precursor part, or ammunition” on and after April 1, 2025. Plaintiffs allege the tax infringes the Second Amendment because it implicates conduct protected by the Amendment's plain text, namely acquiring firearms and ammunition, by adding to the cost of acquiring them, and because the government cannot point to widespread, relevantly similar Founding-era analogues to justify it under Bruen. They further allege the tax unconstitutionally singles out the exercise of a constitutional right for special taxation, citing Supreme Court precedents holding that the exercise of fundamental rights cannot be targeted this way. Lead plaintiff Zachary Langston, an El Paso County resident, alleges he has decided to defer purchasing a roughly $4,000 rifle because the tax will inflate its cost, while plaintiff Magnum Shooting Center, a licensed Colorado Springs dealer, alleges it must register with the Department of Revenue, keep itemized invoices of every sale, and faces petty-offense prosecution for noncompliance. Plaintiffs seek a declaratory judgment that the tax violates the Second Amendment and a permanent injunction against enforcement of C.R.S. § 39-37-104 and the associated collection, record-keeping, inspection, and penalty provisions.",
    timeline: [
      { date: "2025-03-31", label: "Complaint filed (2025CV31185)" },
      { date: "2025-05-20", label: "Department of Revenue answers the complaint" },
      { date: "2025-05-30", label: "Defendant Allen moves to dismiss" },
      {
        date: "2026-07-27",
        label: "Motion to dismiss denied (Judge Andrew Patrick McCallin)",
      },
      { date: "2026-08-17", label: "Defendant Allen answers the complaint" },
    ],
    sources: [
      {
        label: "FPC case page",
        url: "https://www.firearmspolicy.org/langston",
      },
      {
        label: "SAF case page",
        url: "https://saf.org/cases/langston-v-humphreys/",
      },
      {
        label: "Complaint (PDF)",
        url: "https://assets.nationbuilder.com/firearmspolicycoalition/pages/10736/attachments/original/1743538761/2025.03.31_Complaint.pdf?1743538761",
      },
      {
        label: "Order denying motion to dismiss (PDF)",
        url: "https://assets.nationbuilder.com/firearmspolicycoalition/pages/10736/attachments/original/1785195960/2026.07.27_ORDER_Denying_Allen_MTD.pdf?1785195960",
      },
      {
        label: "Colorado Judicial Branch docket search",
        url: "https://www.coloradojudicial.gov/dockets",
      },
    ],
  },
  {
    slug: "del-toro-v-polis",
    title: "Del Toro v. Polis",
    court: "U.S. District Court for the District of Colorado",
    docket: "1:25-cv-02725",
    filed: "September 2, 2025",
    docket_url:
      "https://www.courtlistener.com/docket/71251750/del-toro-v-polis/",
    plaintiffs:
      "Plaintiffs: Israel Del Toro, Kathleen Clayton, Luke Sorensen, Nathanael Skiver, Jason Reeves, Garrett Flicker, and the Colorado State Shooting Association",
    defendants:
      "Defendants: Jared Schutz Polis (Governor), Philip Jacob Weiser (Attorney General), and Michael J. Allen (District Attorney, Fourth Judicial District), each in his official capacity",
    status: "active",
    summary:
      "The complaint challenges the constitutionality of SB25-003, the “Act Concerning the Prohibition of Certain Semiautomatic Firearms and Rapid-Fire Devices,” signed by Governor Polis on April 10, 2025. The Act makes it a crime to manufacture, distribute, transfer, sell, or purchase most specified semiautomatic firearms unless the buyer first obtains a “Firearms Safety Course Eligibility Card” after completing safety courses and passing an instructor-administered exam with a score of at least ninety percent, with that permit-to-purchase scheme taking effect August 1, 2026; it also reclassifies rapid-fire devices such as forced-reset triggers as “dangerous weapons” (a class 5 felony) and bans the transfer, purchase, sale, and possession of large-capacity magazines. Plaintiffs allege the Act’s restrictions on arms-bearing conduct are covered by the Second Amendment’s plain text and are presumptively unconstitutional under Bruen because no relevantly similar historical analogue existed at the Founding. Lead plaintiff Israel Del Toro, a disabled Air Force veteran who lost a hand in an IED blast in Afghanistan, alleges he relies on a forced-reset trigger and an AR-platform pistol with a stabilizing brace that the Act would criminalize, and that the Act provides no accommodation for disabled persons. Plaintiffs seek a declaratory judgment that the Act violates the Second Amendment on its face and as applied, a permanent injunction against enforcement by Governor Polis, Attorney General Weiser, and District Attorney Allen, and damages and attorneys’ fees under 42 U.S.C. § 1983.",
    timeline: [
      { date: "2025-09-02", label: "Complaint filed" },
      {
        date: "2026",
        label: "Motion practice ongoing — check CourtListener / PACER",
      },
    ],
    sources: [
      {
        label: "CourtListener docket",
        url: "https://www.courtlistener.com/docket/71251750/del-toro-v-polis/",
      },
      {
        label: "Complaint (PDF)",
        url: "https://storage.courtlistener.com/recap/gov.uscourts.cod.246985/gov.uscourts.cod.246985.1.0.pdf",
      },
      {
        label: "Justia docket",
        url: "https://dockets.justia.com/docket/colorado/codce/1:2025cv02725/246985",
      },
      {
        label: "MSLF case page",
        url: "https://mslegal.org/cases/del-toro-v-polis/",
      },
      {
        label: "SB25-003",
        url: "https://leg.colorado.gov/bills/sb25-003",
      },
    ],
  },
  {
    slug: "doj-v-denver",
    title: "DOJ v. Denver & Colorado",
    court: "U.S. District Court for the District of Colorado",
    docket: "1:26-cv-01929 (lead case, consolidated with 1:26-cv-01950)",
    filed: "May 5, 2026",
    docket_url:
      "https://www.courtlistener.com/docket/73295484/united-states-v-city-and-county-of-denver-colorado/",
    note:
      "Originally two separate cases: United States v. City and County of Denver, No. 1:26-cv-01929 (complaint filed May 5, 2026, challenging Denver's “assault weapons” ordinance) and United States v. State of Colorado, No. 1:26-cv-01950 (complaint filed May 6, 2026, challenging the state magazine ban). Consolidated on October 30, 2026 by Judge S. Kato Crews; 1:26-cv-01929 is the lead case and all future filings are made there.",
    plaintiffs: "Plaintiff: United States of America",
    defendants:
      "Defendants: City and County of Denver, Colorado; Denver Police Department; State of Colorado; Colorado Department of Public Safety",
    status: "active",
    summary:
      "This consolidated action combines two pattern-or-practice suits brought by the United States under 34 U.S.C. § 12601 of the Violent Crime Control and Law Enforcement Act. The Denver complaint challenges Denver Municipal Code § 38-121(c), which makes it a crime to carry, store, keep, manufacture, sell, or otherwise possess an “assault weapon” — a definition that reaches semiautomatic rifles with magazines holding more than fifteen rounds and which the United States alleges effectively bans AR-15-style rifles with standard-capacity magazines. The Colorado complaint challenges the state magazine ban, C.R.S. § 18-12-302, which makes it a crime to sell, transfer, or possess a magazine with a capacity of more than fifteen rounds, which the United States alleges are in fact the standard-capacity magazines for common firearms such as the AR-15. The United States alleges that both laws target arms in common use and are therefore presumptively unconstitutional under Bruen, and that Denver police officers, the Colorado State Patrol, and the Colorado Bureau of Investigation routinely enforce them, constituting a pattern or practice of depriving persons of their Second Amendment rights. The United States seeks declaratory and injunctive relief under 34 U.S.C. § 12601(b) to end the pattern or practice.",
    timeline: [
      { date: "2026-05-05", label: "USA v. Denver complaint filed (1:26-cv-01929)" },
      { date: "2026-05-06", label: "USA v. Colorado complaint filed (1:26-cv-01950)" },
      {
        date: "2026-10-23",
        label: "Order to show cause re: consolidation (Judge S. Kato Crews)",
      },
      {
        date: "2026-10-30",
        label: "Consolidated into 1:26-cv-01929 (lead case); all future filings made there",
      },
    ],
    sources: [
      {
        label: "CourtListener docket (lead case)",
        url: "https://www.courtlistener.com/docket/73295484/united-states-v-city-and-county-of-denver-colorado/",
      },
      {
        label: "CourtListener docket (USA v. Colorado)",
        url: "https://www.courtlistener.com/docket/73301783/united-states-v-state-of-colorado/",
      },
      {
        label: "DOJ press release (Denver)",
        url: "https://www.justice.gov/opa/pr/justice-department-sues-city-denver-unconstitutional-weapons-bans",
      },
      {
        label: "Denver complaint (PDF)",
        url: "https://www.justice.gov/crt/media/1439466/dl",
      },
      {
        label: "DOJ press release (Colorado)",
        url: "https://www.justice.gov/opa/pr/justice-department-sues-state-colorado-unconstitutional-weapons-ban",
      },
      {
        label: "Colorado complaint (PDF)",
        url: "https://www.justice.gov/crt/media/1439591/dl",
      },
    ],
  },
];

export const FALLBACK_RESOURCES: ResourceLink[] = [
  {
    slug: "cffla",
    name: "Colorado Federal Firearms Licensees Association (CFFLA)",
    category: "advocacy",
    url: "https://www.cffla.org/",
    description:
      "The Colorado Federal Firearms Licensees Association is a trade association founded in 2024 that represents Colorado's 1,600-plus federal firearms licensees, from home-based Type 01 dealers to storefronts and manufacturers. It provides members with compliance tracking and industry coordination, and offers the public free gun-law tools including its GunLawBot Q&A service.",
    note: "Colorado contact: CFFLA, Colorado office (Eastlake, CO) — info@cffla.org.",
    colorado_contact: true,
    sort_order: 10,
  },
  {
    slug: "cssa",
    name: "Colorado State Shooting Association (CSSA)",
    category: "advocacy",
    url: "https://cssa.org/",
    description:
      "The Colorado State Shooting Association is a statewide organization uniting Colorado gun clubs, ranges, and individual shooting sports enthusiasts. It provides club membership services, shooting sports resources, and legislative engagement for the state's gun community from its Falcon, CO office.",
    note: "Colorado contact: Huey Laugesen, Executive Director — (719) 966-7512.",
    colorado_contact: true,
    sort_order: 20,
  },
  {
    slug: "rmgo",
    name: "Rocky Mountain Gun Owners (RMGO)",
    category: "advocacy",
    url: "https://www.rmgo.org/",
    description:
      "Rocky Mountain Gun Owners is a Colorado-based grassroots organization and the Colorado affiliate of the National Association for Gun Rights. Operating out of Loveland, it focuses on state legislative advocacy, bill tracking, and member mobilization on Colorado firearms policy.",
    note: "Colorado contact: RMGO Colorado office, P.O. Box 357, Loveland, CO — (888) 874-3006, info@rmgo.org.",
    colorado_contact: true,
    sort_order: 30,
  },
  {
    slug: "nra",
    name: "National Rifle Association (NRA)",
    category: "advocacy",
    url: "https://home.nra.org/",
    description:
      "The National Rifle Association is the largest gun-rights organization in the United States, with a membership that spans the country. It specializes in firearms education, competitive shooting programs, legislative advocacy, and legal defense of Second Amendment rights.",
    note: "Colorado contact: Clay Kimberling — (703) 943-6566.",
    colorado_contact: true,
    sort_order: 40,
  },
  {
    slug: "naaga",
    name: "National African American Gun Association (NAAGA)",
    category: "advocacy",
    url: "https://naaga.co/",
    description:
      "The National African American Gun Association is the largest Black firearms organization in the United States. It specializes in firearms training, marksmanship and self-defense education, and a nationwide network of instructors and chapters.",
    note: null,
    colorado_contact: false,
    sort_order: 50,
  },
  {
    slug: "nagr",
    name: "National Association for Gun Rights (NAGR)",
    category: "advocacy",
    url: "https://gunrights.org/",
    description:
      "The National Association for Gun Rights is a grassroots advocacy organization with millions of members working to defend Second Amendment rights. It specializes in legislative and electoral engagement, bill-watching, and legal challenges to gun-control measures.",
    note: "Colorado contact: NAGR National Office, P.O. Box 1776, Loveland, CO — (970) 460-9010, info@gunrights.org.",
    colorado_contact: true,
    sort_order: 60,
  },
  {
    slug: "goa",
    name: "Gun Owners of America (GOA)",
    category: "advocacy",
    url: "https://www.gunowners.org/",
    description:
      "Gun Owners of America is a national nonprofit advocacy organization focused on defending the constitutional right to keep and bear arms. It specializes in state legislative tracking, Second Amendment Preservation Act standards, and litigation support for gun owners across the country.",
    note: null,
    colorado_contact: false,
    sort_order: 70,
  },
  {
    slug: "wfgr",
    name: "Women for Gun Rights (WfGR)",
    category: "advocacy",
    url: "https://womenforgunrights.org/",
    description:
      "Women for Gun Rights is a nationwide, non-partisan organization of women focused on preserving the Second Amendment. It specializes in firearms education, safety training, and advocacy aimed at the growing demographic of female gun owners.",
    note: "Colorado contact: Barb Miller, Colorado — comilehighgal@gmail.com.",
    colorado_contact: true,
    sort_order: 80,
  },
  {
    slug: "fpc",
    name: "Firearms Policy Coalition (FPC)",
    category: "legal",
    url: "https://www.firearmspolicy.org/",
    description:
      "The Firearms Policy Coalition is a 501(c)(4) nonprofit that pursues gun-rights issues through strategic litigation and grassroots activism. It specializes in high-impact court challenges to gun laws, legislative advocacy, and legal work through its FPC Law division.",
    note: null,
    colorado_contact: false,
    sort_order: 90,
  },
  {
    slug: "saf",
    name: "Second Amendment Foundation (SAF)",
    category: "legal",
    url: "https://saf.org/",
    description:
      "The Second Amendment Foundation is a national nonprofit law firm headquartered in Bellevue, Washington, that has litigated firearms-rights cases for more than 50 years. Its attorneys pursue federal and state court challenges to gun laws, including cases that have reached the U.S. Supreme Court.",
    note: null,
    colorado_contact: false,
    sort_order: 100,
  },
  {
    slug: "mslf",
    name: "Mountain States Legal Foundation (MSLF)",
    category: "legal",
    url: "https://mslegal.org/",
    description:
      "The Mountain States Legal Foundation is a nonprofit pro bono law firm based in Lakewood, Colorado, that litigates constitutional cases across the American West. Its Center to Keep and Bear Arms handles Second Amendment litigation alongside the firm's property rights, energy, and free speech work.",
    note: "Colorado contact: MSLF, 2596 South Lewis Way, Lakewood, CO — 303-292-2021, contact@mslegal.org.",
    colorado_contact: true,
    sort_order: 110,
  },
  {
    slug: "ogvp",
    name: "Colorado Office of Gun Violence Prevention (OGVP)",
    category: "government",
    url: "https://cdphe.colorado.gov/office-of-gun-violence-prevention",
    description:
      "The Office of Gun Violence Prevention is a unit of the Colorado Department of Public Health and Environment created by state law to coordinate the state's gun violence prevention efforts. It runs public awareness campaigns, administers community-based gun violence intervention grants, and maintains a public resource bank of gun violence data and research.",
    note: "Colorado contact: CDPHE, 4300 Cherry Creek Drive South, Denver, CO — 303-692-2000.",
    colorado_contact: true,
    sort_order: 120,
  },
  {
    slug: "coviolence",
    name: "Colorado Bipartisan Violence Report (CBVR)",
    category: "research",
    url: "https://coviolence.org/",
    description:
      "COViolence.org is the home of the Colorado Bipartisan Violence Report (CBVR), a citizen-led, data-driven initiative that presents analysis on violence, trends, and public safety data across the state of Colorado. The site hosts an interactive wiki and a suggestions page where the community can contribute to the report's analysis.",
    note: null,
    colorado_contact: false,
    sort_order: 130,
  },
  {
    slug: "faster",
    name: "FASTER Colorado",
    category: "safety",
    url: "https://fastercolorado.org/",
    description:
      "FASTER Colorado (Faculty/Administrator Safety Training & Emergency Response) is a nonprofit that provides firearm and emergency response training to school employees authorized as security officers under Colorado Revised Statute 18-12-214(3)(b), including the state's required annual training and re-qualification. Founded in 2017, it serves school districts, charter schools, and private schools across the state and also offers law-enforcement-oriented courses.",
    note: "Colorado contact: FASTER Colorado, PO Box 779, Elizabeth, CO — FASTERColorado@gmail.com.",
    colorado_contact: true,
    sort_order: 140,
  },
  {
    slug: "hold-my-guns",
    name: "Hold My Guns",
    category: "safety",
    url: "https://holdmyguns.org/",
    description:
      "Hold My Guns is a community-led network that connects firearm owners with vetted Federal Firearms Licensee retailers offering voluntary, secure, temporary firearm storage. The organization supplies partner stores with legal frameworks and contracts, offers QPR suicide prevention training, and maintains a referral toolkit for clinicians and community members.",
    note: null,
    colorado_contact: false,
    sort_order: 150,
  },
  {
    slug: "cffla-gun-law-bot",
    name: "CFFLA Gun Law Bot",
    category: "tools",
    url: "https://www.cffla.org/gun-laws",
    description:
      "The Gun Laws of Colorado page is CFFLA's free public search tool for Colorado firearms law, letting users look up specific bills, ask plain-language questions, or browse bills, statutes, and rules organized by category. It is part of the Colorado Federal Firearms Licensees Association's public resources, which include GunLawBot, a chat assistant that answers gun-law questions with citations to the underlying law.",
    note: "Colorado contact: CFFLA, Colorado office (Eastlake, CO) — info@cffla.org.",
    colorado_contact: true,
    sort_order: 160,
  },
  {
    slug: "ffl-marketplace",
    name: "FFL Trade Operations Marketplace & Syndication",
    category: "tools",
    url: "https://co2aportal.com/",
    description:
      "Colorado 2A Portal is a trade-compliance and procurement marketplace for Colorado federal firearms licensees, branded as an FFL trade operations marketplace and syndication platform and operated by The Alloi Group. It pairs FFL license and identity verification — including ATF Colorado FFL database searches and restricted-persons attestations — with a members-only marketplace, requiring membership in the Colorado Federal Firearms Licensee Association (CFFLA) or the Renhorne Independence Coalition (RIC).",
    note: null,
    colorado_contact: false,
    sort_order: 170,
  },
  {
    slug: "pink-pistols",
    name: "Pink Pistols",
    category: "community",
    url: "https://www.pinkpistols.org/",
    description:
      "The Pink Pistols is a national organization, operating as a division of Operation Blazing Sword, dedicated to the legal, safe, and responsible use of firearms for self-defense by the gender and sexual minority community. It maintains a nationwide directory of over 1,900 queer-friendly volunteer firearm educators and files amicus briefs in firearms-related legal cases.",
    note: null,
    colorado_contact: false,
    sort_order: 180,
  },
  {
    slug: "liberal-gun-club",
    name: "Liberal Gun Club",
    category: "community",
    url: "https://theliberalgunclub.com/",
    description:
      "The Liberal Gun Club is a national organization that provides a pro-Second Amendment voice for left-of-center gun owners and offers firearms safety and shooting instruction programs for newcomers to the shooting sports. It operates 34 chapters across 38 states, including a Rocky Mountain chapter covering Colorado, Wyoming, Utah, and New Mexico whose president is based in Pueblo, CO.",
    note: null,
    colorado_contact: false,
    sort_order: 190,
  },
  {
    slug: "umbrella-civic",
    name: "Umbrella Civic",
    category: "community",
    url: "https://www.umbrellacivic.com/",
    description:
      "Umbrella Civic is a Colorado-based legislative accountability platform that tracks the attribution chain from legislators through bills, statutes, and rules to the citizens affected by them. It offers AI-powered search across 2,000+ Colorado bills, 10,000+ Colorado Revised Statutes, and 1,000+ Code of Regulations rules, plus voting records for all 100 current state legislators.",
    note: "Colorado contact: Umbrella Civic — umbrellacivic@gmail.com.",
    colorado_contact: true,
    sort_order: 200,
  },
  {
    slug: "co-cares-for-safety",
    name: "Colorado Cares for Safety",
    category: "community",
    url: "https://coloradocaresforsafety.org/",
    description:
      "Colorado Cares for Safety is a Colorado nonprofit (501(c)(3) in formation) that provides free firearm safety education, secure storage, de-escalation, and emergency medical response training to residents statewide. Its programs include safe handling and storage courses, free distribution of storage devices such as cable locks and vehicle boxes, conflict de-escalation skills, and Stop the Bleed certification.",
    note: "Colorado contact: Colorado Cares for Safety — info@coloradocaresforsafety.org.",
    colorado_contact: true,
    sort_order: 210,
  },
  {
    slug: "mental-health",
    name: "Mental health resources",
    category: "health",
    url: "https://cdhs.colorado.gov/behavioral-health",
    description: "Colorado behavioral health entry points. Crisis: 988.",
    note: null,
    colorado_contact: true,
    sort_order: 220,
  },
];

export const FALLBACK_SB25_FAQS: FaqEntry[] = [
  {
    page_key: "sb25-003",
    question: "What does SB25-003 generally require?",
    answer:
      "SB25-003 restricts manufacture, sale, and purchase of specified semiautomatic firearms and rapid-fire devices beginning August 1, 2026, with a permit-to-purchase / training pathway and listed exemptions. Read the enrolled act and CPW / sheriff guidance for current rules.",
    sort_order: 10,
  },
  {
    page_key: "sb25-003",
    question: "Where do I find official class information?",
    answer:
      "Colorado Parks and Wildlife and county sheriffs publish implementing guidance. Confirm class availability with CPW and your county — the table on this page may lag official sources.",
    sort_order: 20,
  },
  {
    page_key: "sb25-003",
    question: "Is availability the same in every county?",
    answer:
      "No. Training and permit logistics vary. Use the county table and verify with local providers and the sheriff.",
    sort_order: 30,
  },
];
