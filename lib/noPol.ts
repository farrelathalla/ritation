// Dummy list of valid police numbers (No Polisi) for coal trucks
export const VALID_NO_POL = [
  "KB 8001 AB",
  "KB 8002 AB",
  "KB 8003 AB",
  "KB 8004 AB",
  "KB 8005 AB",
  "KB 8006 AB",
  "KB 8007 AB",
  "KB 8008 AB",
  "KB 8009 AB",
  "KB 8010 AB",
  "DA 1234 BC",
  "DA 5678 CD",
  "DA 9101 EF",
  "DA 1121 GH",
  "KH 3141 IJ",
  "KH 5161 KL",
  "KH 7181 MN",
  "KH 9202 OP",
  "KT 1122 QR",
  "KT 3344 ST",
  "KT 5566 UV",
  "KT 7788 WX",
];

export type NoPol = (typeof VALID_NO_POL)[number];
