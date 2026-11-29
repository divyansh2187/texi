
import React, { useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { registerUser } from "../api/AuthApi";
import { UserDataContext } from "../context/UserContext";

const UserSignup = () => {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { setUser } = useContext(UserDataContext);

  const submitHandler = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const first = firstname.trim();
    const last = lastname.trim();

    if (!first || !last) {
      setError("Please enter your first and last name.");
      return;
    }

    setLoading(true);

    const newUser = {
      fullname: {
        firstname: first,
        lastname: last,
      },
      email: email.trim().toLowerCase(),
      password: pass,
    };

    try {
      const data = await registerUser(newUser);

      if (data?.status === "success" && data?.user) {
        setUser(data.user);
        navigate("/UserHome", { replace: true });
      } else {
        setError(data?.message || "Registration failed. Please try again.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-full mx-auto h-screen flex flex-col gap-3 lg:w-full items-center">
      <div className="w-full bg-black px-4 py-4 text-white">
        <h1 className="text-3xl font-light">texi</h1>
      </div>

      <div className="lg:bg-white h-full lg:w-[30%] w-full px-5 py-4 flex flex-col justify-between lg:rounded-xl lg:scale-85">
        <form className="flex flex-col gap-4" onSubmit={submitHandler}>
          <h3 className="text-2xl font-semibold">Create your account</h3>

          <div className="flex gap-3">
            <input
              className="w-1/2 py-2 bg-[#EEEEEE] px-4 rounded text-lg"
              required
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              type="text"
              autoComplete="given-name"
              placeholder="First name"
            />

            <input
              className="w-1/2 py-2 bg-[#EEEEEE] px-4 rounded text-lg"
              required
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              type="text"
              autoComplete="family-name"
              placeholder="Last name"
            />
          </div>

          <input
            className="w-full py-2 bg-[#EEEEEE] px-4 rounded text-lg"
            required
            value={email}
            type="email"
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
          />

          <input
            className="w-full py-2 bg-[#EEEEEE] px-4 rounded text-lg"
            required
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            type="password"
            autoComplete="new-password"
            placeholder="password"
          />

          {error && (
            <p className="text-red-600 text-sm" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded text-xl bg-black text-white hover:bg-gray-900 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>

          <div className="flex items-center gap-3 my-2">
            <div className="h-[1px] bg-gray-300 w-full"></div>
            <span className="text-gray-500 text-sm">OR</span>
            <div className="h-[1px] bg-gray-300 w-full"></div>
          </div>

          <button
            type="button"
            className="w-full py-3 bg-[#EEEEEE] rounded text-lg flex justify-center items-center gap-3 hover:bg-gray-100"
          >
            <FcGoogle size={22} />
            Continue with Google
          </button>

          <button
            type="button"
            className="w-full py-3 bg-[#EEEEEE] rounded text-lg flex justify-center items-center gap-3 hover:bg-gray-100"
          >
            <FaApple size={22} />
            Continue with Apple
          </button>

          <p className="text-center mt-2">
            Already have an account?{" "}
            <NavLink className="text-amber-400" to="/login">
              Login
            </NavLink>
          </p>
        </form>
      </div>
    </div>
  );
};

export default UserSignup;
