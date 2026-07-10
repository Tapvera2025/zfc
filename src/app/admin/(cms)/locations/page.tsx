"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Badge, SEOScoreBadge } from "@/components/admin/badge";
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  EyeIcon,
  ArchiveIcon,
  CopyIcon,
} from "@/components/admin/icons";
import { useToast } from "@/components/admin/toast";
import type { Location, LocationStatus } from "@/types/admin";

// ─── Types ────────────────────────────────────────────────────────────────────

type SortOption = "newest" | "oldest" | "updated" | "city";

type ListResponse = {
  success: boolean;
  data: {
    locations: Location[];
    total: number;
    totalPages: number;
    page: number;
  };
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const STATUS_FILTERS: { label: string; value: LocationStatus | "all" }[] = [
  { label: "All",       value: "all"       },
  { label: "Published", value: "published" },
  { label: "Draft",     value: "draft"     },
  { label: "Archived",  value: "archived"  },
];

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "City A–Z",       value: "city"    },
  { label: "Newest first",   value: "newest"  },
  { label: "Oldest first",   value: "oldest"  },
  { label: "Last updated",   value: "updated" },
];

const LIMIT = 20;

// ─── Row action menu ──────────────────────────────────────────────────────────

function ActionMenu({
  location,
  onPublish,
  onUnpublish,
  onArchive,
  onDuplicate,
  onDelete,
}: {
  location: Location;
  onPublish:   () => void;
  onUnpublish: () => void;
  onArchive:   () => void;
  onDuplicate: () => void;
  onDelete:    () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const item = "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-zinc-50";
  const danger = `${item} text-red-600 hover:bg-red-50`;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="rounded px-2 py-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
        aria-label="Actions"
        type="button"
      >
        ···
      </button>

      {open && (
        <div className="absolute right-0 top-8 z-20 w-44 rounded-lg border border-zinc-200 bg-white py-1 shadow-md">
          <Link
            href={`/${location.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={item + " text-zinc-700"}
          >
            <EyeIcon size={13} className="shrink-0 text-zinc-400" />
            View page
          </Link>

          {location.status !== "published" && (
            <button className={item + " text-zinc-700"} onClick={() => { onPublish(); setOpen(false); }}>
              <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-green-500" />
              Publish
            </button>
          )}
          {location.status === "published" && (
            <button className={item + " text-zinc-700"} onClick={() => { onUnpublish(); setOpen(false); }}>
              <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-yellow-400" />
              Unpublish
            </button>
          )}
          {location.status !== "archived" && (
            <button className={item + " text-zinc-700"} onClick={() => { onArchive(); setOpen(false); }}>
              <ArchiveIcon size={13} className="shrink-0 text-zinc-400" />
              Archive
            </button>
          )}

          <button className={item + " text-zinc-700"} onClick={() => { onDuplicate(); setOpen(false); }}>
            <CopyIcon size={13} className="shrink-0 text-zinc-400" />
            Duplicate
          </button>

          <div className="my-1 border-t border-zinc-100" />

          <button className={danger} onClick={() => { onDelete(); setOpen(false); }}>
            <TrashIcon size={13} className="shrink-0" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function LocationsListPage() {
  const toast = useToast();

  const [locations, setLocations]   = useState<Location[]>([]);
  const [total, setTotal]           = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch]           = useState("");
  const [status, setStatus]           = useState<LocationStatus | "all">("all");
  const [sort, setSort]               = useState<SortOption>("city");

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch ────────────────────────────────────────────────────────────────

  const fetchLocations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page:  String(page),
        limit: String(LIMIT),
        sort,
      });
      if (status !== "all") params.set("status", status);
      if (search)           params.set("search", search);

      const res  = await fetch(`/api/locations?${params}`);
      const json: ListResponse = await res.json();

      if (json.success) {
        setLocations(json.data.locations);
        setTotal(json.data.total);
        setTotalPages(json.data.totalPages);
      }
    } finally {
      setLoading(false);
      setSelectedIds(new Set());
    }
  }, [page, sort, status, search]);

  useEffect(() => { fetchLocations(); }, [fetchLocations]);

  // ── Selection ────────────────────────────────────────────────────────────

  const allOnPageSelected = locations.length > 0 && selectedIds.size === locations.length;
  const someOnPageSelected = selectedIds.size > 0 && !allOnPageSelected;

  function toggleAll() {
    setSelectedIds(allOnPageSelected ? new Set() : new Set(locations.map((l) => l.id)));
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // ── Handlers ─────────────────────────────────────────────────────────────

  function handleStatusChange(s: LocationStatus | "all") {
    setStatus(s);
    setPage(1);
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchInput(e.target.value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSearch(e.target.value);
      setPage(1);
    }, 350);
  }

  function handleSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setSort(e.target.value as SortOption);
    setPage(1);
  }

  async function handleStatusUpdate(id: string, newStatus: LocationStatus) {
    await fetch(`/api/locations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchLocations();
  }

  async function handleDuplicate(location: Location) {
    await fetch("/api/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city:                `Copy of ${location.city}`,
        regionLabel:         location.regionLabel,
        heroHeading:         location.heroHeading,
        introBody:           location.introBody,
        mapQuery:            location.mapQuery,
        faqHeading:          location.faqHeading,
        faqs:                location.faqs,
        relatedServiceSlugs: location.relatedServiceSlugs,
        status:              "draft",
        seo:                 location.seo,
      }),
    });
    fetchLocations();
  }

  async function handleDelete(id: string, city: string) {
    const ok = await toast.confirm({
      title: "Delete location page?",
      message: `"${city}" will be removed immediately and unpublished from the site. This cannot be undone.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    await fetch(`/api/locations/${id}`, { method: "DELETE" });
    toast.success(`Deleted "${city}".`);
    if (locations.length === 1 && page > 1) {
      setPage((p) => p - 1);
    } else {
      fetchLocations();
    }
  }

  async function handleBulkDelete() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    const ok = await toast.confirm({
      title: `Delete ${ids.length} location ${ids.length === 1 ? "page" : "pages"}?`,
      message: "The selected pages will be removed immediately and unpublished from the site. This cannot be undone.",
      confirmLabel: `Delete ${ids.length}`,
      danger: true,
    });
    if (!ok) return;

    setBulkDeleting(true);
    try {
      await Promise.all(ids.map((id) => fetch(`/api/locations/${id}`, { method: "DELETE" })));
      toast.success(`Deleted ${ids.length} location ${ids.length === 1 ? "page" : "pages"}.`);
      setSelectedIds(new Set());
      if (ids.length >= locations.length && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchLocations();
      }
    } catch {
      toast.error("Some locations could not be deleted. Please refresh and try again.");
      fetchLocations();
    } finally {
      setBulkDeleting(false);
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Locations</h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            {total} {total === 1 ? "location page" : "location pages"} total — each renders at zfcanada.com/city-slug
          </p>
        </div>
        <Link
          href="/admin/locations/new"
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          <PlusIcon size={14} />
          Add Location
        </Link>
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            width={14} height={14} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            placeholder="Search cities…"
            value={searchInput}
            onChange={handleSearchChange}
            className="w-56 rounded-md border border-zinc-300 bg-white py-1.5 pl-8 pr-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20"
          />
        </div>

        {/* Status filters */}
        <div className="flex rounded-md border border-zinc-200 bg-white">
          {STATUS_FILTERS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => handleStatusChange(value)}
              className={`px-3 py-1.5 text-sm font-medium transition first:rounded-l-md last:rounded-r-md ${
                status === value
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:bg-zinc-50"
              }`}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sort}
          onChange={handleSortChange}
          className="ml-auto rounded-md border border-zinc-300 bg-white py-1.5 pl-3 pr-8 text-sm text-zinc-700 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20"
        >
          {SORT_OPTIONS.map(({ label, value }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {/* Bulk action bar — appears once at least one row is selected */}
      {selectedIds.size > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-4 py-2.5">
          <p className="text-sm font-medium text-red-700">
            {selectedIds.size} {selectedIds.size === 1 ? "location" : "locations"} selected
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-white"
            >
              Clear selection
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={bulkDeleting}
              className="flex items-center gap-1.5 rounded-md bg-red-600 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <TrashIcon size={14} />
              {bulkDeleting ? "Deleting…" : `Delete selected (${selectedIds.size})`}
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border border-zinc-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-sm text-zinc-400">
            Loading…
          </div>
        ) : locations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100">
              <EditIcon size={20} className="text-zinc-400" />
            </div>
            <p className="text-sm font-medium text-zinc-700">No location pages found</p>
            <p className="mt-1 text-xs text-zinc-400">
              {search || status !== "all"
                ? "Try adjusting your filters."
                : "Add your first location page to get started."}
            </p>
            {!search && status === "all" && (
              <Link
                href="/admin/locations/new"
                className="mt-4 flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <PlusIcon size={13} />
                Add Location
              </Link>
            )}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    ref={(el) => { if (el) el.indeterminate = someOnPageSelected; }}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-zinc-300 text-red-600 focus:ring-2 focus:ring-red-400/30"
                    aria-label="Select all locations on this page"
                  />
                </th>
                <th className="px-4 py-3">City</th>
                <th className="hidden px-4 py-3 lg:table-cell">Region</th>
                <th className="hidden px-4 py-3 xl:table-cell">URL</th>
                <th className="px-4 py-3">Status</th>
                <th className="hidden px-4 py-3 lg:table-cell">Updated</th>
                <th className="px-4 py-3 text-center">SEO</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {locations.map((location) => (
                <tr key={location.id} className={`group hover:bg-zinc-50 ${selectedIds.has(location.id) ? "bg-red-50/60" : ""}`}>
                  {/* Select */}
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(location.id)}
                      onChange={() => toggleOne(location.id)}
                      className="h-4 w-4 rounded border-zinc-300 text-red-600 focus:ring-2 focus:ring-red-400/30"
                      aria-label={`Select ${location.city}`}
                    />
                  </td>

                  {/* City */}
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/locations/${location.id}/edit`}
                      className="font-medium text-zinc-900 transition hover:text-red-600"
                    >
                      {location.city}
                    </Link>
                    {location.heroHeading && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                        {location.heroHeading}
                      </p>
                    )}
                  </td>

                  {/* Region */}
                  <td className="hidden px-4 py-3 text-zinc-600 lg:table-cell">
                    {location.regionLabel}
                  </td>

                  {/* URL */}
                  <td className="hidden px-4 py-3 xl:table-cell">
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">
                      /{location.slug}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <Badge variant={location.status}>{
                      location.status.charAt(0).toUpperCase() + location.status.slice(1)
                    }</Badge>
                  </td>

                  {/* Updated */}
                  <td className="hidden px-4 py-3 text-zinc-500 lg:table-cell">
                    {formatDate(location.updatedAt)}
                  </td>

                  {/* SEO score */}
                  <td className="px-4 py-3 text-center">
                    <SEOScoreBadge score={location.seoScore} />
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/locations/${location.id}/edit`}
                        className="rounded p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                        title="Edit"
                      >
                        <EditIcon size={14} />
                      </Link>
                      <ActionMenu
                        location={location}
                        onPublish={()   => handleStatusUpdate(location.id, "published")}
                        onUnpublish={() => handleStatusUpdate(location.id, "draft")}
                        onArchive={()   => handleStatusUpdate(location.id, "archived")}
                        onDuplicate={()  => handleDuplicate(location)}
                        onDelete={()    => handleDelete(location.id, location.city)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-zinc-500">
            Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total} locations
          </p>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="rounded border border-zinc-200 px-3 py-1.5 text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
            >
              ← Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce<(number | "…")[]>((acc, p, i, arr) => {
                if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push("…");
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === "…" ? (
                  <span key={`gap-${idx}`} className="px-1 text-zinc-400">…</span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setPage(item as number)}
                    className={`rounded border px-3 py-1.5 transition ${
                      item === page
                        ? "border-red-600 bg-red-600 text-white"
                        : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                    }`}
                    type="button"
                  >
                    {item}
                  </button>
                )
              )}

            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="rounded border border-zinc-200 px-3 py-1.5 text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
