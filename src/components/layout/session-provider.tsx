// src/layouts/AuthShell.tsx
import { Outlet, Link, useNavigate } from "react-router";
import {
  useAuthActions,
  useIsAuthenticated,
  useMember,
} from "@/store/auth-store";
import { useSignOutMutation } from "@/hooks/mutations/use-auth-mutation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Folder, LogIn, LogOut } from "lucide-react";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function SessionProvider() {
  const isAuthenticated = useIsAuthenticated();
  const { removeSession } = useAuthActions();
  const member = useMember();
  const navigate = useNavigate();
  const signOutMutation = useSignOutMutation({
    onError: (e) => {
      console.error("sign-out error", e);
    },
  });

  const queryClient = useQueryClient();

  const handleSignOut = () => {
    removeSession(); // zustand
    queryClient.invalidateQueries({ queryKey: ["folders"] });
    queryClient.invalidateQueries({ queryKey: ["files"] });
  };

  useEffect(() => {
    console.log(isAuthenticated);
  }, [isAuthenticated]);

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* 헤더 */}
      <header className="bg-card flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <Folder className="text-primary h-5 w-5" />
          <Link
            to="/"
            className={cn("hover:text-primary text-sm font-semibold")}
          >
            Internal File Manager
          </Link>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {isAuthenticated && member ? (
            <>
              <div className="flex flex-col items-end leading-tight">
                <span className="font-medium">
                  {member.nickname ?? member.email}
                </span>
                <span className="text-muted-foreground text-[11px]">
                  #{member.id}
                </span>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={handleSignOut}
                disabled={signOutMutation.isPending}
              >
                <LogOut className="mr-1 h-3 w-3" />
                로그아웃
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => navigate("/sign-in")}
              >
                <LogIn className="mr-1 h-3 w-3" />
                로그인
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate("/sign-up")}
              >
                회원가입
              </Button>
            </>
          )}
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="w-full flex-1">
        <Outlet />
      </main>
    </div>
  );
}
