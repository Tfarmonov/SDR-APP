import { resource } from "@/lib/crud";
import { personasCfg } from "@/lib/resources";

const { collection } = resource(personasCfg);
export const GET = collection.GET;
export const POST = collection.POST;
