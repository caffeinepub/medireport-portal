import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  /// Types
  module Report {
    public type T = {
      reportId : Nat;
      patientMobile : Text;
      title : Text;
      reportType : Text;
      doctorName : Text;
      date : Int;
      description : Text;
    };

    public func compareByDate({ date = d1 } : T, { date = d2 } : T) : Order.Order {
      Int.compare(d1, d2);
    };
  };

  /// Users
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Mobiles by user
  let userMobiles = Map.empty<Principal, Text>();

  // Reports by mobile
  let reportMap = Map.empty<Text, [Report.T]>();

  var nextReportId = 1;

  /// Set user's own mobile number
  public shared ({ caller }) func setMyMobileNumber(mobile : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only patients can set mobile number");
    };
    if (not (mobile.startsWith(#char '+'))) {
      Runtime.trap("Mobile number must start with country code (+...)");
    };
    userMobiles.add(caller, mobile);
  };

  /// Get user's own mobile number
  public query ({ caller }) func getMyMobileNumber() : async ?Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view mobile number");
    };
    userMobiles.get(caller);
  };

  /// Admin adds report for specified mobile
  public shared ({ caller }) func addReport(patientMobile : Text, title : Text, reportType : Text, doctorName : Text, date : Int, description : Text) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add reports");
    };

    let reportId = nextReportId;
    nextReportId += 1;

    let report : Report.T = {
      reportId;
      patientMobile;
      title;
      reportType;
      doctorName;
      date;
      description;
    };

    switch (reportMap.get(patientMobile)) {
      case (null) {
        reportMap.add(patientMobile, [report]);
      };
      case (?existingReports) {
        reportMap.add(patientMobile, existingReports.concat([report]));
      };
    };
    reportId;
  };

  /// Admin gets reports (all) for mobile
  public query ({ caller }) func getReportsByMobile(mobile : Text) : async [Report.T] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can get reports for mobile");
    };
    switch (reportMap.get(mobile)) {
      case (null) { [] };
      case (?reports) { reports };
    };
  };

  /// Get all reports for current user (based on mobile)
  public query ({ caller }) func getMyReports() : async [Report.T] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only patients can view reports");
    };
    let mobile = userMobiles.get(caller);
    switch (mobile) {
      case (null) { [] };
      case (?mobileVal) {
        switch (reportMap.get(mobileVal)) {
          case (null) { [] };
          case (?reports) { reports };
        };
      };
    };
  };

  /// Get all registered mobile numbers (admins only)
  public query ({ caller }) func getAllPatientMobiles() : async [Text] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can get all patient mobiles");
    };
    userMobiles.values().toArray();
  };
};
