
import React, { useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { loginCaptain } from "../api/captainApi";
import { CaptainDataContext } from "../context/CaptainContext";

const CaptainLogin = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { setCaptain } = useContext(CaptainDataContext);

  const submitHandler = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    const captainData = {
      email: email.trim().toLowerCase(),
      password: pass,
    };

    try {
      const response = await loginCaptain(captainData);

      if (response?.status === "success" && response?.captain) {
        setCaptain(response.captain);
        setEmail("");
        setPass("");
        navigate("/CaptainHome", { replace: true });
      } else {
        setError(response?.message || "Login failed. Please try again.");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to login. Please check your connection and try again."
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
              CAPTAIN PARTNER PORTAL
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
                <circle cx="12" cy="8" r="3.5" />
                <path
                  d="M5 20v-1.5a7 7 0 0 1 14 0V20H5Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2 className="text-4xl xl:text-5xl font-semibold leading-[1.15] tracking-[-1.8px]">
              Your drive.
              <br />
              Your time.
              <br />
              <span className="text-[#D7F36A]">Your opportunity.</span>
            </h2>

            <p className="mt-6 max-w-sm text-base leading-7 text-white/60">
              Sign in to manage your captain account and get ready for your
              next ride.
            </p>
          </div>

          <p className="relative z-10 text-xs text-white/35">
            © {new Date().getFullYear()} Texi. All rights reserved.
          </p>
        </section>

        {/* Captain Login Panel */}
        <section className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-[400px]">

            {/* Mobile Brand */}
            <div className="mb-12 lg:hidden">
              <h1 className="text-3xl font-extrabold tracking-[-1.5px] text-[#17211D]">
                texi<span className="text-[#A6C83E]">.</span>
              </h1>
              <p className="mt-1 text-xs font-medium tracking-[2px] text-[#929C96]">
                CAPTAIN PARTNER PORTAL
              </p>
            </div>

            <div className="mb-9">
              <div className="mb-3 inline-flex rounded-full bg-[#F0F5E5] px-3 py-1.5 text-xs font-semibold text-[#536A24]">
                CAPTAIN ACCOUNT
              </div>

              <h2 className="text-3xl sm:text-[34px] font-bold tracking-[-1.5px] text-[#17211D]">
                Welcome back
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#68746E]">
                Sign in to access your captain dashboard.
              </p>
            </div>

            <form className="flex flex-col gap-5" onSubmit={submitHandler}>
              {/* Email */}
              <div>
                <label
                  htmlFor="captain-email"
                  className="mb-2 block text-sm font-semibold text-[#26332D]"
                >
                  Email address
                </label>

                <input
                  id="captain-email"
                  className="w-full rounded-xl border border-[#E4E9E3] bg-[#FAFBF9] px-4 py-3.5 text-base sm:text-sm text-[#17211D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#C8D0C8] focus:border-[#A6C83E] focus:bg-white focus:ring-4 focus:ring-[#D7F36A]/20"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="captain@example.com"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="captain-password"
                  className="mb-2 block text-sm font-semibold text-[#26332D]"
                >
                  Password
                </label>

                <input
                  id="captain-password"
                  className="w-full rounded-xl border border-[#E4E9E3] bg-[#FAFBF9] px-4 py-3.5 text-base sm:text-sm text-[#17211D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#C8D0C8] focus:border-[#A6C83E] focus:bg-white focus:ring-4 focus:ring-[#D7F36A]/20"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="Enter your password"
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

              {/* Login Button */}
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
                    Logging in...
                  </>
                ) : (
                  <>
                    Login to captain account
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

              {/* Registration Link */}
              <p className="text-center text-sm text-[#68746E]">
                New to Texi as a captain?{" "}
                <NavLink
                  className="font-semibold text-[#536A24] transition hover:text-[#17211D]"
                  to="/captain-signup"
                >
                  Register here
                </NavLink>
              </p>
            </form>

            {/* Divider */}
            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E4E9E3]" />
              <span className="text-xs font-medium text-[#929C96]">
                OR
              </span>
              <div className="h-px flex-1 bg-[#E4E9E3]" />
            </div>

            {/* Passenger Login */}
            <NavLink
              to="/login"
              className="group flex w-full items-center justify-between rounded-xl border border-[#E4E9E3] bg-white px-4 py-4 transition duration-200 hover:border-[#D7F36A] hover:bg-[#FAFCF5]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F5E5] text-[#536A24] transition group-hover:bg-[#D7F36A]">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="12" cy="8" r="3.5" />
                    <path
                      d="M5 20v-1.5a7 7 0 0 1 14 0V20H5Z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#17211D]">
                    Login as a passenger
                  </p>
                  <p className="mt-0.5 text-xs text-[#929C96]">
                    Access your passenger account
                  </p>
                </div>
              </div>

              <span className="text-lg text-[#929C96] transition group-hover:translate-x-1 group-hover:text-[#17211D]">
                →
              </span>
            </NavLink>

            <p className="mt-8 text-center text-xs text-[#A0AAA3]">
              By continuing, you agree to Texi's terms and privacy policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default CaptainLogin;