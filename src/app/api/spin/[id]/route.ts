import { resource } from "@/lib/crud";
import { spinCfg } from "@/lib/resources";

const { item } = resource(spinCfg);
export const GET = item.GET;
export const PUT = item.PUT;
export const DELETE = item.DELETE;
