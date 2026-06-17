import { resource } from "@/lib/crud";
import { proofPointsCfg } from "@/lib/resources";

const { collection } = resource(proofPointsCfg);
export const GET = collection.GET;
export const POST = collection.POST;
