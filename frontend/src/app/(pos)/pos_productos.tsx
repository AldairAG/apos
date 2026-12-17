import { Redirect } from "expo-router";
import { ROUTES } from "@/routes/routes";

export default function PosProductosRedirect() {
  return <Redirect href={ROUTES.POS.HOME as any} />;
}
