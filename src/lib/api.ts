/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

type SecurityBreachCallback = (breach: any) => void;
let breachCallback: SecurityBreachCallback | null = null;

export function setSecurityBreachCallback(cb: SecurityBreachCallback | null) {
  breachCallback = cb;
}

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = typeof input === "string" ? input : (input instanceof URL ? input.toString() : input.url);
  
  const token = localStorage.getItem("nexus_session_token");
  const headers = new Headers(init?.headers || {});
  
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  const response = await fetch(input, {
    ...init,
    headers
  });
  
  if (response.status === 403) {
    try {
      const errorJSON = await response.clone().json();
      if (breachCallback) {
        breachCallback(errorJSON);
      }
    } catch (e) {
      if (breachCallback) {
        breachCallback({
          error: "Access Denied: Claims Level Insufficient",
          requiredClearance: ["admin"],
          currentClearance: "unauthorized",
          requestedEndpoint: url,
          requestedMethod: init?.method || "GET"
        });
      }
    }
  }
  
  return response;
}
