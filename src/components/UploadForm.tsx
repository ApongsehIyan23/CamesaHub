import { useRef, useState, useEffect } from "react";
import type { FormEvent } from "react";
import { Upload, Send, CheckCircle2 } from "lucide-react";
import type { FileType, Programme, Subject, Topic, ResourceFile, Submission, SubmissionInput } from "@/types";
import * as api from "@/lib/api";
import { fileTypeLabel } from "@/lib/format";
import { Field, Input, Select, Textarea } from "./ui/Field";
import { Button } from "./ui/Button";
import { Avatar } from "./ui/Avatar";

/**
 * Submit form for seniors. Uploads the file, then creates a pending submission.
 * Location selects use mock lists here; in the real app they come from the
 * catalogue endpoints (GET /programmes, /subjects, /topics).
 */
export function UploadForm({
  defaultTopicId,
  defaultReplacesFileId = null,
}: {
  defaultTopicId?: string;
  defaultReplacesFileId?: string | null;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<FileType>("pdf");
  const [topicId, setTopicId] = useState(defaultTopicId ?? "");
  const [replacesFileId, setReplacesFileId] = useState<string | null>(
    defaultReplacesFileId,
  );
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Submission | null>(null);

  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topicsList, setTopicsList] = useState<Topic[]>([]);
  const [filesList, setFilesList] = useState<ResourceFile[]>([]);

  useEffect(() => {
    api.getProgrammes().then(setProgrammes).catch(() => {});
    api.getSubjects("sem_gm_y2_s1").then(setSubjects).catch(() => {});
  }, []);

  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  useEffect(() => {
    const subjectId = selectedSubjectId || subjects[0]?.id;
    if (!subjectId) return;
    api.getTopics(subjectId).then((t) => {
      setTopicsList(t);
      if (!topicId && t.length) setTopicId(defaultTopicId ?? t[0].id);
    }).catch(() => {});
  }, [selectedSubjectId, subjects]);

  useEffect(() => {
    if (!topicId) return;
    api.getTopicFiles(topicId).then(setFilesList).catch(() => {});
  }, [topicId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Give the file a title.");
      return;
    }
    setSubmitting(true);
    try {
      const upload = file
        ? await api.uploadFile(file)
        : { uploadId: "upl_placeholder" };
      const input: SubmissionInput = {
        title: title.trim(),
        type,
        topicId,
        note: note.trim() || undefined,
        replacesFileId,
        uploadId: upload.uploadId,
      };
      const submission = await api.createSubmission(input);
      setDone(submission);
    } catch {
      setError("Could not submit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3.5 px-6 py-10 text-center">
        <div className="flex size-[72px] items-center justify-center rounded-[22px] bg-success-soft text-success">
          <CheckCircle2 size={34} strokeWidth={1.6} />
        </div>
        <h3 className="text-lg font-bold text-ink">Sent for review</h3>
        <p className="max-w-[280px] text-sm leading-relaxed text-ink-2">
          The VP Academics will review “{done.title}” and publish it if it’s a
          keeper. You’ll be notified either way.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex items-center gap-2.5 rounded-md bg-success-soft px-3.5 py-2.5">
        <Avatar name="Student" className="size-8 bg-white text-success" />
        <p className="text-[13px] text-[#166534]">
          <b>Senior</b> · your submission goes to the VP for review
        </p>
      </div>

      {/* file picker */}
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        className="flex flex-col items-center gap-2 rounded-card border-[1.5px] border-dashed border-[#c3cde0] bg-surface-2 px-5 py-6 text-center transition-colors hover:border-primary hover:bg-primary-soft"
      >
        <span className="flex size-12 items-center justify-center rounded-[14px] bg-tile-blue text-tile-blue-fg">
          <Upload size={24} strokeWidth={1.8} />
        </span>
        <span className="text-sm font-semibold text-ink">
          {file ? file.name : "Tap to choose a file"}
        </span>
        <span className="text-xs text-ink-3">
          PDF, DOCX or images · up to 25 MB
        </span>
        <input
          ref={fileInput}
          type="file"
          className="sr-only"
          aria-label="Choose a file to upload"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </button>

      <Field label="Title" htmlFor="title">
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Mediastinum — Tutorial Notes"
        />
      </Field>

      <Field label="File type" htmlFor="ftype">
        <Select
          id="ftype"
          value={type}
          onChange={(e) => setType(e.target.value as FileType)}
        >
          {(["pdf", "notes", "case_sim"] as FileType[]).map((t) => (
            <option key={t} value={t}>
              {fileTypeLabel[t]}
            </option>
          ))}
        </Select>
      </Field>

      <div>
        <div className="mb-2 text-[13px] font-semibold text-ink">
          Where it belongs
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Select aria-label="Programme" defaultValue={programmes[0]?.id ?? ""}>
            {programmes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select aria-label="Year" defaultValue="2">
            {[1, 2, 3, 4, 5, 6].map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </Select>
          <Select aria-label="Semester" defaultValue="1">
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </Select>
          <Select
            aria-label="Subject"
            value={selectedSubjectId || subjects[0]?.id || ""}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </div>
        <Select
          aria-label="Topic"
          className="mt-2.5"
          value={topicId}
          onChange={(e) => setTopicId(e.target.value)}
        >
          {topicsList.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </div>

      <Field
        label={
          <>
            New version of <span className="font-normal text-ink-3">(optional)</span>
          </>
        }
        htmlFor="replaces"
        help="Pick an existing file if you are improving it."
      >
        <Select
          id="replaces"
          value={replacesFileId ?? ""}
          onChange={(e) => setReplacesFileId(e.target.value || null)}
        >
          <option value="">None — this is a new tutorial</option>
          {filesList.map((f) => (
            <option key={f.id} value={f.id}>
              {f.title} (v{f.currentVersion})
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Note to the VP" htmlFor="note">
        <Textarea
          id="note"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What did you change or add?"
        />
      </Field>

      {error && (
        <p className="text-[13px] font-medium text-danger" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" block disabled={submitting}>
        <Send size={20} strokeWidth={1.8} />
        {submitting ? "Submitting…" : "Submit for review"}
      </Button>
    </form>
  );
}
