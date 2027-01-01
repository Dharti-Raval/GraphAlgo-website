export function GraphAlgoLogo({
  className = "",
  showWordmark = true,
  size = "md",
}: {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span className={"wordmark " + size + " " + className}>
      <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" fill="none">
        <path
          d="M7 13 21 5 34 13 33 28 20 35 6 27 7 13 20 21 34 13M20 21 20 35M20 21 21 5"
          stroke="#7956ef"
          strokeWidth="3"
        />
        <circle cx="7" cy="13" r="4.6" fill="#7045ed" />
        <circle cx="21" cy="5" r="4.6" fill="#7045ed" />
        <circle cx="34" cy="13" r="4.6" fill="#7045ed" />
        <circle cx="33" cy="28" r="4.6" fill="#7045ed" />
        <circle cx="20" cy="35" r="4.6" fill="#7045ed" />
        <circle cx="6" cy="27" r="4.6" fill="#7045ed" />
        <circle cx="20" cy="21" r="4.6" fill="#7045ed" />
      </svg>
      {showWordmark && "GraphAlgo"}
    </span>
  );
}
