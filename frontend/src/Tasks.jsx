import React from "react";
import { FileText, Plus, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp, Row, Panel, Badge, Empty, External } from "./ui";
import { today } from "./data";
import { downloadAssignment } from "./api";
export function Tasks({ course, compact = false }) {
  const { tasks, courses, results, trainer, edit } = useApp();
  const rows = tasks.filter(
    (t) =>
      (!course || t.courseId === course.id) &&
      (!compact || trainer || !results.some((r) => r.assignmentId === t.id)),
  );
  function create() {
    const options = courses.map((c) => ({ id: c.id, name: c.courseName }));
    edit({
      title: "Create assignment",
      action: "createTask",
      initial: { courseId: course?.id },
      fields: [
        ["courseId", "Course", "select", {}, options],
        ["assignmentTitle", "Assignment title", "text", { maxLength: 255 }],
        ["description", "Description", "textarea", { maxLength: 2000 }],
        ["dueDate", "Due date", "date", { min: today() }],
        ["totalMarks", "Total marks", "number", { min: 1 }],
      ],
    });
  }
  function submit(t) {
    edit({
      title: t.assignmentTitle,
      note: t.description,
      action: "submit",
      id: t.id,
      button: "Submit assignment",
      fields: [
        [
          "answer",
          "Your answer",
          "textarea",
          { maxLength: 5000, required: false },
        ],
        [
          "documentUrl",
          "Document link",
          "url",
          { maxLength: 1000, required: false, placeholder: "https://" },
        ],
        [
          "file",
          "Upload PDF (optional, max 10 MB)",
          "file",
          { accept: ".pdf,application/pdf", required: false },
        ],
      ],
      prepare: (body) => {
        if (body.file) {
          if (body.documentUrl)
            throw Error("Choose either a PDF or a document link.");
          if (body.file.size > 10 * 1024 * 1024)
            throw Error("PDF must be under 10 MB.");
          const form = new FormData();
          form.append("file", body.file);
          if (body.answer) form.append("answer", body.answer);
          return { body: form };
        }
        if (!body.answer && !body.documentUrl)
          throw Error("Enter an answer or provide a document link.");
        return { body };
      },
    });
  }
  return (
    <Panel
      title="Assignments"
      action={
        compact ? (
          <Link to="/assignments">View all ↗</Link>
        ) : trainer && courses.length ? (
          <button onClick={create}>
            <Plus />
            Create assignment
          </button>
        ) : null
      }
    >
      {!rows.length && (
        <Empty>
          {compact && !trainer
            ? "No pending assignments."
            : "No assignments available."}
        </Empty>
      )}
      {rows.slice(0, compact ? 3 : undefined).map((t) => {
        const result = results.find((r) => r.assignmentId === t.id);
        const due = t.dueDate < today();
        const name = courses.find((c) => c.id === t.courseId)?.courseName;
        return (
          <div className="task" key={t.id}>
            <Row
              icon={FileText}
              title={t.assignmentTitle}
              sub={
                "Due " +
                new Date(t.dueDate + "T00:00:00").toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }) +
                " · " +
                t.totalMarks +
                " marks"
              }
            >
              {trainer ? (
                <Link to={"/submissions/" + t.id}>Review ↗</Link>
              ) : result ? (
                <Badge value={result.submissionStatus} />
              ) : t.unknown ? (
                <Badge value="UNAVAILABLE" />
              ) : due ? (
                <Badge value="OVERDUE" />
              ) : (
                <button onClick={() => submit(t)}>Submit</button>
              )}
            </Row>
            {!compact && (
              <>
                <small>{name}</small>
                <p className="text">{t.description}</p>
                {!trainer && result && (
                  <details>
                    <summary>My answer and feedback</summary>
                    <Result r={result} t={t} />
                  </details>
                )}
              </>
            )}
          </div>
        );
      })}
    </Panel>
  );
}
function Result({ r, t }) {
  const { trainer, token } = useApp();
  const [error, setError] = React.useState("");
  return (
    <div>
      {r.answer && (
        <div className="submissionAnswer">
          <button
            type="button"
            onClick={() =>
              navigator.clipboard
                .writeText(r.answer)
                .catch(() => setError("Unable to copy answer."))
            }
          >
            Copy answer
          </button>
          <pre>{r.answer}</pre>
        </div>
      )}
      {r.documentUrl?.startsWith("upload:") ? (
        <button
          type="button"
          onClick={() =>
            downloadAssignment(r.id, trainer, token).catch((e) =>
              setError(e.message),
            )
          }
        >
          Download PDF
        </button>
      ) : (
        <External url={r.documentUrl}>Open document</External>
      )}
      {error && <p role="alert">{error}</p>}
      {r.marks != null ? (
        <>
          <strong>
            Marks · {r.marks}/{t.totalMarks}
          </strong>
          <p className="text">{r.feedback}</p>
        </>
      ) : (
        <p>Awaiting evaluation</p>
      )}
    </div>
  );
}
export function Reviews({ compact = false, taskId }) {
  const { tasks, results, trainer, edit, enrollments } = useApp();
  function submissionInfo(r) {
    const member =
      r.studentId == null
        ? null
        : enrollments.find(
            (e) =>
              String(e.studentId) === String(r.studentId) &&
              (e.studentName || e.name),
          );
    const name =
      r.studentName ||
      r.student?.name ||
      member?.studentName ||
      member?.name ||
      (r.studentId == null ? "Student" : "Student #" + r.studentId);
    if (!r.submissionDate) return name;
    const date = new Date(String(r.submissionDate).slice(0, 10) + "T00:00:00");
    if (Number.isNaN(date.getTime())) return name;
    return (
      name +
      " · " +
      date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    );
  }
  const rows = results.filter(
    (r) =>
      (!taskId || r.assignmentId === Number(taskId)) &&
      (!compact || (trainer ? r.marks == null : r.marks != null)),
  );
  function evaluate(r, t) {
    edit({
      title: "Evaluate · " + t.assignmentTitle,
      action: "grade",
      id: r.id,
      initial: r,
      button: "Save evaluation",
      fields: [
        [
          "marks",
          "Marks out of " + t.totalMarks,
          "number",
          { min: 0, max: t.totalMarks },
        ],
        ["feedback", "Feedback", "textarea", { maxLength: 2000 }],
      ],
    });
  }
  return (
    <Panel
      title={
        trainer
          ? compact
            ? "Awaiting review"
            : "Submissions"
          : "Marks & feedback"
      }
      action={
        compact ? (
          <Link to={trainer ? "/submissions" : "/assignments"}>View all ↗</Link>
        ) : taskId ? (
          <Link to="/submissions">All submissions</Link>
        ) : null
      }
    >
      {!rows.length && (
        <Empty>
          {trainer ? "No submissions here yet." : "No graded work yet."}
        </Empty>
      )}
      {rows.slice(0, compact ? 3 : undefined).map((r) => {
        const t = tasks.find((t) => t.id === r.assignmentId);
        if (!t) return null;
        return (
          <div key={r.id} className="task">
            <Row
              icon={Award}
              title={t.assignmentTitle}
              sub={trainer ? submissionInfo(r) : r.feedback}
            >
              {trainer ? (
                compact ? (
                  <Link to={"/submissions/" + t.id}>Review</Link>
                ) : (
                  <button onClick={() => evaluate(r, t)}>
                    {r.marks == null ? "Grade" : "Edit grade"}
                  </button>
                )
              ) : (
                <b>
                  {r.marks}/{t.totalMarks}
                </b>
              )}
            </Row>
            {!compact && (
              <details name="submission-review">
                <summary>View answer and feedback</summary>
                <Result r={r} t={t} />
              </details>
            )}
          </div>
        );
      })}
    </Panel>
  );
}
