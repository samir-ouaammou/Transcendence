export default function Spinner() {
  return (
    <span
      role="status"
      aria-label="loading"
      className="animate-spin inline-block w-6 h-6 border-[3px] border-current border-t-transparent text-[#de3b40] rounded-full"
    ></span>
  );
}
