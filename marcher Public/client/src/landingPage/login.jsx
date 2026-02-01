import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";

export default function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  setError("");

  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/auth/login`,
      { email, password },
      { headers: { "Content-Type": "application/json" } }
    );

    const { data } = response;

    // Store all useful info in localStorage
    localStorage.setItem("token", data.token);
    localStorage.setItem("email", data.user.email || email); // store email too
    localStorage.setItem("name", data.user.name);
    localStorage.setItem("role", data.user.role);           // store role
    localStorage.setItem("isDeleted", data.user.isDeleted); // store status

    // Navigate based on role
    if (data.user.role === "admin") navigate("/admin");
    else if (data.user.role === "vendor") navigate("/supplier");
    else if (data.user.isDeleted) setError("Your account has been deactivated by Admin.");
    else navigate("/register");

  } catch (err) {
    setError(err.response?.data?.message || "Invalid credentials. Please try again.");
  } finally {
    setIsLoading(false);
  }
};


  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 relative px-4">
      <button
        onClick={() => navigate("/")}
        className="absolute top-4 left-4 p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700"
      >
        <FiArrowLeft size={20} />
      </button>

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 relative z-10">
        <h1 className="text-2xl font-bold text-center mb-2">Welcome Back</h1>
        <p className="text-center text-gray-500 mb-6">Sign in to access your account</p>

        <form onSubmit={submit} className="space-y-4">
          <div className="relative">
            <FiMail className="absolute left-3 top-3 text-gray-400" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="relative">
            <FiLock className="absolute left-3 top-3 text-gray-400" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              className="absolute right-3 top-2.5 text-gray-400"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>

          <div className="text-right">
            <Link to="/forgot-password" className="text-blue-600 text-sm hover:underline">
              Forgot password?
            </Link>
          </div>
           
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
   
            
          {error && (
            <div className="text-red-600 text-sm bg-red-100 p-2 rounded text-center">{error}</div>
          )}

          <p className="text-center text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="text-blue-600 hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
