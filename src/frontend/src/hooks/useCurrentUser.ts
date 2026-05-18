import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";

export function useCurrentUser(): {
  principal: Principal | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
} {
  const { identity, isAuthenticated, loginStatus } = useInternetIdentity();
  const isInitializing = loginStatus === "initializing";

  const principal =
    isAuthenticated && identity ? identity.getPrincipal() : null;

  return { principal, isAuthenticated, isInitializing };
}
