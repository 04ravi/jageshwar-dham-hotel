import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Staff PMS",
  description: "Private staff property management dashboard.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
