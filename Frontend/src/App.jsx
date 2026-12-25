import { useRef } from "react";
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "@/components/auth-provider";
import { I18nProvider } from "@/components/i18n-provider";
import { ConnectionNotice } from "@/components/layout/ConnectionNotice";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { OwnerPage } from "@/components/layout/OwnerPage";
import { RouteFocus } from "@/components/layout/RouteFocus";
import { TopBar } from "@/components/layout/TopBar";
import { ProtectedRoute } from "@/components/protected-route";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { Login } from "@/pages/Login";
import { NotFound } from "@/pages/NotFound";
import { Signup } from "@/pages/Signup";
import { WatchStream } from "@/pages/WatchStream";
import "./index.css";

function Pages() {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary resetKey={pathname}>
      <Routes>
        <Route
          element={
            <ProtectedRoute>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<OwnerPage name="Dashboard" />} />
          <Route path="/stream/:id" element={<OwnerPage name="StreamView" />} />
          <Route path="/profile" element={<OwnerPage name="Profile" />} />
        </Route>
        <Route path="/share/:id" element={<WatchStream />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}

function App() {
  const contentRef = useRef(null);

  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <BrowserRouter>
            <TopBar />
            <ConnectionNotice />
            <RouteFocus targetRef={contentRef} />
            <main
              ref={contentRef}
              id="content"
              tabIndex={-1}
              className="outline-none"
            >
              <Pages />
            </main>
          </BrowserRouter>
          <Toaster />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
