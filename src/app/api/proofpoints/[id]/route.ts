import { resource } from "@/lib/crud";
import { proofPointsCfg } from "@/lib/resources";

const { item } = resource(proofPointsCfg);
export const GET = item.GET;
export const PUT = item.PUT;
export const DELETE = item.DELETE;
