"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useRouter } from "next/navigation";
import { Label } from "./ui/label";
import { GraduationCap, HelpCircle } from "lucide-react";
import { sendOtpMail } from "../lib/email";
interface LoginProps {
  onLogin: (user: {
    role: "student" | "instructor" | "admin";
    uniqueId: string;
  }) => void;
}
export function normalizeLoginId(loginId: string): string {
  return loginId.split("@")[0].toLowerCase();
}

export function isStudentLoginId(loginId: string): boolean {
  return /^[0-9]{4}[a-z]{2,4}[0-9]{3,4}$/i.test(loginId);
}

export function isFacultyAdvisorLoginId(loginId: string): boolean {
  return /^advisor[0-9]+$/i.test(loginId);
}

export function isInstructorLoginId(loginId: string): boolean {
  return /^ins[0-9]{3}$/i.test(loginId);
}



export function Login({ onLogin }: LoginProps) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const[error, setError] = useState("");
  const router = useRouter();
  const[otpMode,setotpMode] = useState(false);
  const[otpSent,setotpSent] = useState(false);
  const[otp,setOtp] = useState("");

  async function handleotplogin(e: React.FormEvent){
    setError("");

    const res = await fetch("/api/auth/otp/send",{
      method:"POST",
      headers: {"Content-Type":"application/json"},
      body:JSON.stringify({loginId}),
    });

    if(!res.ok){
      setError("Failed to send otp!");
      return;
  }

  setotpSent(true);
  }

  async function verifyOtp(){
    setError("");

    const normalizedLoginId = normalizeLoginId(loginId);
    const res = await fetch("/api/auth/otp/recv",
      {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({loginId,otp}),
      }
    );

    if(!res.ok){
      setError("Failed to match the otp!");
    }

    sessionStorage.setItem("loginId", normalizedLoginId);

  const me = await fetch("/api/me").then((r) => r.json());

  if (isStudentLoginId(normalizedLoginId)) {
    router.push(`/students/${me.uuid}`);
    sessionStorage.setItem("loginId", normalizedLoginId.toUpperCase());
  } else if (isFacultyAdvisorLoginId(normalizedLoginId)) {
    router.push(`/faculty_advisor/${me.uuid}`);
  } else if (isInstructorLoginId(normalizedLoginId)) {
    router.push(`/instructor/${me.uuid}`);
    sessionStorage.setItem("loginId", normalizedLoginId.toUpperCase());
  } else {
    setError("Unknown user role");
  }
}




  async function handlemailogin(e: React.FormEvent) {
  e.preventDefault();
  setError("");

  const normalizedLoginId = normalizeLoginId(loginId);

  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ loginId: loginId, password }),
  });

  if (!res.ok) {
    setError("Invalid credentials!");
    return;
  }

  sessionStorage.setItem("loginId", normalizedLoginId);

  const me = await fetch("/api/me").then((r) => r.json());

  if (isStudentLoginId(normalizedLoginId)) {
    router.push(`/students/${me.uuid}`);
    sessionStorage.setItem("loginId", normalizedLoginId.toUpperCase());
  } else if (isFacultyAdvisorLoginId(normalizedLoginId)) {
    router.push(`/faculty_advisor/${me.uuid}`);
  } else if (isInstructorLoginId(normalizedLoginId)) {
    router.push(`/instructor/${me.uuid}`);
    sessionStorage.setItem("loginId", normalizedLoginId.toUpperCase());
  } else {
    setError("Unknown user role");
  }
}

  



  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-[#5D9E9C] text-white px-6 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-6" />
            <span className="font-semibold text-lg">AcadStack</span>
          </div>
          <button className="flex items-center gap-1 text-sm hover:bg-white/10 px-3 py-1.5 rounded transition-colors">
            <HelpCircle className="size-4" />
            <span>Help</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-12 items-center justify-center">
          {/* Left side - Login Form */}
          <div className="w-full max-w-sm">
            <div className="bg-white rounded-lg shadow-lg p-8 border border-slate-200">
              <h2 className="text-xl font-semibold mb-6 text-slate-800">Login</h2>
              
              <form onSubmit={handlemailogin} className="space-y-5">
                <div className="space-y-2 text-black">
                  <Label htmlFor="loginId" className="text-sm text-slate-700 ">
                    Login ID:
                  </Label>
                  <Input
                    id="loginId"
                    type="text"
                    placeholder="Your login ID"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    className="w-full"
                    required
                  />
                </div>

                {!otpMode && (
                      <div className="space-y-2 text-black">
                        <Label htmlFor="password">Password:</Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="Your password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full"
                          required
                        />
                      </div>
                    )}

                    {otpMode && otpSent && (
                      <div className="space-y-2 text-black">
                        <Label htmlFor="otp">OTP:</Label>
                        <Input
                          id="otp"
                          type="text"
                          placeholder="Enter OTP"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          className="w-full"
                        />
                      </div>
                    )}


                <div className="flex gap-3 pt-2">
                  {!otpMode && (
                  <Button type="submit" className="bg-[#5D9E9C] hover:bg-[#4D8E8C]">
                    Submit
                  </Button>
                )}

                {otpMode && !otpSent && (
                  <Button type="button" onClick={handleotplogin} className="bg-[#5D9E9C] hover:bg-[#4D8E8C]">
                    Send OTP
                  </Button>
                )}

                {otpMode && otpSent && (
                  <Button type="button" onClick={verifyOtp} className="bg-[#5D9E9C] hover:bg-[#4D8E8C]">
                    Verify OTP
                  </Button>
                )}

                  
                </div>

                <div className="flex gap-4 text-sm pt-2">
                  <button
                    type="button"
                    className="text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    [Password Reset]
                  </button>
                  <button
                  onClick={()=>{
                    setotpMode(!otpMode);
                    setotpSent(false);
                    setOtp("");
                    setPassword("");
                    setError("");  
                  }
                  }
                    type="button"
                    className="text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    {otpMode ? "Login with Password" : "Login with OTP"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right side - Tagline */}
          <div className="w-full max-w-md text-center lg:text-left">
            <h1 className="text-4xl font-bold text-slate-800 mb-4">
              A System For Managing Academic Information
            </h1>
            <p className="text-sm text-red-600 mb-6">
              By proceeding with the login you agree to the{" "}
              <a href="#" className="underline hover:text-red-700">
                terms of use
              </a>{" "}
              of this service.
            </p>
            <div className="bg-white/50 backdrop-blur-sm rounded-lg p-6 border border-slate-200 shadow-sm">
              <p className="text-slate-600 text-sm leading-relaxed">
                Efficiently manage courses, programs, students, instructors, enrollments, 
                and attendance data to derive actionable analytics for your university.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-300 text-center py-4 text-sm">
        <p>© 2026 AcadStack. All rights reserved.</p>
      </footer>
    </div>
  );
}
