import Link from "next/link";

export default function AdminAccessDenied() {
  return <main className="store-section"><h1 className="display">ACCESS DENIED</h1>
    <p className="intro">Administrator access is required.</p><Link className="store-button" href="/">RETURN TO STORE</Link></main>;
}
