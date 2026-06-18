export const MOCK_SESSION = {
  flockName: "Morning Shed A",
  buyerName: "Local Market Buyer",
  totalChickens: 500,
  defaultBatchPcs: 10,
  pricePerKg: 185,
  finalDeductionWeight: 1.25,
  rejectedPcs: 2,
  currency: "BDT",
  smartScaleMode: false,
};

export const MOCK_BATCHES = [
  {
    id: "B001",
    time: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    weight: 18.4,
    pcs: 10,
    runningTotalWeight: 18.4,
    runningTotalPcs: 10,
  },
  {
    id: "B002",
    time: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    weight: 18.9,
    pcs: 10,
    runningTotalWeight: 37.3,
    runningTotalPcs: 20,
  },
  {
    id: "B003",
    time: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    weight: 17.8,
    pcs: 8,
    runningTotalWeight: 55.1,
    runningTotalPcs: 28,
  },
];
