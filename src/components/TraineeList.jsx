import React, { useState } from "react";
import PropTypes from "prop-types";

const columns = [
  { id: "name", label: "Employee Name", minWidth: 150 },
];

const TraineeList = ({ employees, assessments }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  return (
    <div className="w-full px-6 py-5 bg-white rounded-lg">
      <div className="flex items-center justify-between w-full mb-4">
        <h2 className="mb-4 text-2xl font-semibold">Assessment Tracking</h2>
      </div>
      <div className="overflow-x-auto bg-white">
        <table className="min-w-full border border-collapse border-gray-300 table-auto">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  className="px-4 py-3 text-left border-b-2 border-b-gray-300"
                  style={{ minWidth: column.minWidth }}
                >
                  {column.label}
                </th>
              ))}
              {assessments.map((assessment, index) => (
                <th key={index} className="px-4 py-3 text-left border-b-2 border-b-gray-300">
                  {assessment.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((employee, idx) => (
                <tr key={idx} className="hover:bg-gray-100">
                  <td className="px-4 py-2 border border-gray-300">{employee.name}</td>
                  {assessments.map((assessment, aIdx) => (
                    <td key={aIdx} className="px-4 py-2 border border-gray-300">
                      {employee.scores[assessment.name]
                        ? `${employee.scores[assessment.name]} / 100`
                        : "Not Attempted"}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div>
          <label htmlFor="rowsPerPage" className="mr-2">
            Employees per page:
          </label>
          <select
            id="rowsPerPage"
            value={rowsPerPage}
            onChange={handleChangeRowsPerPage}
            className="px-2 py-1 border border-gray-300 rounded"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleChangePage(page - 1)}
            disabled={page === 0}
            className={`px-3 py-1 cursor-pointer rounded ${
              page === 0 ? "bg-gray-200" : "bg-blue-500 hover:bg-gray-200 text-white"
            }`}
          >
            Prev
          </button>
          <span>
            {page + 1} of {Math.ceil(employees.length / rowsPerPage)}
          </span>
          <button
            onClick={() => handleChangePage(page + 1)}
            disabled={page >= Math.ceil(employees.length / rowsPerPage) - 1}
            className={`px-3 py-1 cursor-pointer rounded ${
              page >= Math.ceil(employees.length / rowsPerPage) - 1
                ? "bg-gray-200"
                : "bg-blue-500 hover:bg-gray-200 text-white"
            }`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

// Prop validation
TraineeList.propTypes = {
  employees: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      scores: PropTypes.objectOf(PropTypes.number).isRequired,
    })
  ).isRequired,
  assessments: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default TraineeList;
