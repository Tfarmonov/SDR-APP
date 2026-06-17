import { resource } from "@/lib/crud";
import { spinCfg } from "@/lib/resources";

const { collection } = resource(spinCfg);
export const GET = collection.GET;
export const POST = collection.POST;
