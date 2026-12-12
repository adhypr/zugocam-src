import { z } from "zod";

export const fontScaleSchema = z
  .number()
  .int("Skala font harus berupa bilangan bulat.")
  .min(90, "Skala font minimal 90%.")
  .max(120, "Skala font maksimal 120%.")
  .multipleOf(5, "Skala font menggunakan kelipatan 5%.");
