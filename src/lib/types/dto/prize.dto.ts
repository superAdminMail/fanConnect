export const PRIZE_TYPES = [
  "CAR",
  "GIFT_BOX",
  "CASH_GIFT",
  "OTHER_PHYSICAL",
] as const;

export type PrizeTypeDTO = (typeof PRIZE_TYPES)[number];

export const PRIZE_TYPE_OPTIONS: {
  value: PrizeTypeDTO;
  label: string;
}[] = [
  { value: "CAR", label: "Car" },
  { value: "GIFT_BOX", label: "Gift box" },
  { value: "CASH_GIFT", label: "Cash gift" },
  { value: "OTHER_PHYSICAL", label: "Other physical prize" },
];
