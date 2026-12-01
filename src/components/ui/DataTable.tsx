import type { ReactNode } from 'react';
import './DataTable.css';

export interface TableRow {
  key: string;
  cells: ReactNode[];
}

export function DataTable({ headers, rows }: { headers: string[]; rows: TableRow[] }) {
  return (
    <div className="data-table">
      <table className="data-table__table">
        <thead>
          <tr>{headers.map((h) => <th key={h} className="data-table__head-cell">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="data-table__row">
              {row.cells.map((cell, i) => <td key={i} className="data-table__cell">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
