import IssuedBooksTable from "../../components/librarian/IssuedBooksTable";

const IssuedBooksPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Issued Books</h1>
          <p className="text-gray-500 mt-1">Manage currently issued books</p>
        </div>
      </div>

      <IssuedBooksTable />
    </div>
  );
};

export default IssuedBooksPage;
