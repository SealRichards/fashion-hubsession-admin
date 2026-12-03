import { AxiosError } from "axios";
import { toast } from "sonner";

export const handleApiError = (
  error: unknown,
  defaultMessage = "Something went wrong",
): string => {
  let message = defaultMessage;

  if (error instanceof AxiosError) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) {
      message = data.message;
    } else if (error.message) {
      message = error.message;
    }
  } else if (error instanceof Error && error.message) {
    message = error.message;
  }

  toast.error(message);
  return message;
};

export default handleApiError;

