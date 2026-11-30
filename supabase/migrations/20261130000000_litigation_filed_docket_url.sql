-- Litigation tracker: add complaint-filed date, official docket page, and
-- pre-description note. `filed` is the exact date the complaint was filed
-- per the filed court documents; `docket_url` is the official court
-- documents (docket) page for that specific case (CourtListener RECAP
-- mirror of the PACER docket); `note` renders before the description
-- (e.g. consolidation history).
alter table public.litigation_cases
  add column if not exists filed text,
  add column if not exists docket_url text,
  add column if not exists note text,
  add column if not exists plaintiffs text,
  add column if not exists defendants text;

update public.litigation_cases set
  filed = 'October 1, 2023',
  docket_url = 'https://www.courtlistener.com/docket/67846039/rocky-mountain-gun-owners-v-polis/',
  plaintiffs = 'Plaintiff: Alicia Garcia',
  defendants = 'Defendant: Jared S. Polis, in his official capacity as Governor of the State of Colorado.',
  summary = 'The complaint challenges C.R.S. § 18-12-115, the “Waiting Period Act” enacted by HB23-1219 and signed by Governor Polis on April 28, 2023, which took effect October 1, 2023. The statute makes it unlawful for a seller to deliver a purchased firearm until the later of three days after the background check is initiated or the Colorado bureau’s approval after completing the check, even if the purchaser passes the check immediately. Garcia alleges the Second Amendment’s plain text covers possessing bearable arms, so the Act is presumptively unconstitutional under Bruen and Colorado cannot point to any historical tradition of purchase waiting periods to justify it, the earliest of which dates to 1923. Garcia alleges that on October 1, 2023 she bought a lever-action .357/.38 Special rifle at Triple J Armory, passed her background check, paid the full price, and took title, but the store refused to deliver the firearm solely because of the Act. Garcia seeks a declaratory judgment that the Act is unconstitutional, a TRO and preliminary and permanent injunction against its enforcement, and remedies and attorneys’ fees under 42 U.S.C. § 1983.',
  updated_at = now()
where slug = 'garcia-v-polis';

update public.litigation_cases set
  filed = 'September 2, 2025',
  docket_url = 'https://www.courtlistener.com/docket/71251750/del-toro-v-polis/',
  plaintiffs = 'Plaintiffs: Israel Del Toro, Kathleen Clayton, Luke Sorensen, Nathanael Skiver, Jason Reeves, Garrett Flicker, and the Colorado State Shooting Association',
  defendants = 'Defendants: Jared Schutz Polis (Governor), Philip Jacob Weiser (Attorney General), and Michael J. Allen (District Attorney, Fourth Judicial District), each in his official capacity',
  summary = 'The complaint challenges the constitutionality of SB25-003, the “Act Concerning the Prohibition of Certain Semiautomatic Firearms and Rapid-Fire Devices,” signed by Governor Polis on April 10, 2025. The Act makes it a crime to manufacture, distribute, transfer, sell, or purchase most specified semiautomatic firearms unless the buyer first obtains a “Firearms Safety Course Eligibility Card” after completing safety courses and passing an instructor-administered exam with a score of at least ninety percent, with that permit-to-purchase scheme taking effect August 1, 2026; it also reclassifies rapid-fire devices such as forced-reset triggers as “dangerous weapons” (a class 5 felony) and bans the transfer, purchase, sale, and possession of large-capacity magazines. Plaintiffs allege the Act’s restrictions on arms-bearing conduct are covered by the Second Amendment’s plain text and are presumptively unconstitutional under Bruen because no relevantly similar historical analogue existed at the Founding. Lead plaintiff Israel Del Toro, a disabled Air Force veteran who lost a hand in an IED blast in Afghanistan, alleges he relies on a forced-reset trigger and an AR-platform pistol with a stabilizing brace that the Act would criminalize, and that the Act provides no accommodation for disabled persons. Plaintiffs seek a declaratory judgment that the Act violates the Second Amendment on its face and as applied, a permanent injunction against enforcement by Governor Polis, Attorney General Weiser, and District Attorney Allen, and damages and attorneys’ fees under 42 U.S.C. § 1983.',
  updated_at = now()
