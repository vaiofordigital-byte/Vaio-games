import { Routes, Route, BrowserRouter, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import "@/App.css";

import { AuthProvider, useAuth } from "@/lib/auth-context";
import NavBar from "@/components/vaio/NavBar";
import Footer from "@/components/vaio/Footer";

import Home from "@/pages/Home";
import Marketplace from "@/pages/Marketplace";
import PromptDetail from "@/pages/PromptDetail";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Submit from "@/pages/Submit";
import Dashboard from "@/pages/Dashboard";
import CreatorDashboard from "@/pages/CreatorDashboard";
import Saved from "@/pages/Saved";
import Liked from "@/pages/Liked";
import Recent from "@/pages/Recent";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import Pricing from "@/pages/Pricing";
import CategoryPage from "@/pages/CategoryPage";
import NotFound from "@/pages/NotFound";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center text-white/60">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Shell() {
  return (
    <div className="App relative min-h-screen bg-vaio vaio-noise text-foreground">
      <NavBar />
      <main className="relative z-10 pt-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/prompt/:id" element={<PromptDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/u/:username" element={<Profile />} />
          <Route path="/submit" element={<ProtectedRoute><Submit /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/creator" element={<ProtectedRoute><CreatorDashboard /></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
          <Route path="/liked" element={<ProtectedRoute><Liked /></ProtectedRoute>} />
          <Route path="/recent" element={<ProtectedRoute><Recent /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(15, 18, 32, 0.92)",
            border: "1px solid rgba(255,255,255,0.10)",
            color: "#F4F6FF",
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
