import axios from "axios";

export type ApiValidationError = {
  field?: string;
  message: string;
};

function normalizeValidationErrors(errors: unknown): ApiValidationError[] {
  if (Array.isArray(errors)) {
    return errors.filter(
      (item): item is ApiValidationError =>
        Boolean(item) && typeof item === "object" && "message" in item && typeof item.message === "string"
    );
  }

  if (errors && typeof errors === "object") {
    return Object.entries(errors).flatMap(([field, messages]) => {
      if (Array.isArray(messages)) {
        return messages
          .filter((message): message is string => typeof message === "string")
          .map((message) => ({ field, message }));
      }

      if (typeof messages === "string") {
        return [{ field, message: messages }];
      }

      return [];
    });
  }

  return [];
}

export function extractApiError(error: unknown): {
  message: string;
  errors: ApiValidationError[];
} {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as {
      message?: string;
      errors?: unknown;
    } | undefined;

    return {
      message: data?.message || error.message || "Request failed",
      errors: normalizeValidationErrors(data?.errors),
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
