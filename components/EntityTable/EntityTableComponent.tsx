import { useState } from "react";
import { useEditor, useIsEditing } from "tldraw";
import { KeyRound, Link, Trash2, TableProperties } from "lucide-react";
import {
  HEADER_HEIGHT,
  ROW_HEIGHT,
  getTableHeight,
  newRow,
  type EntityRow,
  type EntityTableShape,
} from "@/components/EntityTable/EntityTableShape";

export function EntityTableComponent({ shape }: { shape: EntityTableShape }) {
  const editor = useEditor();
  const isEditing = useIsEditing(shape.id);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [prevIsEditing, setPrevIsEditing] = useState(isEditing);
  const { rows, tableName, w } = shape.props;
  const height = getTableHeight(rows.length);

  // Clear row-level editing as soon as the shape exits edit mode.
  if (isEditing !== prevIsEditing) {
    setPrevIsEditing(isEditing);
    if (!isEditing) setEditingRowId(null);
  }

  const updateShape = (props: Partial<EntityTableShape["props"]>) =>
    editor.updateShape({ id: shape.id, type: "entity-table", props });
  const setRows = (next: EntityRow[]) =>
    updateShape({ rows: next, h: getTableHeight(next.length) });
  const updateRow = (rowId: string, patch: Partial<EntityRow>) =>
    setRows(rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)));

  const addRow = () => {
    const row = newRow();
    setRows([...rows, row]);
    setEditingRowId(row.id);
  };

  // Index of the row being edited — drives the floating bar's vertical position.
  const editingRowIndex = editingRowId
    ? rows.findIndex((r) => r.id === editingRowId)
    : -1;
  const editingRow = editingRowIndex >= 0 ? rows[editingRowIndex] : null;

  return (
    // No overflow-hidden on the outer wrapper so the floating action bar and the "+ Add column"
    // button can render outside the table card without being clipped.
    <div
      style={{ width: w, height, pointerEvents: "auto" }}
      className="relative text-left"
      onPointerDown={(e) => isEditing && e.stopPropagation()}
    >
      {/* ── Table card ─────────────────────────────────────────────────── */}
      <div className="h-full overflow-hidden rounded-lg border border-white/10 bg-card shadow-lg">
        {/* Header */}
        <div
          style={{ height: HEADER_HEIGHT }}
          className="flex items-center gap-2 border-b border-white/8 bg-primary/10 px-3 text-sm font-semibold text-foreground"
        >
          <TableProperties size={14} className="shrink-0 text-muted-foreground" />
          {isEditing ? (
            <input
              value={tableName}
              onChange={(e) => updateShape({ tableName: e.target.value })}
              className="w-full bg-transparent outline-none"
              autoFocus
            />
          ) : (
            tableName
          )}
        </div>

        {/* Rows */}
        {rows.map((row) => {
          const isEditingRow = isEditing && editingRowId === row.id;
          const doneOnEnter = (e: React.KeyboardEvent) =>
            e.key === "Enter" && setEditingRowId(null);

          return (
            <div
              key={row.id}
              style={{ height: ROW_HEIGHT }}
              className={`flex items-center gap-2 border-t border-white/6 px-3 text-xs ${
                isEditingRow ? "bg-black/40" : ""
              }`}
              onDoubleClick={() => isEditing && setEditingRowId(row.id)}
            >
              {isEditingRow ? (
                /* ── Inline editing: name + type inputs ───────────────── */
                <>
                  <input
                    value={row.name}
                    onChange={(e) =>
                      updateRow(row.id, { name: e.target.value })
                    }
                    onKeyDown={doneOnEnter}
                    className="min-w-0 flex-1 rounded bg-black/60 px-2 py-0.5 outline-none"
                    placeholder="column_name"
                    autoFocus
                  />
                  <input
                    value={row.dataType}
                    onChange={(e) =>
                      updateRow(row.id, { dataType: e.target.value })
                    }
                    onKeyDown={doneOnEnter}
                    className="w-24 shrink-0 rounded bg-black/60 px-2 py-0.5 text-right text-muted-foreground outline-none"
                    placeholder="type"
                  />
                </>
              ) : (
                /* ── Read-only view: name, badges, type ───────────────── */
                <>
                  <span
                    className={`flex-1 truncate ${
                      row.name ? "" : "italic text-muted-foreground/60"
                    }`}
                  >
                    {row.name || "unnamed"}
                  </span>
                  {row.isPK && (
                    <span className="rounded px-1 py-px text-[10px] font-semibold text-primary">
                      PK
                    </span>
                  )}
                  {row.isFK && (
                    <span className="rounded px-1 py-px text-[10px] font-semibold text-blue-400">
                      FK
                    </span>
                  )}
                  <span className="text-muted-foreground">{row.dataType}</span>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Floating action bar (outside the card, to the right) ────── */}
      {isEditing && editingRow && (
        <div
          className="absolute flex items-center gap-0.5 rounded-xl border border-white/10 bg-card p-1 shadow-xl"
          style={{
            top:
              HEADER_HEIGHT +
              editingRowIndex * ROW_HEIGHT +
              ROW_HEIGHT / 2,
            left: w + 8,
            transform: "translateY(-50%)",
          }}
        >
          {/* PK toggle */}
          <button
            onClick={() =>
              updateRow(editingRow.id, { isPK: !editingRow.isPK })
            }
            title="Toggle primary key"
            className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
              editingRow.isPK
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground/50 hover:text-muted-foreground"
            }`}
          >
            <KeyRound size={12} />
            PK
          </button>

          {/* FK toggle */}
          <button
            onClick={() =>
              updateRow(editingRow.id, { isFK: !editingRow.isFK })
            }
            title="Toggle foreign key"
            className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
              editingRow.isFK
                ? "bg-white/10 text-foreground"
                : "text-muted-foreground/50 hover:text-muted-foreground"
            }`}
          >
            <Link size={12} />
            FK
          </button>

          {/* Delete */}
          <button
            onClick={() => {
              setEditingRowId(null);
              setRows(rows.filter((r) => r.id !== editingRow.id));
            }}
            title="Remove column"
            className="flex items-center rounded-lg px-1.5 py-1 text-destructive/70 transition-colors hover:text-destructive"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}

      {/* ── Add column button ──────────────────────────────────────── */}
      {isEditing && (
        <button
          onClick={addRow}
          className="absolute inset-x-0 top-full mt-1 rounded-lg border border-white/10 bg-card py-1.5 text-xs text-muted-foreground shadow-lg hover:bg-white/5 hover:text-foreground"
        >
          + Add column
        </button>
      )}
    </div>
  );
}
