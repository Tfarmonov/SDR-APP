import { resource } from "@/lib/crud";
import { accountsCfg } from "@/lib/resources";

const { item } = resource(accountsCfg);
export const GET = item.GET;
export const PUT = item.PUT;
export const DELETE = item.DELETE;
