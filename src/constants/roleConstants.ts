export const SPICE = 'SPICE';
export const COMEMR = 'COMEMR';
export const REPORTS = 'REPORTS';
export const INSIGHTS = 'INSIGHTS';

export const spiceRole = {
  spice: 'admin',
  spiceInsights: 'cfr'
};

export const hfAdminRole = 'HEALTH_FACILITY_ADMIN';
export const superAdminRole = 'SUPER_ADMIN';
export const redRisk = 'RED_RISK_USER';
export const peerSupervisor = 'PEER_SUPERVISOR';
export const hf4ReportUser = 'HF4_REPORT_USER';
export const shastiyaKormiRole = 'SHASTIYA_KORMI';
export const poRole = 'PO';
export const foRole = 'FO';
export const areaManagerRole = 'AREA_MANAGER';
export const divisionalManagerRole = 'DIVISIONAL_MANAGER';
export const chcpRole = 'CHCP';
export const heRole = 'HE';
export const nurseRole = 'NURSE';
export const hoRole = 'HO';
// Multi-district admin (UHIS-3578), shown as "DSO" in Bangladesh through its country_role display name. Web only.
// Its access is DISTRICT-scoped on the server (role.geo_scope_level); Division is only a picker on the user form.
// The UI rules keyed on this name (Division picker, health-facility exclusion, manager grouping, Report Admin
// defaults) are the remaining name-based rules for this role.
export const multiDistrictAdminRole = 'MULTI_DISTRICT_ADMIN';
// Program Administrator (UHIS-3850): web only, works in the Workflow Builder. Given from the region's Users page.
export const programAdminRole = 'PROGRAM_ADMIN';
export const technicalTelecounselorRole = 'TECHNICAL_TELECOUNSELOR';
export const nonTechnicalTelecounselorRole = 'NON_TECHNICAL_TELECOUNSELOR';
// export const PHUIncharge = 'PHU_INCHARGE';

// Roles a MULTI_DISTRICT_ADMIN may assign on the user form (UHIS-3797, comment 54458). Role-specific UI rule:
// the server enforces the same list on create and update (UHIS-3796, MultiDistrictAdminUserPolicy). The
// telecounselor roles became assignable when UHIS-3896 moved them from DIVISION to DISTRICT scope; the
// server refused them while they were DIVISION-scoped.
export const multiDistrictAdminAssignableRoles = [
  shastiyaKormiRole,
  poRole,
  foRole,
  areaManagerRole,
  divisionalManagerRole,
  nurseRole,
  chcpRole,
  heRole,
  technicalTelecounselorRole,
  nonTechnicalTelecounselorRole
];

// Roles that log in from the mobile app and are bound to a device
export const mobileDeviceRoles = [
  nurseRole,
  shastiyaKormiRole,
  poRole,
  foRole,
  chcpRole,
  heRole,
  technicalTelecounselorRole,
  nonTechnicalTelecounselorRole
];

// COMMUNITY
export const onlyCHWRoles = ['CHW'];
export const onlyPeerSupervisor = [peerSupervisor];
export const chwPeerRoles = ['CHW', peerSupervisor];
export const mobCommunityRoles = ['PROVIDER', 'MID_WIFE', 'LAB_ASSISTANT', 'SRN', 'SECHN', 'CHA', 'MCHA'];
export const adminRoles = ['HEALTH_FACILITY_ADMIN', ...mobCommunityRoles];
export const superAdminRoles = ['SUPER_ADMIN', 'SUPER_USER'];
export const allSingleRoles = [
  'HE',
  'CHCP',
  'SHASTIYA_KORMI',
  'PO',
  'FO',
  'AREA_MANAGER',
  'DIVISIONAL_MANAGER',
  'HO',
  programAdminRole
];
export const hfExcludedRoles = [
  areaManagerRole,
  divisionalManagerRole,
  hoRole,
  multiDistrictAdminRole,
  heRole,
  technicalTelecounselorRole,
  nonTechnicalTelecounselorRole
];
// REPORTS
export const allReportRoles = ['REPORT_ADMIN', 'FACILITY_REPORT_ADMIN', hf4ReportUser];
export const reportAndFacilityAdmin = ['REPORT_ADMIN', 'FACILITY_REPORT_ADMIN'];
export const reportAdminRole = ['REPORT_ADMIN'];
export const onlyHF4UserRole = [hf4ReportUser];
export const facilityReportAdminRole = ['FACILITY_REPORT_ADMIN'];
// export const PHUInchargeRole = ['PHU_INCHARGE'];
export const PHUInchargePlusFacilityReportAdmin = ['FACILITY_REPORT_ADMIN']; // removed the PHU Incharge role
export const facilityPlusHF4PlusPHU = [hf4ReportUser, 'FACILITY_REPORT_ADMIN'];
// INSIGHTS
export const allInsightRoles = ['INSIGHTS_USER', 'INSIGHTS_DEVELOPER'];
export const insightUserRole = ['INSIGHTS_USER'];
export const insightDeveloperRole = ['INSIGHTS_DEVELOPER'];

// NON_COMMUNITY
export const chaRole = ['COMMUNITY_HEALTH_ASSISTANT'];
export const CHPARoles = ['COMMUNITY_HEALTH_PROMOTER', 'COMMUNITY_HEALTH_ASSISTANT'];
export const allAFSingleRoles = [
  'HEALTH_COACH',
  'HEALTH_SCREENER',
  'HRIO',
  'LAB_TECHNICIAN',
  'NUTRITIONIST',
  'COUNSELOR',
  'PHARMACIST',
  'PROVIDER',
  'NURSE',
  'PHYSICIAN_PRESCRIBER'
];
export const mobNonCommunityRoles = [...allAFSingleRoles, ...CHPARoles];

export const villageBasedRoles = ['CHW', 'COMMUNITY_HEALTH_PROMOTER'];

// extra
export const hfCreateRoles = [
  'HEALTH_FACILITY_ADMIN',
  'PROVIDER',
  'MID_WIFE',
  'LAB_ASSISTANT',
  'SRN',
  'SECHN',
  'CHA',
  'MCHA',
  peerSupervisor
];
export const allHFNeededRoles = [...adminRoles, ...chwPeerRoles, ...mobNonCommunityRoles, ...CHPARoles];

export const urlBased: { [key: string]: string } = {
  district: 'district',
  region: 'region',
  chiefdom: 'chiefdom',
  'health-facility': 'healthFacility'
};

export const healthFacility = [hfAdminRole];
export const chiefdom = [...healthFacility, 'CHIEFDOM_ADMIN'];
export const district = [...chiefdom, 'DISTRICT_ADMIN'];
export const region = [...district, 'REGION_ADMIN', 'SUPER_ADMIN'];

export const allHierarchyAdmins = [...district, 'REGION_ADMIN']; // upto region admin
export const allMigrationAdmins = [...region]; // upto super admin

export const HIERARCHY_ROLES: { [key: string]: string[] } = { healthFacility, chiefdom, district, region };
