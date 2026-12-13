export interface FormState {
  message?: string;
  tone?: "error" | "success";
  fieldErrors?: Record<string, string[]>;
}
