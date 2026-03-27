import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileText,
  Heart,
  LogOut,
  Phone,
  Stethoscope,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetMyMobileNumber,
  useGetMyReports,
  useSetMyMobileNumber,
} from "../hooks/useQueries";
import type { Report } from "../hooks/useQueries";

const REPORT_TYPE_COLORS: Record<string, string> = {
  "Blood Test": "bg-red-100 text-red-700",
  "X-Ray": "bg-purple-100 text-purple-700",
  MRI: "bg-blue-100 text-blue-700",
  "CT Scan": "bg-orange-100 text-orange-700",
  Ultrasound: "bg-teal-100 text-teal-700",
  ECG: "bg-green-100 text-green-700",
  Other: "bg-gray-100 text-gray-700",
};

function ReportCard({ report, index }: { report: Report; index: number }) {
  const colorClass =
    REPORT_TYPE_COLORS[report.reportType] ?? REPORT_TYPE_COLORS.Other;
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card
        data-ocid={`reports.item.${index + 1}`}
        className="shadow-card hover:shadow-md transition-shadow"
      >
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base font-semibold">
              {report.title}
            </CardTitle>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-full flex-shrink-0 ${colorClass}`}
            >
              {report.reportType}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Stethoscope className="w-4 h-4" />
            <span>{report.doctorName}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>
              {new Date(Number(report.date)).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          {report.description && (
            <p className="text-sm text-foreground mt-2 pt-2 border-t border-border">
              {report.description}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function PatientDashboard() {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: mobile, isLoading: mobileLoading } = useGetMyMobileNumber();
  const { data: reports, isLoading: reportsLoading } = useGetMyReports();
  const setMobileMutation = useSetMyMobileNumber();

  const [mobileInput, setMobileInput] = useState("");
  const [editingMobile, setEditingMobile] = useState(false);

  const principalShort = `${identity?.getPrincipal().toString().slice(0, 12)}...`;

  const handleSaveMobile = async () => {
    if (!mobileInput.match(/^[0-9+\-\s]{7,15}$/)) {
      toast.error("Please enter a valid mobile number");
      return;
    }
    try {
      await setMobileMutation.mutateAsync(mobileInput);
      toast.success("Mobile number saved successfully!");
      setEditingMobile(false);
      setMobileInput("");
    } catch {
      toast.error("Failed to save mobile number");
    }
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/medical-logo-transparent.dim_200x200.png"
              alt="MediPortal"
              className="w-9 h-9"
            />
            <span className="font-serif text-xl text-primary">MediPortal</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              <span>{principalShort}</span>
            </div>
            <Button
              data-ocid="header.logout_button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-serif text-foreground mb-1">
            My Health Dashboard
          </h1>
          <p className="text-muted-foreground">
            View and manage your medical reports
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card data-ocid="mobile.card" className="mb-8 shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                Registered Mobile Number
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mobileLoading ? (
                <Skeleton
                  className="h-8 w-48"
                  data-ocid="mobile.loading_state"
                />
              ) : mobile ? (
                <div className="flex items-center justify-between">
                  {editingMobile ? (
                    <div className="flex items-center gap-3 flex-1">
                      <Input
                        data-ocid="mobile.input"
                        value={mobileInput}
                        onChange={(e) => setMobileInput(e.target.value)}
                        placeholder="Enter new mobile number"
                        className="max-w-xs"
                      />
                      <Button
                        data-ocid="mobile.save_button"
                        size="sm"
                        onClick={handleSaveMobile}
                        disabled={setMobileMutation.isPending}
                      >
                        Save
                      </Button>
                      <Button
                        data-ocid="mobile.cancel_button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingMobile(false);
                          setMobileInput("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-lg">{mobile}</span>
                        <Badge variant="secondary" className="text-xs">
                          Verified
                        </Badge>
                      </div>
                      <Button
                        data-ocid="mobile.edit_button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingMobile(true);
                          setMobileInput(mobile);
                        }}
                      >
                        Update
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 text-amber-600 mb-4">
                    <AlertCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      No mobile number registered. Please add one to view your
                      reports.
                    </span>
                  </div>
                  <div className="flex items-end gap-3">
                    <div className="flex-1 max-w-xs">
                      <Label
                        htmlFor="mobile-input"
                        className="text-sm mb-1 block"
                      >
                        Mobile Number
                      </Label>
                      <Input
                        id="mobile-input"
                        data-ocid="mobile.input"
                        value={mobileInput}
                        onChange={(e) => setMobileInput(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                      />
                    </div>
                    <Button
                      data-ocid="mobile.submit_button"
                      onClick={handleSaveMobile}
                      disabled={setMobileMutation.isPending || !mobileInput}
                    >
                      {setMobileMutation.isPending
                        ? "Saving..."
                        : "Save Number"}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <div>
          <div className="flex items-center gap-2 mb-5">
            <FileText className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-serif">My Medical Reports</h2>
            {reports && reports.length > 0 && (
              <Badge variant="secondary">{reports.length}</Badge>
            )}
          </div>

          {reportsLoading ? (
            <div
              data-ocid="reports.loading_state"
              className="grid gap-4 sm:grid-cols-2"
            >
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          ) : !mobile ? (
            <Card data-ocid="reports.empty_state" className="text-center py-12">
              <CardContent>
                <Phone className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  Register your mobile number above to see your reports
                </p>
              </CardContent>
            </Card>
          ) : reports && reports.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {reports.map((r, i) => (
                <ReportCard key={Number(r.reportId)} report={r} index={i} />
              ))}
            </div>
          ) : (
            <Card data-ocid="reports.empty_state" className="text-center py-12">
              <CardContent>
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium text-foreground mb-1">
                  No reports yet
                </p>
                <p className="text-sm text-muted-foreground">
                  Your doctor will add reports to your profile. Check back
                  later.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <footer className="border-t border-border mt-16 py-6 text-center text-xs text-muted-foreground">
        <div className="flex items-center justify-center gap-1">
          <span>© {new Date().getFullYear()}. Built with</span>
          <Heart className="w-3 h-3 text-destructive" fill="currentColor" />
          <span>using</span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
