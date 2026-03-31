import React, { useState } from "react";
import { authAPI } from "../utils/api";

export default function AdminLogin({ onLoginSuccess }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSignupChange = (e) => {
    setSignupForm({ ...signupForm, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.login(form.email, form.password);

      if (response.data.success) {
        // Save token and admin info to localStorage
        localStorage.setItem("admin_token", response.data.token);
        localStorage.setItem("admin_user", JSON.stringify(response.data.admin));

        // Call the success callback
        onLoginSuccess(response.data.admin);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.signup(
        signupForm.name,
        signupForm.email,
        signupForm.password,
        signupForm.confirmPassword
      );

      if (response.data.success) {
        // Save token and admin info to localStorage
        localStorage.setItem("admin_token", response.data.token);
        localStorage.setItem("admin_user", JSON.stringify(response.data.admin));

        // Call the success callback
        onLoginSuccess(response.data.admin);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md">

        {/* TITLE */}
        <h2 className="text-3xl font-bold text-center text-gray-800">
          {isSignup ? "Create Account" : "Admin Login"}
        </h2>

        <p className="text-gray-500 text-center mt-2">
          {isSignup ? "Join PCM Admin Panel" : "PCM Life Sciences Admin Panel"}
        </p>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* LOGIN FORM */}
        {!isSignup ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              disabled={loading}
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              disabled={loading}
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-400 cursor-pointer"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        ) : (
          /* SIGNUP FORM */
          <form onSubmit={handleSignup} className="mt-6 space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={signupForm.name}
              onChange={handleSignupChange}
              disabled={loading}
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={signupForm.email}
              onChange={handleSignupChange}
              disabled={loading}
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password (min 6 characters)"
              value={signupForm.password}
              onChange={handleSignupChange}
              disabled={loading}
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
              required
            />

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={signupForm.confirmPassword}
              onChange={handleSignupChange}
              disabled={loading}
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-400 cursor-pointer"
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>
        )}

        {/* TOGGLE FORM */}
        <p className="text-center text-gray-600 mt-6 text-sm">
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
            className="text-blue-600 font-semibold ml-2 hover:underline"
          >
            {isSignup ? "Login" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
}