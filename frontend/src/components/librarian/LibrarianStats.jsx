import StatsPanel from "../ui/StatsPanel";
import { useGetLibrarianStatsQuery } from "../../services/librarianApi";

// Icons as SVG components
const BookIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ClipboardIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
);

const UsersIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const LibrarianStats = () => {
  const { data, isLoading } = useGetLibrarianStatsQuery();

  const stats = data?.result
    ? [
        {
          title: "Total Books",
          value: data.result.totalBooks.toLocaleString(),
          color: "blue",
          icon: <BookIcon />,
        },
        {
          title: "Available Books",
          value: data.result.availableBooks.toLocaleString(),
          color: "green",
          icon: <CheckIcon />,
        },
        {
          title: "Books Issued Today",
          value: data.result.booksIssuedToday,
          color: "yellow",
          icon: <ClipboardIcon />,
        },
        {
          title: "Total Users",
          value: data.result.totalUsers.toLocaleString(),
          color: "purple",
          icon: <UsersIcon />,
        },
      ]
    : [
        { title: "Total Books", value: "...", color: "blue", icon: <BookIcon /> },
        { title: "Available Books", value: "...", color: "green", icon: <CheckIcon /> },
        { title: "Books Issued Today", value: "...", color: "yellow", icon: <ClipboardIcon /> },
        { title: "Total Users", value: "...", color: "purple", icon: <UsersIcon /> },
      ];

  return <StatsPanel stats={stats} columns={4} />;
};

export default LibrarianStats;
