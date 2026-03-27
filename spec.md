# MediReport Portal

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- User login (patients and admin) with role-based access
- Patient profile linked to mobile number
- Medical reports management: admin can upload/add reports for a patient by mobile number
- Patient dashboard: after login, patient sees their own medical reports
- Admin dashboard: can search patient by mobile number, add/view reports
- Report fields: title, date, doctor name, description/notes, report type (blood test, X-ray, MRI, etc.)

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: authorization component for login, user profiles with mobile number, reports data store
2. Backend APIs: createReport, getReportsByMobile, getMyReports, searchPatientByMobile
3. Frontend: Login page, Patient dashboard (view own reports), Admin dashboard (add reports, search by mobile)
