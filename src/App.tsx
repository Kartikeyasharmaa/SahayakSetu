import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Index from "./pages/Index";
//import UserLogin from "./pages/login/user";
import AdminLogin from "./pages/login/admin";
//import WorkerLogin from "./pages/login/worker";
//import UserRegister from "./pages/register/UserRegister";
import AboutUs from "./pages/AboutUs"; // ✅ About Us page
import ReportStatus from "./pages/ReportStatus"; // ✅ New Status page

// Dashboards
import AdminDashboard from "./pages/dashboard/AdminDashboard";




const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Auth */}
          <Route path="/" element={<Index />} />
        
          <Route path="/login/admin" element={<AdminLogin />} />
       

          {/* Dashboards */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
         
          

          {/* ✅ About Us Page */}
          <Route path="/about" element={<AboutUs />} />
            {/* ✅ Report Status Page */}
          <Route path="/status" element={<ReportStatus />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;    