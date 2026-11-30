import { redirect } from "next/navigation";

// USA v. Colorado (1:26-cv-01950) was consolidated into USA v. Denver
// (1:26-cv-01929, lead case) on October 30, 2026. The two entries were
// merged into the single consolidated case.
export default function OldDojColoradoCasePage() {
  redirect("/litigation/doj-v-denver");
}
