import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/layout/Header";
import { AuthProvider } from "@/components/auth-provider";
import { Dashboard } from "@/pages/Dashboard";
import { StreamView } from "@/pages/StreamView";
import { SharedStream } from "@/pages/SharedStream";
import { Login } from "@/pages/Login";
import { Signup } from "@/pages/Signup";
import { Profile } from "@/pages/Profile";
import { ProtectedRoute } from "@/components/protected-route";
import "./index.css";

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="streamhub-theme">
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-background">
            <Header />
            <main>
              <Routes>
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/stream/:id"
                  element={
                    <ProtectedRoute>
                      <StreamView />
                    </ProtectedRoute>
                  }
                />
                <Route path="/share/:id" element={<SharedStream />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
              </Routes>
            </main>
            <Toaster position="bottom-right" richColors />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
