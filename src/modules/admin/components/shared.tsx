import Link from "next/link";
import type { ReactNode } from "react";
import { limit, type Filters } from "../repositories/admin";

export function Heading({ title, description }: { title: string; description: string }) {
  return <header className="admin-heading"><p className="eyebrow">WORKSPACE / {title.toUpperCase()}</p>
    <h1>{title}</h1><p className="muted">{description}</p></header>;
}

export function filterLink(section: string, filters: Filters, changes: Partial<Filters> = {}) {
  const { q, status, page } = { ...filters, ...changes };
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return "/admin/" + section + (params.size ? "?" + params : "");
}

export function Toolbar({ section, filters, statuses, children }: { section: string; filters: Filters; statuses: string[]; children?: ReactNode }) {
  return <>
    <div className="admin-toolbar"><form action={"/admin/" + section}>
      <label className="store-field"><span>SEARCH</span><input type="search" placeholder={`Search ${section === "inventory" ? "products" : section}…`} name="q" maxLength={120} defaultValue={filters.q} /></label>
      <input type="hidden" name="status" value={filters.status} /><button className="sr-only">Search</button>
    </form>{children}</div>
    <nav className="admin-tabs" aria-label="Filter by status">{["", ...statuses].map(status => <Link key={status}
      aria-current={filters.status === status ? "page" : undefined} href={filterLink(section, filters, { status, page: 1 })}>{status || "ALL"}</Link>)}</nav>
  </>;
}

export function Pagination({ section, filters, total }: { section: string; filters: Filters; total: number }) {
  const start = (filters.page - 1) * limit;
  return <nav className="admin-pagination" aria-label="Pagination">
    Showing {start < total ? start + 1 : 0}–{start < total ? Math.min(start + limit, total) : 0} of {total}
    {filters.page > 1 && <Link href={filterLink(section, filters, { page: filters.page - 1 })}>Previous</Link>}
    {start + limit < total && filters.page < 999 && <Link href={filterLink(section, filters, { page: filters.page + 1 })}>Next</Link>}
  </nav>;
}

export function Table({ columns, rows }: { columns: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  if (!rows.length) return <p className="white-panel">No results found.</p>;
  return <table className="admin-table"><thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={row.key}>{row.cells.map((cell, index) => index === 0
      ? <th key={columns[index]} scope="row">{cell}</th>
      : <td key={columns[index]} data-label={columns[index]}>{cell}</td>)}</tr>)}</tbody></table>;
}

export function Status({ label }: { label: string }) {
  return <span className="admin-status" data-status={label.toLowerCase()}>{label.toLowerCase()}</span>;
}
