-- Litigation tracker: add complaint-filed date and official docket page.
-- `filed` is the exact date the complaint was filed per the filed court
-- documents; `docket_url` is the official court documents (docket) page for
-- that specific case (CourtListener RECAP mirror of the PACER docket).
alter table public.litigation_cases
  add column if not exists filed text,
  add column if not exists docket_url text;

update public.litigation_cases set
  filed = 'October 1, 2023',
  docket_url = 'https://www.courtlistener.com/docket/67846039/rocky-mountain-gun-owners-v-polis/',
  parties = 'Plaintiffs: Rocky Mountain Gun Owners; Alicia Garcia. Defendant: Jared S. Polis, in his official capacity as Governor of the State of Colorado.'
where slug = 'garcia-v-polis';

update public.litigation_cases set
  filed = 'September 2, 2025',
  docket_url = 'https://www.courtlistener.com/docket/71251750/del-toro-v-polis/',
  parties = 'Plaintiffs: Israel Del Toro, Kathleen Clayton, Luke Sorensen, Nathanael Skiver, Jason Reeves, Garrett Flicker, and the Colorado State Shooting Association. Defendants: Jared Schutz Polis (Governor), Philip Jacob Weiser (Attorney General), and Michael J. Allen (District Attorney, Fourth Judicial District), each in his official capacity.'
where slug = 'del-toro-v-polis';

update public.litigation_cases set
  filed = 'May 5, 2026',
  docket_url = 'https://www.courtlistener.com/docket/73295484/united-states-v-city-and-county-of-denver-colorado/',
  parties = 'Plaintiff: United States of America. Defendants: City and County of Denver, Colorado; Denver Police Department.'
where slug = 'doj-v-denver';

update public.litigation_cases set
  filed = 'May 6, 2026',
  docket_url = 'https://www.courtlistener.com/docket/73301783/united-states-v-state-of-colorado/',
  parties = 'Plaintiff: United States of America. Defendants: State of Colorado; Colorado Department of Public Safety.'
where slug = 'doj-v-colorado';
