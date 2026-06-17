import { resource } from "@/lib/crud";
import { competitorsCfg } from "@/lib/resources";

const { item } = resource(competitorsCfg);
export const GET = item.GET;
export const PUT = item.PUT;
export const DELETE = item.DELETE;
