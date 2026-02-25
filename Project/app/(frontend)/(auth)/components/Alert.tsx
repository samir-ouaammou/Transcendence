import { BsExclamationTriangle, BsCheckCircle } from "react-icons/bs";

interface AlertProps {
  type: "success" | "error";
  message: string;
}

export default function Alert({ type, message }: AlertProps) {
  const setColor = () => {
    if (type === "success")
      return "bg-green-100 text-green-900 border-green-200";
    return "bg-red-100 text-red-900 border-red-200";
  };

  return (
    <div
      className={`rounded-md text-sm p-2 flex items-center my-1 border ${setColor()}`}
    >
      {type === "error" ? (
        <BsExclamationTriangle className="mr-1" />
      ) : (
        <BsCheckCircle className="mr-1" />
      )}
      {message}
    </div>
  );
}
