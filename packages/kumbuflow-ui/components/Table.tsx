import React from 'react';

interface Column<T> {
  key: keyof T;
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render?: (value: any, row: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: keyof T;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  actions?: (row: T) => React.ReactNode;
}

const TableInner = React.forwardRef(
  (
    {
      columns,
      data,
      rowKey,
      loading = false,
      onRowClick,
      actions,
    }: TableProps<Record<string, unknown>>,
    ref: React.ForwardedRef<HTMLDivElement>
  ) => {
    if (loading) {
      return (
        <div className="flex flex-col justify-center items-center p-12 bg-white rounded-2xl border border-slate-200/50">
          <div className="inline-block w-7 h-7 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-semibold text-slate-500">A carregar dados...</p>
        </div>
      );
    }

    if (data.length === 0) {
      return (
        <div className="flex flex-col justify-center items-center p-14 bg-white rounded-2xl border border-slate-200/50 text-center">
          <span className="text-3xl mb-3 text-slate-350">📁</span>
          <p className="text-sm font-semibold text-slate-700">Nenhum resultado encontrado</p>
          <p className="text-xs text-slate-400 mt-1">Experimente ajustar os seus filtros ou criar um novo registo.</p>
        </div>
      );
    }

    return (
      <div ref={ref} className="kf-table-container overflow-hidden">
        <div className="overflow-x-auto">
          <table className="kf-table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={String(col.key)}>
                    {col.label}
                  </th>
                ))}
                {actions && <th className="text-right pr-6">Ações</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr
                  key={String(row[rowKey])}
                  onClick={() => onRowClick?.(row)}
                  className={`group/row transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((col) => (
                    <td key={String(col.key)} className="group-hover/row:text-slate-900 transition-colors">
                      {col.render
                        ? col.render(row[col.key], row)
                        : String(row[col.key] ?? '-')}
                    </td>
                  ))}
                  {actions && (
                    <td className="text-right pr-6" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-2">
                        {actions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
);

TableInner.displayName = 'Table';

export const Table = TableInner as unknown as <T>(
  props: TableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> }
) => React.ReactElement;
