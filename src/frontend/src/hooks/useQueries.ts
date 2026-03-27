import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { T as Report } from "../backend.d";
import { UserRole } from "../backend.d";
import { useActor } from "./useActor";

export type { Report };
export { UserRole };

export function useGetMyReports() {
  const { actor, isFetching } = useActor();
  return useQuery<Report[]>({
    queryKey: ["myReports"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyReports();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMyMobileNumber() {
  const { actor, isFetching } = useActor();
  return useQuery<string | null>({
    queryKey: ["myMobile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyMobileNumber();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) return UserRole.guest;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllPatientMobiles() {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["allMobiles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPatientMobiles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetReportsByMobile(mobile: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Report[]>({
    queryKey: ["reportsByMobile", mobile],
    queryFn: async () => {
      if (!actor || !mobile) return [];
      return actor.getReportsByMobile(mobile);
    },
    enabled: !!actor && !isFetching && !!mobile,
  });
}

export function useSetMyMobileNumber() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (mobile: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setMyMobileNumber(mobile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myMobile"] });
      queryClient.invalidateQueries({ queryKey: ["allMobiles"] });
    },
  });
}

export function useAddReport() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      patientMobile: string;
      title: string;
      reportType: string;
      doctorName: string;
      date: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addReport(
        data.patientMobile,
        data.title,
        data.reportType,
        data.doctorName,
        BigInt(new Date(data.date).getTime()),
        data.description,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reportsByMobile"] });
      queryClient.invalidateQueries({ queryKey: ["myReports"] });
    },
  });
}
