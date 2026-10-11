import { checkProvider } from "@/lib/ai/provider";
import { getSettings } from "@/lib/store";

export async function GET() {
  const settings = await getSettings();
  return Response.json({ provider: settings.provider, ...(await checkProvider(settings)) });
}
