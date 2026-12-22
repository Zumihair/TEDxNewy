import SubmitLockForm from "@/components/SubmitLockForm";

/** The 2027 list sign-up, used in the hero and at the end of the season section. */
export default function HomeSignup({ inputId, className }: { inputId: string; className: string }) {
  return (
    <SubmitLockForm action="/api/subscribe" method="post" className={className}>
      <input type="hidden" name="source" value="home-2027" />
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <input
        id={inputId}
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="st-input w-full text-black placeholder:text-[#666] focus:outline-none focus:ring-[3px] focus:ring-black"
      />
      <button type="submit" className="st-btn st-k shrink-0">
        Join the list
      </button>
    </SubmitLockForm>
  );
}
