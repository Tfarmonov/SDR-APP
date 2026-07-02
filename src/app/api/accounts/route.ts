import { resource } from "@/lib/crud";
import { accountsCfg } from "@/lib/resources";

const { collection } = resource(accountsCfg);
export const GET = collection.GET;
export const POST = collection.POST;
