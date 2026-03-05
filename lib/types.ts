export type RitaseRecord = {
  id: number;
  tanggal: string;
  no_pol: string;
  jumlah_ritase: number;
  jumlah_tonase: number;
  created_at: string;
};

export type SummaryRow = {
  no_pol: string;
  jumlah_record: number;
  total_ritase: number;
  total_tonase: number;
  avg_tonase_per_rit: number;
};

export type MTDRow = {
  month: string;
  month_label: string;
  no_pol: string;
  total_ritase: number;
  total_tonase: number;
  avg_tonase_per_rit: number;
};

export type FilterState = {
  month: string;
  no_pol: string;
  from: string;
  to: string;
};
