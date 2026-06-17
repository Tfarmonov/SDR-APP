import { resource } from "@/lib/crud";
import { objectionsCfg } from "@/lib/resources";

const { item } = resource(objectionsCfg);
export const GET = item.GET;
export const PUT = item.PUT;
export const DELETE = item.DELETE;
