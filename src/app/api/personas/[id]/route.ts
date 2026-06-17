import { resource } from "@/lib/crud";
import { personasCfg } from "@/lib/resources";

const { item } = resource(personasCfg);
export const GET = item.GET;
export const PUT = item.PUT;
export const DELETE = item.DELETE;
