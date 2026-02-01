import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiUpload } from "react-icons/fi";

export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileName, setFileName] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    password: "",
    name_commerceRegister: "",
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => setFormData({ ...formData, name_commerceRegister: reader.result });
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (isSubmitting) return;
  setIsSubmitting(true);
  setError("");

  const { name, phoneNumber, email, password, name_commerceRegister } = formData;
  if (!name || !phoneNumber || !email || !password || !name_commerceRegister) {
    setError("Please fill in all fields.");
    setIsSubmitting(false);
    return;
  }

  try {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
      ...formData,
      role: "vendor", // ensure vendor role
    });

    const { data } = response;

    if (data.token && data.user) {
      // Store all useful info in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.user.email || email);
      localStorage.setItem("name", data.user.name);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("isDeleted", data.user.isDeleted); // usually false

      // Navigate to vendor dashboard
      navigate("/supplier");
    } else {
      setError(data.message || "Registration failed.");
    }

  } catch (err) {
    setError(err.response?.data?.message || "Registration failed.");
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-4">
      <button
        onClick={() => navigate("/")}
        className="absolute top-4 left-4 p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700"
      >
        <FiArrowLeft size={20} />
      </button>

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 relative z-10">
        <h1 className="text-2xl font-bold text-center mb-6">Create Account</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="tel"
            name="phoneNumber"
            placeholder="Phone Number"
            value={formData.phoneNumber}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            name="name_commerceRegister"
            placeholder="name commerce Register"
            value={formData.name_commerceRegister}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <label className="block text-gray-700 font-medium">Upload Commerce Register *</label>
          

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isSubmitting ? "Creating Account..." : "Sign Up"}
          </button>

          {error && <div className="text-red-600 bg-red-100 p-2 rounded text-center">{error}</div>}

          <p className="text-center text-gray-500">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-600 hover:underline font-medium">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
