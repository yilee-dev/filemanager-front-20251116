import { useIsAuthenticated } from "@/store/auth-store";
import { ReactNode, useEffect } from "react";
import { useNavigate } from "react-router";

export default function SessionProvider({ children }: { children: ReactNode }) {
  const isAuthenticated = useIsAuthenticated();

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated]);

  return children;
}
