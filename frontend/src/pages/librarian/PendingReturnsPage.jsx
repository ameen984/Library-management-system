import PendingReturnsTable from "../../components/librarian/PendingReturnsTable";

const PendingReturnsPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Pending Returns</h1>
          <p className="text-gray-500 mt-1">Books that need to be returned</p>
        </div>
      </div>

      <PendingReturnsTable />
    </div>
  );
};

export default PendingReturnsPage;
