export type ApiIssue = {
  field?: string;
  message: string;
};

export type ApiResponse<T = undefined> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: ApiIssue[];
};

export async function postJson<TData = undefined>(
  url: string,
  payload?: Record<string, unknown>
): Promise<ApiResponse<TData>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: payload ? JSON.stringify(payload) : undefined,
    });

    const json = (await response.json()) as ApiResponse<TData>;

    if (!response.ok) {
      return {
        success: false,
        message: json.message || "Request failed",
        errors: json.errors,
      };
    }

    return json;
  } catch {
    return {
      success: false,
      message: "Unable to connect to server. Please try again.",
    };
  }
}

export function mapApiErrors(issues: ApiIssue[] | undefined) {
  const fieldErrors: Record<string, string> = {};

  for (const issue of issues || []) {
    if (issue.field) {
      fieldErrors[issue.field] = issue.message;
    }
  }

  return fieldErrors;
}
