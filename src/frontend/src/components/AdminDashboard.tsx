import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  FileText,
  Heart,
  Loader2,
  LogOut,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddReport,
  useGetAllPatientMobiles,
  useGetReportsByMobile,
} from "../hooks/useQueries";
import type { Report } from "../hooks/useQueries";

const REPORT_TYPES = [
  "Blood Test",
  "X-Ray",
  "MRI",
  "CT Scan",
  "Ultrasound",
  "ECG",
  "Other",
];

const REPORT_TYPE_COLORS: Record<string, string> = {
  "Blood Test": "bg-red-100 text-red-700",
  "X-Ray": "bg-purple-100 text-purple-700",
  MRI: "bg-blue-100 text-blue-700",
  "CT Scan": "bg-orange-100 text-orange-700",
  Ultrasound: "bg-teal-100 text-teal-700",
  ECG: "bg-green-100 text-green-700",
  Other: "bg-gray-100 text-gray-700",
};

interface AddReportFormData {
  patientMobile: string;
  title: string;
  reportType: string;
  doctorName: string;
  date: string;
  description: string;
}

const EMPTY_FORM: AddReportFormData = {
  patientMobile: "",
  title: "",
  reportType: "",
  doctorName: "",
  date: "",
  description: "",
};

function ReportRow({ report, index }: { report: Report; index: number }) {
  const colorClass =
    REPORT_TYPE_COLORS[report.reportType] ?? REPORT_TYPE_COLORS.Other;
  return (
    <TableRow data-ocid={`reports.item.${index + 1}`}>
      <TableCell className="font-medium">{report.title}</TableCell>
      <TableCell>
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full ${colorClass}`}
        >
          {report.reportType}
        </span>
      </TableCell>
      <TableCell className="text-muted-foreground">
        {report.doctorName}
      </TableCell>
      <TableCell className="text-muted-foreground">
        {new Date(Number(report.date)).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </TableCell>
      <TableCell className="max-w-xs">
        <p className="text-sm text-muted-foreground truncate">
          {report.description || "—"}
        </p>
      </TableCell>
    </TableRow>
  );
}

export default function AdminDashboard() {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: allMobiles, isLoading: mobilesLoading } =
    useGetAllPatientMobiles();
  const addReportMutation = useAddReport();

  const [searchMobile, setSearchMobile] = useState("");
  const [activeMobile, setActiveMobile] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<AddReportFormData>(EMPTY_FORM);

  const { data: searchResults, isLoading: searchLoading } =
    useGetReportsByMobile(activeMobile);

  const principalShort = `${identity?.getPrincipal().toString().slice(0, 12)}...`;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveMobile(searchMobile.trim());
  };

  const handleMobileClick = (mob: string) => {
    setSearchMobile(mob);
    setActiveMobile(mob);
  };

  const updateForm = (field: keyof AddReportFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.patientMobile ||
      !form.title ||
      !form.reportType ||
      !form.doctorName ||
      !form.date
    ) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      await addReportMutation.mutateAsync(form);
      toast.success("Report added successfully!");
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      if (activeMobile === form.patientMobile) {
        queryClient.invalidateQueries({
          queryKey: ["reportsByMobile", activeMobile],
        });
      }
    } catch {
      toast.error("Failed to add report");
    }
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/medical-logo-transparent.dim_200x200.png"
              alt="MediPortal"
              className="w-9 h-9"
            />
            <div>
              <span className="font-serif text-xl text-primary">
                MediPortal
              </span>
              <Badge variant="secondary" className="ml-2 text-xs gap-1">
                <ShieldCheck className="w-3 h-3" /> Admin
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-muted-foreground">
              {principalShort}
            </span>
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

      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-serif">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage patient reports and records
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <Card className="shadow-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Registered Patients
                </CardTitle>
                <CardDescription className="text-xs">
                  {allMobiles?.length ?? 0} patient(s)
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {mobilesLoading ? (
                  <div
                    data-ocid="patients.loading_state"
                    className="space-y-2 p-4"
                  >
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-8" />
                    ))}
                  </div>
                ) : allMobiles && allMobiles.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {allMobiles.map((mob, i) => (
                      <li key={mob}>
                        <button
                          type="button"
                          data-ocid={`patients.item.${i + 1}`}
                          onClick={() => handleMobileClick(mob)}
                          className={`w-full text-left px-4 py-3 text-sm flex items-center gap-2 hover:bg-accent transition-colors ${
                            activeMobile === mob
                              ? "bg-medical-light font-semibold text-primary"
                              : ""
                          }`}
                        >
                          <Phone className="w-3 h-3 flex-shrink-0" />
                          {mob}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div
                    data-ocid="patients.empty_state"
                    className="p-4 text-center text-sm text-muted-foreground"
                  >
                    No patients registered yet
                  </div>
                )}
              </CardContent>
            </Card>
          </aside>

          <div className="lg:col-span-3 space-y-6">
            <Card className="shadow-card">
              <CardContent className="pt-5">
                <form onSubmit={handleSearch} className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      data-ocid="search.input"
                      value={searchMobile}
                      onChange={(e) => setSearchMobile(e.target.value)}
                      placeholder="Search by patient mobile number..."
                      className="pl-9"
                    />
                  </div>
                  <Button
                    data-ocid="search.primary_button"
                    type="submit"
                    className="gap-2"
                  >
                    <Search className="w-4 h-4" /> Search
                  </Button>
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        type="button"
                        data-ocid="add_report.open_modal_button"
                        variant="secondary"
                        className="gap-2"
                      >
                        <Plus className="w-4 h-4" /> Add Report
                      </Button>
                    </DialogTrigger>
                    <DialogContent
                      data-ocid="add_report.dialog"
                      className="max-w-lg"
                    >
                      <DialogHeader>
                        <DialogTitle>Add Medical Report</DialogTitle>
                      </DialogHeader>
                      <form
                        onSubmit={handleAddReport}
                        className="space-y-4 mt-2"
                      >
                        <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2">
                            <Label htmlFor="pmobile">Patient Mobile *</Label>
                            <Input
                              id="pmobile"
                              data-ocid="add_report.input"
                              value={form.patientMobile}
                              onChange={(e) =>
                                updateForm("patientMobile", e.target.value)
                              }
                              placeholder="+91 98765 43210"
                            />
                          </div>
                          <div className="col-span-2">
                            <Label htmlFor="rtitle">Report Title *</Label>
                            <Input
                              id="rtitle"
                              value={form.title}
                              onChange={(e) =>
                                updateForm("title", e.target.value)
                              }
                              placeholder="e.g. Complete Blood Count"
                            />
                          </div>
                          <div>
                            <Label htmlFor="rtype">Report Type *</Label>
                            <Select
                              onValueChange={(v) => updateForm("reportType", v)}
                              value={form.reportType}
                            >
                              <SelectTrigger
                                data-ocid="add_report.select"
                                id="rtype"
                              >
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                              <SelectContent>
                                {REPORT_TYPES.map((t) => (
                                  <SelectItem key={t} value={t}>
                                    {t}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="rdate">Date *</Label>
                            <Input
                              id="rdate"
                              type="date"
                              value={form.date}
                              onChange={(e) =>
                                updateForm("date", e.target.value)
                              }
                            />
                          </div>
                          <div className="col-span-2">
                            <Label htmlFor="rdoctor">Doctor Name *</Label>
                            <Input
                              id="rdoctor"
                              value={form.doctorName}
                              onChange={(e) =>
                                updateForm("doctorName", e.target.value)
                              }
                              placeholder="Dr. Priya Sharma"
                            />
                          </div>
                          <div className="col-span-2">
                            <Label htmlFor="rdesc">Description</Label>
                            <Textarea
                              id="rdesc"
                              data-ocid="add_report.textarea"
                              value={form.description}
                              onChange={(e) =>
                                updateForm("description", e.target.value)
                              }
                              placeholder="Add clinical notes, findings, recommendations..."
                              rows={3}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            data-ocid="add_report.cancel_button"
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setDialogOpen(false);
                              setForm(EMPTY_FORM);
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            data-ocid="add_report.submit_button"
                            type="submit"
                            disabled={addReportMutation.isPending}
                          >
                            {addReportMutation.isPending ? (
                              <>
                                <Loader2 className="mr-2 w-4 h-4 animate-spin" />{" "}
                                Saving...
                              </>
                            ) : (
                              "Add Report"
                            )}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </form>
              </CardContent>
            </Card>

            {activeMobile ? (
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    Reports for{" "}
                    <span className="font-mono text-primary">
                      {activeMobile}
                    </span>
                  </CardTitle>
                  {searchResults && (
                    <CardDescription>
                      {searchResults.length} report(s) found
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="p-0">
                  {searchLoading ? (
                    <div
                      data-ocid="reports.loading_state"
                      className="p-4 space-y-2"
                    >
                      {[1, 2].map((i) => (
                        <Skeleton key={i} className="h-12" />
                      ))}
                    </div>
                  ) : searchResults && searchResults.length > 0 ? (
                    <div className="overflow-x-auto">
                      <Table data-ocid="reports.table">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Doctor</TableHead>
                            <TableHead className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> Date
                            </TableHead>
                            <TableHead>Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {searchResults.map((r, i) => (
                            <ReportRow
                              key={Number(r.reportId)}
                              report={r}
                              index={i}
                            />
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div
                      data-ocid="reports.empty_state"
                      className="text-center py-12"
                    >
                      <Stethoscope className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">
                        No reports found for this mobile number
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card
                data-ocid="search.empty_state"
                className="text-center py-16 shadow-card"
              >
                <CardContent>
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="font-medium text-foreground mb-1">
                    Search for a patient
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Enter a mobile number above or click a patient from the
                    sidebar
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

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
