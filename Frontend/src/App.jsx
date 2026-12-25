import { useRef } from "react";
import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/components/auth-provider";
import { I18nProvider } from "@/components/i18n-provider";
import { ConnectionNotice } from "@/components/layout/ConnectionNotice";
import { RouteFocus } from "@/components/layout/RouteFocus";
import { TopBar } from "@/components/layout/TopBar";
import { ProtectedRoute } from "@/components/protected-route";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { Dashboard } from "@/pages/Dashboard";
import { Login } from "@/pages/Login";
import { NotFound } from "@/pages/NotFound";
import { Profile } from "@/pages/Profile";
import { Signup } from "@/pages/Signup";
import { StreamView } from "@/pages/StreamView";
import { WatchStream } from "@/pages/WatchStream";
import "./index.css";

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
              <Routes>
                <Route
                  element={
                    <ProtectedRoute>
                      <Outlet />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/stream/:id" element={<StreamView />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>
                <Route path="/share/:id" element={<WatchStream />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </BrowserRouter>
          <Toaster />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