where slug = 'del-toro-v-polis';

-- USA v. Denver and USA v. Colorado were consolidated on 2026-10-30 into
-- 1:26-cv-01929 (lead case). Merge into the single consolidated entry.
update public.litigation_cases set
  title = 'DOJ v. Denver & Colorado',
  docket = '1:26-cv-01929 (lead case, consolidated with 1:26-cv-01950)',
  filed = 'May 5, 2026',
  docket_url = 'https://www.courtlistener.com/docket/73295484/united-states-v-city-and-county-of-denver-colorado/',
  note = 'Originally two separate cases: United States v. City and County of Denver, No. 1:26-cv-01929 (complaint filed May 5, 2026, challenging Denver''s “assault weapons” ordinance) and United States v. State of Colorado, No. 1:26-cv-01950 (complaint filed May 6, 2026, challenging the state magazine ban). Consolidated on October 30, 2026 by Judge S. Kato Crews; 1:26-cv-01929 is the lead case and all future filings are made there.',
  plaintiffs = 'Plaintiff: United States of America',
  defendants = 'Defendants: City and County of Denver, Colorado; Denver Police Department; State of Colorado; Colorado Department of Public Safety',
  summary = 'This consolidated action combines two pattern-or-practice suits brought by the United States under 34 U.S.C. § 12601 of the Violent Crime Control and Law Enforcement Act. The Denver complaint challenges Denver Municipal Code § 38-121(c), which makes it a crime to carry, store, keep, manufacture, sell, or otherwise possess an “assault weapon” — a definition that reaches semiautomatic rifles with magazines holding more than fifteen rounds and which the United States alleges effectively bans AR-15-style rifles with standard-capacity magazines. The Colorado complaint challenges the state magazine ban, C.R.S. § 18-12-302, which makes it a crime to sell, transfer, or possess a magazine with a capacity of more than fifteen rounds, which the United States alleges are in fact the standard-capacity magazines for common firearms such as the AR-15. The United States alleges that both laws target arms in common use and are therefore presumptively unconstitutional under Bruen, and that Denver police officers, the Colorado State Patrol, and the Colorado Bureau of Investigation routinely enforce them, constituting a pattern or practice of depriving persons of their Second Amendment rights. The United States seeks declaratory and injunctive relief under 34 U.S.C. § 12601(b) to end the pattern or practice.',
  timeline = '[{"date":"2026-05-05","label":"USA v. Denver complaint filed (1:26-cv-01929)"},{"date":"2026-05-06","label":"USA v. Colorado complaint filed (1:26-cv-01950)"},{"date":"2026-10-23","label":"Order to show cause re: consolidation (Judge S. Kato Crews)"},{"date":"2026-10-30","label":"Consolidated into 1:26-cv-01929 (lead case); all future filings made there"}]'::jsonb,
  sources = '[{"label":"CourtListener docket (lead case)","url":"https://www.courtlistener.com/docket/73295484/united-states-v-city-and-county-of-denver-colorado/"},{"label":"CourtListener docket (USA v. Colorado)","url":"https://www.courtlistener.com/docket/73301783/united-states-v-state-of-colorado/"},{"label":"DOJ press release (Denver)","url":"https://www.justice.gov/opa/pr/justice-department-sues-city-denver-unconstitutional-weapons-bans"},{"label":"Denver complaint (PDF)","url":"https://www.justice.gov/crt/media/1439466/dl"},{"label":"DOJ press release (Colorado)","url":"https://www.justice.gov/opa/pr/justice-department-sues-state-colorado-unconstitutional-weapons-ban"},{"label":"Colorado complaint (PDF)","url":"https://www.justice.gov/crt/media/1439591/dl"}]'::jsonb,
  updated_at = now()
where slug = 'doj-v-denver';

delete from public.litigation_cases where slug = 'doj-v-colorado';
