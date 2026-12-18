import { useContext } from "react";
import { CustomerAuthContext } from "./CustomerAuthContext.js";

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}
