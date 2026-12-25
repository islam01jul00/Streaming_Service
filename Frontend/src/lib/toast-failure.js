import { toast } from "sonner";

/** Say what failed, unless the session expired: the auth provider says that. */
export function toastFailure(error, message) {
  if (error.status !== 401) toast.error(message);
}
