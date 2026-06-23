import { Link } from "react-router-dom";
import NeonButton from "@/components/vaio/NeonButton";

export default function NotFound() {
  return (
    <div data-testid="not-found" className="min-h-[60vh] grid place-items-center px-4">
      <div className="text-center max-w-md">
        <div className="text-[11px] tracking-[0.22em] uppercase text-white/55">Error 404</div>
        <h1 className="text-5xl font-bold text-white mt-2 tracking-tight">Lost in the grid.</h1>
        <p className="mt-3 text-white/65">The page you’re looking for doesn’t exist or was moved.</p>
        <Link to="/" className="inline-block mt-6">
          <NeonButton variant="primary" className="h-11 px-5">Return home</NeonButton>
        </Link>
      </div>
    </div>
  );
}
