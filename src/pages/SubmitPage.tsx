import { UploadForm } from "@/components/UploadForm";

export function SubmitPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-[22px] font-bold text-ink">Submit a file</h1>
        <p className="mt-1 text-[13px] text-ink-2">
          Share a new tutorial or an improved version. The VP Academics reviews
          it before it goes live.
        </p>
      </div>
      <UploadForm />
    </div>
  );
}
