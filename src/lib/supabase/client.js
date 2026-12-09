
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.https://ilbkxipejveggaqsgxpo.supabase.co,
    process.env.sb_publishable_evPYiiX5AsHYGAPCJrRs_A_VFmLbsTT
  );
}
