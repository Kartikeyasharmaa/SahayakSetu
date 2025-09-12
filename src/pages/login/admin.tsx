import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api"; // Axios instance
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // ✅ If already logged in as admin, redirect to dashboard
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (token && user?.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      if (user.role !== "admin") {
        alert("❌ Access denied: You are not an admin.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      alert("✅ Admin login successful!");
      navigate("/admin/dashboard", { replace: true });
    } catch (err: any) {
      alert(err.response?.data?.message || "Login failed. Try again.");
    }
  };

  // ✅ Handle Google OAuth login
  const handleGoogleLogin = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return;

    try {
      const response = await api.post("/auth/google-login", {
        token: credentialResponse.credential,
      });

      const { token, user } = response.data;

      if (user.role !== "admin") {
        alert("❌ Access denied: You are not an admin.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      alert("✅ Admin login successful via Google!");
      navigate("/admin/dashboard", { replace: true });
    } catch (err: any) {
      alert(err.response?.data?.message || "Google login failed.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 via-purple-200 to-indigo-200">
      <div className="bg-white shadow-lg rounded-xl p-10 w-full max-w-md space-y-6">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Admin Login</h2>
        
        {/* Email/Password Login Form */}
        <form className="space-y-5" onSubmit={handleLogin}>
          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="admin@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 rounded-md"
          >
            Login
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center justify-center space-x-2 text-gray-400">
          <span className="h-px w-16 bg-gray-300"></span>
          <span>or</span>
          <span className="h-px w-16 bg-gray-300"></span>
        </div>

        {/* Google Login */}
        <div className="flex justify-center">
          <GoogleLogin onSuccess={handleGoogleLogin} onError={() => alert("Google Login Failed")} />
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
