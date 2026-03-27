import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface T {
    title: string;
    date: bigint;
    patientMobile: string;
    description: string;
    reportType: string;
    doctorName: string;
    reportId: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    /**
     * / Admin adds report for specified mobile
     */
    addReport(patientMobile: string, title: string, reportType: string, doctorName: string, date: bigint, description: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    /**
     * / Get all registered mobile numbers (admins only)
     */
    getAllPatientMobiles(): Promise<Array<string>>;
    getCallerUserRole(): Promise<UserRole>;
    /**
     * / Get user's own mobile number
     */
    getMyMobileNumber(): Promise<string | null>;
    /**
     * / Get all reports for current user (based on mobile)
     */
    getMyReports(): Promise<Array<T>>;
    /**
     * / Admin gets reports (all) for mobile
     */
    getReportsByMobile(mobile: string): Promise<Array<T>>;
    isCallerAdmin(): Promise<boolean>;
    /**
     * / Set user's own mobile number
     */
    setMyMobileNumber(mobile: string): Promise<void>;
}
