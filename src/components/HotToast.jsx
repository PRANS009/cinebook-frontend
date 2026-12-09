import toast, { Toaster } from "react-hot-toast";
export const notify = (message, error = false) =>
  error ? toast.error(message) : toast.success(message);
export const Toast = () => (
  <Toaster
    position="bottom-right"
    toastOptions={{
      style: {
        background: "#202029",
        color: "#fff",
        border: "1px solid #45454f",
      },
    }}
  />
);
