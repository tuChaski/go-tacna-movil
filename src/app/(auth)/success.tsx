import { Redirect } from "expo-router";

/** Los enlaces antiguos de la demostración regresan al acceso público. */
export default function Success() {
  return <Redirect href="/login" />;
}
