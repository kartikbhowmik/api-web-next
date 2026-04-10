import axios from "axios";

export type ApiValidationError = {
  field?: string;
  message: string;
};

export function extractApiError(error: unknown): {
  message: string;
  errors: ApiValidationError[];
} {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as {
      message?: string;
      errors?: ApiValidationError[];
    } | undefined;

    return {
      message: data?.message || error.message || "Request failed",
      errors: Array.isArray(data?.errors) ? data.errors : [],
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      errors: [],
    };
  }

  return {
    message: "Something went wrong. Please try again.",
    errors: [],
  };
}
