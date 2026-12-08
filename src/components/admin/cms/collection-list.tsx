"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminBadge } from "@/components/admin/admin-ui";
import { CmsConfirmModal } from "@/components/admin/cms/confirm-modal";
import { EditorHeader } from "@/components/admin/cms/editor-header";
import {
  getCollectionRowId,
  getCollectionRowMeta,
  getCollectionRowStatus,
  getCollectionRowTitle,
} from "@/lib/cms/field-inference";
import styles from "./cms-form.module.css";

type CollectionListProps = {
  slug: string;
  label: string;
  description: string;
  rows: Record<string, unknown>[];
  adminBasePath?: string;
  embedded?: boolean;
  /** Enable drag and drop ordering (saved to `sort_order`). */
  sortable?: boolean;
  /** Tag the first N published entries, e.g. the articles shown as recommended. */
  featured?: { count: number; label: string };
};

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "error"; message: string };

function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function isPublishedRow(row: Record<string, unknown>): boolean {
  return row.status === "published" || row.is_published === true;
}

export function CollectionList({
  slug,
  label,
  description,
  rows,
  adminBasePath,
  embedded = false,
  sortable = false,
  featured,
}: CollectionListProps) {
  const listBasePath = adminBasePath ?? `/admin/${slug}`;
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Ordering: `items` is what the editor sees, `savedRows` the last order the server accepted.
  const [items, setItems] = useState(rows);
  const [savedRows, setSavedRows] = useState(rows);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });
  const dragArmed = useRef(false);
  const savingRef = useRef(false);

  // Take the server's rows only when they come back after create/delete. Reorders
  // never refresh: a late refresh would overwrite moves made after it started.
  useEffect(() => {
    if (savingRef.current) return;
    setItems(rows);
    setSavedRows(rows);
  }, [rows]);

  const featuredIds = new Set(
    featured
      ? items.filter(isPublishedRow).slice(0, featured.count).map(getCollectionRowId)
      : []
  );

  async function saveOrder(next: Record<string, unknown>[]) {
    const ids = next.map(getCollectionRowId);
    if (ids.join("|") === savedRows.map(getCollectionRowId).join("|")) return;

    // One save at a time; controls are disabled meanwhile, so no move is lost.
    savingRef.current = true;
    setSaveState({ kind: "saving" });
    try {
      const response = await fetch(`/api/admin/${slug}/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error ?? "Failed to save order.");

      setSavedRows(next);
      setSaveState({ kind: "saved" });
    } catch (error) {
      setItems(savedRows);
      setSaveState({
        kind: "error",
        message: error instanceof Error ? error.message : "Failed to save order.",
      });
    } finally {
      savingRef.current = false;
    }
  }

  function moveBy(index: number, delta: number) {
    if (savingRef.current) return;
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = moveItem(items, index, target);
    setItems(next);
    void saveOrder(next);
  }

  function handleDragEnd() {
    dragArmed.current = false;
    if (dragIndex === null) return;
    setDragIndex(null);
    void saveOrder(items);
  }

  async function handleCreate() {
    setCreating(true);
    setCreateError(null);

    try {
      const response = await fetch(`/api/admin/${slug}`, { method: "POST" });
      const body = (await response.json()) as {
        data?: Record<string, unknown>;
        error?: string;
      };

      if (!response.ok || !body.data) {
        throw new Error(body.error ?? "Failed to create.");
      }

      const rowId = getCollectionRowId(body.data);
      router.push(`${listBasePath}/${encodeURIComponent(rowId)}`);
      router.refresh();
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : "Failed to create.");
      setCreating(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);

    try {
      const response = await fetch(
        `/api/admin/${slug}/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const body = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(body.error ?? "Failed to delete.");
      }

      setDeleteTarget(null);
      router.refresh();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Failed to delete.");
    } finally {
      setDeleting(false);
    }
  }

  const createButton = (
    <button
      type="button"
      className={styles.collectionCreateButton}
      onClick={() => void handleCreate()}
      disabled={creating}
    >
      <Plus size={15} strokeWidth={1.75} aria-hidden />
      {creating ? "Creating…" : "New entry"}
    </button>
  );

  const listContent =
    rows.length === 0 ? (
      <div className={styles.emptyState}>
        <p className={styles.title}>No entries yet</p>
        <p className={styles.lead}>
          Create the first {label.toLowerCase()} entry to start editing.
        </p>
        <div className={styles.collectionEmptyActions}>
          {createButton}
          {createError ? (
            <p className={`${styles.status} ${styles.statusError}`}>{createError}</p>
          ) : null}
        </div>
      </div>
    ) : (
      <>
        <div className={styles.collectionToolbar}>
          {createButton}
          {createError ? (
            <p className={`${styles.status} ${styles.statusError}`}>{createError}</p>
          ) : null}
          {sortable ? (
            <p className={styles.collectionSortHint} aria-live="polite">
              {saveState.kind === "saving" ? (
                "Saving order…"
              ) : saveState.kind === "saved" ? (
                "Order saved."
              ) : saveState.kind === "error" ? (
                <span className={styles.statusError}>{saveState.message}</span>
              ) : featured ? (
                `Drag to reorder. The top ${featured.count} published entries appear as ${featured.label.toLowerCase()}.`
              ) : (
                "Drag to reorder."
              )}
            </p>
          ) : null}
        </div>
        <ul className={styles.collectionList}>
          {items.map((row, index) => {
            const rowId = getCollectionRowId(row);
            const title = getCollectionRowTitle(row);
            const meta = getCollectionRowMeta(row);
            const status = getCollectionRowStatus(row);
            const isDragging = dragIndex === index;

            return (
              <li
                key={rowId}
                className={`${styles.collectionItem} ${isDragging ? styles.collectionItemDragging : ""}`.trim()}
                draggable={sortable}
                onDragStart={(event) => {
                  // Only start a drag from the grip handle, so text stays selectable.
                  if (!sortable || !dragArmed.current || savingRef.current) {
                    event.preventDefault();
                    return;
                  }
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", rowId);
                  setDragIndex(index);
                }}
                onDragOver={(event) => {
                  if (dragIndex === null) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  if (dragIndex !== index) {
                    setItems((current) => moveItem(current, dragIndex, index));
                    setDragIndex(index);
                  }
                }}
                onDrop={(event) => event.preventDefault()}
                onDragEnd={handleDragEnd}
              >
                {sortable ? (
                  <div className={styles.collectionSortControls}>
                    <span
                      className={styles.collectionDragHandle}
                      title="Drag to reorder"
                      aria-hidden
                      onPointerDown={() => {
                        dragArmed.current = true;
                      }}
                      onPointerUp={() => {
                        dragArmed.current = false;
                      }}
                    >
                      <GripVertical size={16} strokeWidth={1.75} />
                    </span>
                    <span className={styles.collectionPosition}>{index + 1}</span>
                    <span className={styles.collectionMoveButtons}>
                      <button
                        type="button"
                        className={styles.collectionMoveButton}
                        onClick={() => moveBy(index, -1)}
                        disabled={index === 0 || saveState.kind === "saving"}
                        aria-label={`Move “${title}” up`}
                      >
                        <ArrowUp size={13} strokeWidth={2} aria-hidden />
                      </button>
                      <button
                        type="button"
                        className={styles.collectionMoveButton}
                        onClick={() => moveBy(index, 1)}
                        disabled={index === items.length - 1 || saveState.kind === "saving"}
                        aria-label={`Move “${title}” down`}
                      >
                        <ArrowDown size={13} strokeWidth={2} aria-hidden />
                      </button>
                    </span>
                  </div>
                ) : null}
                <div className={styles.collectionItemMain}>
                  <div className={styles.collectionItemText}>
                    <h2 className={styles.collectionItemTitle}>{title}</h2>
                    {meta ? <p className={styles.collectionItemMeta}>{meta}</p> : null}
                  </div>
                  {featured && featuredIds.has(rowId) ? (
                    <AdminBadge tone="default">{featured.label}</AdminBadge>
                  ) : null}
                  {status ? (
                    <AdminBadge
                      tone={
                        status.tone === "error"
                          ? "error"
                          : status.tone === "success"
                            ? "success"
                            : status.tone === "warning"
                              ? "warning"
                              : "default"
                      }
                    >
                      {status.label}
                    </AdminBadge>
                  ) : null}
                </div>

                <div className={styles.collectionItemActions}>
                  <Link
                    href={`${listBasePath}/${encodeURIComponent(rowId)}`}
                    className={styles.collectionEditButton}
                  >
                    <Pencil size={15} strokeWidth={1.75} aria-hidden />
                    Edit
                  </Link>
                  <button
                    type="button"
                    className={styles.collectionDeleteButton}
                    onClick={() => setDeleteTarget({ id: rowId, title })}
                  >
                    <Trash2 size={15} strokeWidth={1.75} aria-hidden />
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </>
    );

  const deleteModal = (
    <CmsConfirmModal
      open={deleteTarget !== null}
      title="Delete this entry?"
      description={
        deleteError
          ? deleteError
          : `“${deleteTarget?.title ?? ""}” will be permanently removed from ${label.toLowerCase()}.`
      }
      confirmLabel="Delete"
      cancelLabel="Cancel"
      confirmTone="danger"
      loading={deleting}
      onConfirm={() => void handleDelete()}
      onCancel={() => {
        setDeleteTarget(null);
        setDeleteError(null);
      }}
    />
  );

  if (embedded) {
    return (
      <>
        {listContent}
        {deleteModal}
      </>
    );
  }

  return (
    <div className={styles.editor}>
      <EditorHeader
        title={label}
        description={`${description} · ${items.length} ${items.length === 1 ? "entry" : "entries"}`}
      />

      {listContent}

      {deleteModal}
    </div>
  );
}
