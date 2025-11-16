import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { SessionProvider } from "./components/layout/session-provider";

// const IndexPage = lazy(() => import("@/pages/index-page"));
const RootDirectoryPage = lazy(() => import("@/pages/root-directory-page"));
const SignUpPage = lazy(() => import("@/pages/sign-up-page"));
const SignInPage = lazy(() => import("@/pages/sign-in-page"));

export default function RootRoute() {
  return (
    <Routes>
      <Route>
        <Route
          path="/sign-up"
          element={
            <Suspense>
              <SignUpPage />
            </Suspense>
          }
        />
        <Route
          path="/sign-in"
          element={
            <Suspense>
              <SignInPage />
            </Suspense>
          }
        />
      </Route>
      <Route element={<SessionProvider />}>
        <Route
          path="/"
          element={
            <Suspense>
              <RootDirectoryPage />
            </Suspense>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to={"/"} />} />
    </Routes>
  );
}
