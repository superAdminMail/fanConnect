export type AdminFanDTO = {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  location: {
    city: string | null;
    state: string | null;
    country: string | null;
  };
  campaignCount: number;
  createdAt: string;
};

export type AdminFansDTO = {
  stats: {
    total: number;
    withEmail: number;
    withPhone: number;
    totalRegistrations: number;
  };
  fans: AdminFanDTO[];
};
