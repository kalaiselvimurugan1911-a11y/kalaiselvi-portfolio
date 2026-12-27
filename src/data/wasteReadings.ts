/** Rows copied from the public waste_data.csv (26 records). Not a live sensor feed. */
export interface WasteReading {
  time: string;
  moisture: number;
  wasteType: "Wet" | "Dry";
}

export const MOISTURE_THRESHOLD = 550;

export const wasteReadings: WasteReading[] = [
  { time: "2024-01-01 08:30:00", moisture: 320, wasteType: "Wet" },
  { time: "2024-01-01 09:15:00", moisture: 680, wasteType: "Dry" },
  { time: "2024-01-01 10:00:00", moisture: 280, wasteType: "Wet" },
  { time: "2024-01-01 10:45:00", moisture: 720, wasteType: "Dry" },
  { time: "2024-01-01 11:30:00", moisture: 410, wasteType: "Wet" },
  { time: "2024-01-01 12:00:00", moisture: 650, wasteType: "Dry" },
  { time: "2024-01-01 13:20:00", moisture: 350, wasteType: "Wet" },
  { time: "2024-01-01 14:10:00", moisture: 590, wasteType: "Dry" },
  { time: "2024-01-01 15:00:00", moisture: 380, wasteType: "Wet" },
  { time: "2024-01-01 16:30:00", moisture: 710, wasteType: "Dry" },
  { time: "2024-01-01 17:15:00", moisture: 290, wasteType: "Wet" },
  { time: "2024-01-01 18:00:00", moisture: 640, wasteType: "Dry" },
  { time: "2024-01-01 19:20:00", moisture: 420, wasteType: "Wet" },
  { time: "2024-01-01 20:00:00", moisture: 690, wasteType: "Dry" },
  { time: "2024-01-02 08:00:00", moisture: 340, wasteType: "Wet" },
  { time: "2024-01-02 09:00:00", moisture: 670, wasteType: "Dry" },
  { time: "2024-01-02 10:00:00", moisture: 310, wasteType: "Wet" },
  { time: "2024-01-02 11:00:00", moisture: 730, wasteType: "Dry" },
  { time: "2024-01-02 12:00:00", moisture: 390, wasteType: "Wet" },
  { time: "2024-01-02 13:00:00", moisture: 620, wasteType: "Dry" },
  { time: "2024-01-02 14:00:00", moisture: 360, wasteType: "Wet" },
  { time: "2024-01-02 15:00:00", moisture: 700, wasteType: "Dry" },
  { time: "2024-01-02 16:00:00", moisture: 400, wasteType: "Wet" },
  { time: "2024-01-02 17:00:00", moisture: 660, wasteType: "Dry" },
  { time: "2024-01-02 18:00:00", moisture: 330, wasteType: "Wet" },
  { time: "2024-01-02 19:00:00", moisture: 680, wasteType: "Dry" },
];
