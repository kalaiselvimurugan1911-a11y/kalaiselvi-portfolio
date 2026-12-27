import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";

interface Student {
  id: number;
  name: string;
  marks: [number, number, number];
}

const starter: Student[] = [
  { id: 101, name: "Aarav", marks: [78, 81, 74] },
  { id: 104, name: "Meera", marks: [90, 86, 88] },
  { id: 102, name: "Diya", marks: [66, 71, 69] },
];

function total(student: Student) {
  return student.marks.reduce((sum, mark) => sum + mark, 0);
}

function average(student: Student) {
  return total(student) / student.marks.length;
}

function grade(student: Student) {
  const score = average(student);
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  return "D";
}

export function StudentDemoPage() {
  usePageTitle("Student records web demo");
  const [rows, setRows] = useState<Student[]>(starter);
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [marks, setMarks] = useState(["", "", ""]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Records stay in this browser tab. Nothing is written to students.txt.");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => row.name.toLowerCase().includes(needle) || String(row.id) === needle);
  }, [query, rows]);

  function addStudent(event: FormEvent) {
    event.preventDefault();
    const numericId = Number(id);
    const parsed = marks.map((mark) => Number(mark));
    if (!name.trim() || !Number.isInteger(numericId) || parsed.some((mark) => Number.isNaN(mark) || mark < 0 || mark > 100)) {
      setMessage("Enter a name, a whole-number id, and three marks from 0 to 100.");
      return;
    }
    if (rows.some((row) => row.id === numericId)) {
      setMessage("That id is already in the table.");
      return;
    }
    setRows((current) => [...current, { id: numericId, name: name.trim(), marks: [parsed[0], parsed[1], parsed[2]] }]);
    setName("");
    setId("");
    setMarks(["", "", ""]);
    setMessage("Student added in memory.");
  }

  function sortBy(kind: "id" | "name" | "total") {
    setRows((current) =>
      [...current].sort((a, b) => {
        if (kind === "id") return a.id - b.id;
        if (kind === "name") return a.name.localeCompare(b.name);
        return total(b) - total(a);
      }),
    );
  }

  function searchId() {
    const target = Number(query);
    const ordered = [...rows].sort((a, b) => a.id - b.id);
    let low = 0;
    let high = ordered.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (ordered[mid].id === target) {
        setMessage(`Binary search found id ${target}: ${ordered[mid].name}.`);
        return;
      }
      if (ordered[mid].id < target) low = mid + 1;
      else high = mid - 1;
    }
    setMessage(`Binary search did not find id ${query || "(empty)"}.`);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="kicker">Web demonstration</p>
      <h1 className="mt-2 text-3xl font-semibold">Student records</h1>
      <p className="muted mt-3 text-sm leading-6">
        The original project is a Java Swing desktop app. This page shows add, delete, sort, linear name search, and binary id search with the same kind of fields. Grades use a demo scale (A from 85, B from 70, C from 55), not a college rule.
      </p>
      <p className="mt-3 text-sm">{message}</p>
      <form className="panel mt-4 grid gap-3 p-4 md:grid-cols-6" onSubmit={addStudent}>
        <input className="field md:col-span-2" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} />
        <input className="field" placeholder="ID" value={id} onChange={(event) => setId(event.target.value)} />
        {marks.map((mark, index) => (
          <input
            key={index}
            className="field"
            placeholder={`Mark ${index + 1}`}
            value={mark}
            onChange={(event) => setMarks((current) => current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
          />
        ))}
        <button className="btn btn-primary md:col-span-6 md:w-fit" type="submit">
          Add student
        </button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-secondary" type="button" onClick={() => sortBy("id")}>Sort by id</button>
        <button className="btn btn-secondary" type="button" onClick={() => sortBy("name")}>Sort by name</button>
        <button className="btn btn-secondary" type="button" onClick={() => sortBy("total")}>Sort by total</button>
        <button className="btn btn-ghost" type="button" onClick={searchId}>Binary search id</button>
        <Link className="btn btn-ghost" to="/projects/student-report-system">Case study</Link>
      </div>
      <label className="mt-4 block text-sm">
        Filter by name or exact id
        <input className="field mt-1 max-w-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className="panel table-wrap mt-4">
        <table className="data">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Marks</th>
              <th>Total</th>
              <th>Average</th>
              <th>Grade</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7}>No matching students.</td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.name}</td>
                  <td>{row.marks.join(", ")}</td>
                  <td>{total(row)}</td>
                  <td>{average(row).toFixed(1)}</td>
                  <td>{grade(row)}</td>
                  <td>
                    <button className="btn btn-ghost min-h-9" type="button" onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
