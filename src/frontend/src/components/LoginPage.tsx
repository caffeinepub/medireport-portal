import { Button } from "@/components/ui/button";
import { Activity, FileText, Heart, Loader2, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus, identity } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";
  const isAuthenticated = !!identity;

  const features = [
    {
      icon: FileText,
      label: "View Medical Reports",
      desc: "Access all your lab results and diagnostics",
    },
    {
      icon: Activity,
      label: "Track Health History",
      desc: "Monitor your medical history over time",
    },
    {
      icon: Shield,
      label: "Secure & Private",
      desc: "Your data is encrypted and protected",
    },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col justify-center items-center p-12 text-primary-foreground">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-md"
        >
          <div className="flex items-center gap-3 mb-10">
            <img
              src="/assets/generated/medical-logo-transparent.dim_200x200.png"
              alt="MediPortal Logo"
              className="w-16 h-16 rounded-2xl bg-primary-foreground/10 p-2"
            />
            <div>
              <h1 className="text-3xl font-serif">MediPortal</h1>
              <p className="text-primary-foreground/70 text-sm">
                Your Health, Your Records
              </p>
            </div>
          </div>

          <h2 className="text-4xl font-serif leading-tight mb-6">
            Access your medical records anytime, anywhere.
          </h2>
          <p className="text-primary-foreground/80 mb-10 leading-relaxed">
            A secure patient portal built on the Internet Computer. Login once
            and access all your lab reports, diagnostics, and doctor notes.
          </p>

          <div className="space-y-6">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary-foreground/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold">{label}</p>
                  <p className="text-primary-foreground/70 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <img
              src="/assets/generated/medical-logo-transparent.dim_200x200.png"
              alt="MediPortal Logo"
              className="w-12 h-12"
            />
            <h1 className="text-2xl font-serif text-primary">MediPortal</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-2">
              Welcome back
            </h2>
            <p className="text-muted-foreground">
              Sign in to access your medical records
            </p>
          </div>

          <div className="bg-medical-light rounded-2xl p-6 mb-8 border border-primary/10">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-semibold text-foreground text-sm">
                Secure Authentication
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              We use Internet Identity for passwordless, cryptographically
              secure login. No passwords to remember — just one click.
            </p>
          </div>

          <Button
            data-ocid="login.primary_button"
            onClick={() => login()}
            disabled={isLoggingIn || isAuthenticated}
            className="w-full h-12 text-base font-semibold rounded-xl"
            size="lg"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>Sign In Securely</>
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground mt-6">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>

          <div className="mt-12 pt-8 border-t border-border">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Heart className="w-3 h-3 text-destructive" fill="currentColor" />
              <span>
                © {new Date().getFullYear()}. Built with love using{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  caffeine.ai
                </a>
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
