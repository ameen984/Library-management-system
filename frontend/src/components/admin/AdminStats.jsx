import StatsPanel from "../ui/StatsPanel";

const AdminStats = ({data}) => {
   if (!data) return null;

  // ✅ DESTRUCTURING HERE
  const { totalBooks, totalUsers, issuedBooks, pendingReturns ,librarians} = data;
  const adminStats = [
    {
      title: "Total Books",
      value: totalBooks,
    },
    {
      title: "Books Issued",
      value:issuedBooks,
    },
    {
      title: "Active Users",
      value:totalUsers,
    },
    {
      title: "Librarians",
      value:librarians ,
    },
    {
      title: "PendingReturns",
      value: pendingReturns ,
    },
  ];

  return <StatsPanel stats={adminStats} />;
};

export default AdminStats;
