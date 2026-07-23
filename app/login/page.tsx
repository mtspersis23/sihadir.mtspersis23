"use client";

import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Dummy login, redirect to dashboard
    router.push("/dashboard");
  };

  return (
    <main className="w-full h-screen flex flex-col md:flex-row overflow-hidden bg-background text-on-surface font-body-md">
      {/* Left Side - Branding & Illustration */}
      <div className="hidden md:flex md:w-1/2 lg:w-3/5 bg-primary relative items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-50" 
          style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDJoejRlwLSJxVFVChVZCi369llo_vxh15n7IVRSfj3czSNTME9SFmMEJXbnHYPqGS_8xvIc_-kG-0NMkX7_WMNfzOhwNmJee9RJTfxZgYdegKkkB7nXgAGZjBJo-IbD9qGcUqDSscgYq2zx_J2DAFI7oIPtgk5aIJX-IBcier2qByOQXJD1XhA2J5NZoy2mOjG5GAtZhE6lLgQHFH4f0DpABXXaRJKkmkKTm2rJqWrxt3QuZvCMt-bTLLrAjYNnDAMuVmeIT1kTQ')" }}
        ></div>
        <div className="relative z-10 p-12 text-center text-on-primary max-w-2xl">
          <img 
            alt="MTs Persis 23 Cirengit Logo" 
            className="h-32 w-auto mx-auto drop-shadow-lg mb-12 object-contain" 
            src="/logo-mts-persis.png" 
          />
          <h1 className="text-headline-xl font-headline-xl tracking-tight mb-6 font-bold">SIHADIR</h1>
          <h2 className="text-headline-md font-headline-md opacity-90 mb-8">Management System</h2>
          <p className="text-body-lg font-body-lg opacity-80 font-light">
            Institutional heritage meets modern efficiency. <br />
            Empowering MTs Persis 23 Cirengit with reliable attendance management.
          </p>
        </div>
        {/* Subtle Decorative Elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary-container rounded-full mix-blend-multiply filter blur-3xl opacity-50 transform -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-tertiary-container rounded-full mix-blend-multiply filter blur-3xl opacity-30 transform translate-x-1/3 translate-y-1/3"></div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full md:w-1/2 lg:w-2/5 h-full flex flex-col justify-center px-container-padding sm:px-12 lg:px-24 bg-surface-container-lowest">
        {/* Mobile Header Logo */}
        <div className="md:hidden flex flex-col items-center mb-8 mt-12">
          <img 
            alt="MTs Persis 23 Cirengit Logo" 
            className="h-20 w-auto mb-4 object-contain" 
            src="/logo-mts-persis.png" 
          />
          <h1 className="text-headline-lg font-headline-lg text-primary font-bold">SIHADIR</h1>
        </div>
        
        <div className="w-full max-w-md mx-auto">
          <div className="mb-8 text-center md:text-left">
            <h2 className="text-headline-lg font-headline-lg text-on-surface mb-2 font-bold">Welcome Back</h2>
            <p className="text-body-sm font-body-sm text-on-surface-variant">Please enter your credentials to access the system.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-label-md font-label-md text-on-surface mb-2" htmlFor="email">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                </div>
                <input 
                  autoComplete="email" 
                  className="block w-full pl-10 py-3 text-body-md font-body-md bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all shadow-sm" 
                  id="email" 
                  name="email" 
                  placeholder="name@domain.com" 
                  required 
                  type="email" 
                />
              </div>
            </div>

            <div>
              <label className="block text-label-md font-label-md text-on-surface mb-2" htmlFor="password">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                </div>
                <input 
                  autoComplete="current-password" 
                  className="block w-full pl-10 pr-10 py-3 text-body-md font-body-md bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all shadow-sm" 
                  id="password" 
                  name="password" 
                  placeholder="••••••••" 
                  required 
                  type="password" 
                />
                <button className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-primary transition-colors focus:outline-none cursor-pointer" type="button">
                  <span className="material-symbols-outlined text-[20px]">visibility_off</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input 
                  className="h-4 w-4 text-primary focus:ring-primary border-outline-variant rounded bg-surface-container-lowest cursor-pointer" 
                  id="remember-me" 
                  name="remember-me" 
                  type="checkbox" 
                />
                <label className="ml-2 block text-label-sm font-label-sm text-on-surface-variant cursor-pointer" htmlFor="remember-me">
                  Remember me
                </label>
              </div>
              <div className="text-label-sm font-label-sm">
                <a className="font-medium text-primary hover:text-primary-fixed-dim transition-colors" href="#">
                  Forgot Password?
                </a>
              </div>
            </div>

            <div className="pt-2">
              <button 
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-label-md font-label-md font-bold text-on-primary bg-primary hover:bg-primary-container focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all hover:-translate-y-0.5 transform duration-200 cursor-pointer" 
                type="submit"
              >
                Log In
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-label-sm font-label-sm text-on-surface-variant">
              © 2026 MTs Persis 23 Cirengit. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
