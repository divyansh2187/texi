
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
    <main className="min-h-screen min-h-[100dvh] w-full bg-[#F5F7F3] flex items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
      <div className="w-full max-w-[1080px] min-h-[620px] overflow-hidden rounded-[28px] bg-white shadow-[0_20px_70px_rgba(23,33,29,0.09)] grid grid-cols-1 lg:grid-cols-2">

        {/* Brand Panel */}
        <section className="hidden lg:flex flex-col justify-between bg-[#17211D] p-12 xl:p-16 text-white relative overflow-hidden">
          <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-12 -bottom-12 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute right-12 bottom-16 h-40 w-40 rounded-full bg-[#D7F36A]/10 blur-3xl" />

          <div className="relative z-10">
            <h1 className="text-4xl font-extrabold tracking-[-2px]">
              texi<span className="text-[#D7F36A]">.</span>
            </h1>
            <p className="mt-3 text-sm text-white/50 tracking-wide">
              YOUR RIDE. YOUR WAY.
            </p>
          </div>

          <div className="relative z-10 max-w-md">
            <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36A] text-[#17211D]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-8 w-8"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  d="M5 17h14l-1.2-7.2a2 2 0 0 0-2-1.8H8.2a2 2 0 0 0-2 1.8L5 17Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M5 13h14M8 17v2m8-2v2" strokeLinecap="round" />
                <circle cx="8" cy="14" r="1" fill="currentColor" />
                <circle cx="16" cy="14" r="1" fill="currentColor" />
              </svg>
            </div>

            <h2 className="text-4xl xl:text-5xl font-semibold leading-[1.15] tracking-[-1.8px]">
              Your next
              <br />
              journey starts
              <br />
              <span className="text-[#D7F36A]">right here.</span>
            </h2>

            <p className="mt-6 max-w-sm text-base leading-7 text-white/60">
              Create your account and enjoy a simpler way to get wherever
              life takes you.
            </p>
          </div>

          <p className="relative z-10 text-xs text-white/35">
            © {new Date().getFullYear()} Texi. All rights reserved.
          </p>
        </section>

        {/* Registration Panel */}
        <section className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-[400px]">

            {/* Mobile Brand */}
            <div className="mb-8 lg:hidden">
              <h1 className="text-3xl font-extrabold tracking-[-1.5px] text-[#17211D]">
                texi<span className="text-[#A6C83E]">.</span>
              </h1>
              <p className="mt-1 text-xs font-medium tracking-[2px] text-[#929C96]">
                YOUR RIDE. YOUR WAY.
              </p>
            </div>

            <div className="mb-7">
              <div className="mb-3 inline-flex rounded-full bg-[#F0F5E5] px-3 py-1.5 text-xs font-semibold text-[#536A24]">
                PASSENGER ACCOUNT
              </div>

              <h2 className="text-3xl sm:text-[34px] font-bold tracking-[-1.5px] text-[#17211D]">
                Create account
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#68746E]">
                Join Texi and make your everyday journeys easier.
              </p>
            </div>

            <form className="flex flex-col gap-4" onSubmit={submitHandler}>
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332D]">
                  Full name
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    className="w-full min-w-0 rounded-xl border border-[#E4E9E3] bg-[#FAFBF9] px-4 py-3.5 text-base sm:text-sm text-[#17211D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#C8D0C8] focus:border-[#A6C83E] focus:bg-white focus:ring-4 focus:ring-[#D7F36A]/20"
                    required
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    type="text"
                    autoComplete="given-name"
                    placeholder="First name"
                  />

                  <input
                    className="w-full min-w-0 rounded-xl border border-[#E4E9E3] bg-[#FAFBF9] px-4 py-3.5 text-base sm:text-sm text-[#17211D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#C8D0C8] focus:border-[#A6C83E] focus:bg-white focus:ring-4 focus:ring-[#D7F36A]/20"
                    required
                    value={lastname}
                    onChange={(e) => setLastname(e.target.value)}
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last name"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-2 block text-sm font-semibold text-[#26332D]"
                >
                  Email address
                </label>

                <input
                  id="signup-email"
                  className="w-full rounded-xl border border-[#E4E9E3] bg-[#FAFBF9] px-4 py-3.5 text-base sm:text-sm text-[#17211D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#C8D0C8] focus:border-[#A6C83E] focus:bg-white focus:ring-4 focus:ring-[#D7F36A]/20"
                  required
                  value={email}
                  type="email"
                  autoComplete="email"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="signup-password"
                  className="mb-2 block text-sm font-semibold text-[#26332D]"
                >
                  Password
                </label>

                <input
                  id="signup-password"
                  className="w-full rounded-xl border border-[#E4E9E3] bg-[#FAFBF9] px-4 py-3.5 text-base sm:text-sm text-[#17211D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#C8D0C8] focus:border-[#A6C83E] focus:bg-white focus:ring-4 focus:ring-[#D7F36A]/20"
                  required
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                />
              </div>

              {/* Error */}
              {error && (
                <div
                  className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3"
                  role="alert"
                >
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
                  </svg>

                  <p className="text-sm leading-5 text-red-600">{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7F36A] px-5 py-4 text-sm font-bold text-[#17211D] shadow-sm transition duration-200 hover:bg-[#C9E85A] hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                        opacity="0.25"
                      />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                    Creating account...
                  </>
                ) : (
                  <>
                    Create your account
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

              {/* Social Login */}
              <div className="flex items-center gap-3 py-1">
                <div className="h-px flex-1 bg-[#E4E9E3]" />
                <span className="text-xs font-medium text-[#929C96]">
                  OR
                </span>
                <div className="h-px flex-1 bg-[#E4E9E3]" />
              </div>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#E4E9E3] bg-white px-4 py-3.5 text-sm font-semibold text-[#26332D] transition hover:border-[#C8D0C8] hover:bg-[#FAFBF9]"
              >
                <FcGoogle size={21} />
                Continue with Google
              </button>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#E4E9E3] bg-white px-4 py-3.5 text-sm font-semibold text-[#26332D] transition hover:border-[#C8D0C8] hover:bg-[#FAFBF9]"
              >
                <FaApple size={21} />
                Continue with Apple
              </button>

              {/* Login Link */}
              <p className="mt-2 text-center text-sm text-[#68746E]">
                Already have an account?{" "}
                <NavLink
                  className="font-semibold text-[#536A24] transition hover:text-[#17211D]"
                  to="/login"
                >
                  Login
                </NavLink>
              </p>
            </form>

            <p className="mt-7 text-center text-xs leading-5 text-[#A0AAA3]">
              By creating an account, you agree to Texi's terms and privacy
              policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default UserSignup;