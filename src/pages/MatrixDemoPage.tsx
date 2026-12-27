import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProject } from "../data/projects";
import { usePageTitle } from "../hooks/usePageTitle";
import {
  columnCounts,
  countColor,
  isHorizontallySymmetric,
  isVerticallySymmetric,
  largestBlueRegion,
  rotateClockwise,
  rowCounts,
  sampleGrid,
  type Cell,
} from "../lib/matrix";

export function MatrixDemoPage() {
  const project = getProject("matrix-color-analysis");
  usePageTitle("Matrix web demo");
  const [grid, setGrid] = useState(sampleGrid);
  const blue = countColor(grid, 0);
  const orange = countColor(grid, 1);
  const region = useMemo(() => largestBlueRegion(grid), [grid]);

  function paint(row: number, column: number) {
    setGrid((current) =>
      current.map((line, rowIndex) =>
        line.map((cell, columnIndex) => {
          if (rowIndex !== row || columnIndex !== column) return cell;
          return (cell === 1 ? 0 : 1) as Cell;
        }),
      ),
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="kicker">Web demonstration</p>
      <h1 className="mt-2 text-3xl font-semibold">7×7 color matrix</h1>
      <p className="muted mt-3 max-w-3xl text-sm leading-6">
        This page repeats the matrix counts, symmetry checks, clockwise rotation, and blue-region search described in CubePatternApp. It is not the Java program. Orange is 1 and blue is 0, matching the repository README.
      </p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="grid grid-cols-7 gap-1" role="grid" aria-label="Color matrix">
          {grid.map((line, row) =>
            line.map((cell, column) => (
              <button
                key={`${row}-${column}`}
                type="button"
                className="h-10 w-10 rounded-md border"
                style={{
                  background: cell === 1 ? "#F04452" : "#4DA3FF",
                  borderColor: "var(--line)",
                }}
                aria-label={`Row ${row + 1} column ${column + 1}, ${cell === 1 ? "orange" : "blue"}`}
                onClick={() => paint(row, column)}
              />
            )),
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Info label="Orange cells" value={String(orange)} />
          <Info label="Blue cells" value={String(blue)} />
          <Info label="Vertical symmetry" value={isVerticallySymmetric(grid) ? "Yes" : "No"} />
          <Info label="Horizontal symmetry" value={isHorizontallySymmetric(grid) ? "Yes" : "No"} />
          <Info label="Largest connected blue region" value={String(region)} />
          <Info label="Orange per row" value={rowCounts(grid, 1).join(" ")} />
          <Info label="Orange per column" value={columnCounts(grid, 1).join(" ")} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-primary" type="button" onClick={() => setGrid((current) => rotateClockwise(current))}>
          Rotate 90° clockwise
        </button>
        <button className="btn btn-secondary" type="button" onClick={() => setGrid(sampleGrid())}>
          Reset pattern
        </button>
        {project ? (
          <Link className="btn btn-ghost" to={`/projects/${project.slug}`}>
            Case study
          </Link>
        ) : null}
      </div>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <article className="panel p-4">
      <p className="muted text-xs">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </article>
  );
}
