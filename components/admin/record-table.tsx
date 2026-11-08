export function RecordTable({
  columns,
  rows,
  empty,
}: {
  columns: string[];
  rows: React.ReactNode[][];
  empty: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-4 py-10 text-center text-[14px] text-[color:var(--shop-muted)]">
        {empty}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]">
      <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-[color:var(--shop-line)] text-[11.5px] tracking-[0.08em] text-[color:var(--shop-muted)] uppercase">
            {columns.map((column) => (
              <th key={column} className="px-4 py-3.5 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-b border-[color:var(--shop-line)] last:border-0">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="max-w-[320px] px-4 py-3.5 align-top text-[color:var(--shop-ink)]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
