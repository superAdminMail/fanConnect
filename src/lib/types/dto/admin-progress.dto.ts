export type AdminProgressStageStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "PROCESSING"
  | "COMPLETED"
  | "BLOCKED"
  | "SKIPPED";

export type AdminProgressInstructionStatus =
  | "PENDING"
  | "SUBMITTED"
  | "SETTLED"
  | "ACTION_REQUIRED"
  | "UNDER_REVIEW"
  | "CANCELLED";

export type AdminProgressManagerDTO = {
  id: string;
  name: string;
};

export type AdminProgressInstructionDTO = {
  id: string;
  title: string;
  description: string | null;
  details: string | null;
  status: AdminProgressInstructionStatus;
  position: number;
  issuedAt: string;
  settledAt: string | null;
};

export type AdminProgressStageDTO = {
  id: string | null;
  campaignStageId: string;
  title: string;
  description: string | null;
  position: number;
  isRequired: boolean;
  status: AdminProgressStageStatus;
  assignedTo: AdminProgressManagerDTO | null;
  startedAt: string | null;
  completedAt: string | null;
  adminNotes: string | null;
};

export type AdminProgressSubmissionDTO = {
  id: string;
  referenceCode: string;
  submittedAt: string;
  campaign: {
    id: string;
    title: string;
    type: "GIVEAWAY" | "EVENT";
  };
  fan: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
  };
  stages: AdminProgressStageDTO[];
  instructions: AdminProgressInstructionDTO[];
};

export type AdminProgressDTO = {
  stats: {
    total: number;
    notStarted: number;
    inProgress: number;
    processing: number;
    completed: number;
    blocked: number;
  };
  managers: AdminProgressManagerDTO[];
  submissions: AdminProgressSubmissionDTO[];
};
