import { resource } from "@/lib/crud";
import { competitorsCfg } from "@/lib/resources";

const { collection } = resource(competitorsCfg);
export const GET = collection.GET;
export const POST = collection.POST;
