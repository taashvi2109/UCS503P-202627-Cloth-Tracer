import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminViewHistory.css";
const API_URL = "http://https://ucs503p-202627-cloth-tracer-production.up.railway.app ";

function AdminViewHistory() {
  const navigate = useNavigate();

  const [laundryRecords, setLaundryRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);

  const [studentName, setStudentName] = useState("");
  const [selectedHostel, setSelectedHostel] = useState("All Hostels");
  const [laundryNo, setLaundryNo] = useState("");
  const [submittedOn, setSubmittedOn] = useState("");

  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [openStudents, setOpenStudents] = useState({});
  const [openHostels, setOpenHostels] = useState({});

  // --------------------------------
  // FETCH HISTORY FROM DATABASE
  // --------------------------------
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/history`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch laundry history."
        );
      }

      const formattedRecords = result.data.map((record) => ({
        id: record.record_id,
        studentId: record.student_id,
        laundryNo: record.slip_number,
        studentName: record.name,
        rollNo: record.roll_number,
        phoneNumber: record.phone_number,
        hostel: record.hostel || "Not Assigned",
        items: record.number_of_items,
        submittedOn: formatDate(record.submission_date),
        rawDate: record.submission_date,
      }));

      setLaundryRecords(formattedRecords);
      setFilteredRecords(formattedRecords);
    } catch (err) {
      console.error("HISTORY FETCH ERROR:", err);
      setError(
        err.message || "Failed to load laundry history."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // FORMAT DATE
  // --------------------------------
  const formatDate = (dateValue) => {
    if (!dateValue) return "-";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // --------------------------------
  // DYNAMIC HOSTELS
  // --------------------------------
  const availableHostels = [
    ...new Set(
      laundryRecords
        .map((record) => record.hostel)
        .filter(Boolean)
    ),
  ].sort();

  // --------------------------------
  // DYNAMIC DATES
  // --------------------------------
  const availableDates = [
    ...new Set(
      laundryRecords
        .filter(
          (record) =>
            selectedHostel === "All Hostels" ||
            record.hostel === selectedHostel
        )
        .map((record) => record.submittedOn)
    ),
  ];

  // --------------------------------
  // SEARCH
  // --------------------------------
  const handleSearch = () => {
    const enteredName =
      studentName.trim().toLowerCase();

    const enteredLaundryNo =
      laundryNo.trim().toLowerCase();

    const enteredDate =
      submittedOn.trim().toLowerCase();

    const result = laundryRecords.filter((record) => {
      const nameMatch =
        enteredName === "" ||
        record.studentName
          .toLowerCase()
          .includes(enteredName);

      const hostelMatch =
        selectedHostel === "All Hostels" ||
        record.hostel === selectedHostel;

      const laundryMatch =
        enteredLaundryNo === "" ||
        record.laundryNo
          .toLowerCase()
          .includes(enteredLaundryNo);

      const dateMatch =
        enteredDate === "" ||
        record.submittedOn
          .toLowerCase() === enteredDate;

      return (
        nameMatch &&
        hostelMatch &&
        laundryMatch &&
        dateMatch
      );
    });

    setFilteredRecords(result);
    setSearched(true);

    setOpenStudents({});
    setOpenHostels({});
  };

  // --------------------------------
  // CLEAR FILTERS
  // --------------------------------
  const handleClearFilters = () => {
    setStudentName("");
    setSelectedHostel("All Hostels");
    setLaundryNo("");
    setSubmittedOn("");

    setFilteredRecords(laundryRecords);
    setSearched(false);

    setOpenStudents({});
    setOpenHostels({});
  };

  // --------------------------------
  // HOSTEL CHANGE
  // --------------------------------
  const handleHostelChange = (event) => {
    setSelectedHostel(event.target.value);
    setSubmittedOn("");
  };

  // --------------------------------
  // GROUP BY STUDENT
  // --------------------------------
  const groupedByStudent = filteredRecords.reduce(
    (groups, record) => {
      if (!groups[record.studentName]) {
        groups[record.studentName] = [];
      }

      groups[record.studentName].push(record);

      return groups;
    },
    {}
  );

  // --------------------------------
  // GROUP BY HOSTEL
  // --------------------------------
  const groupedByHostel = filteredRecords.reduce(
    (groups, record) => {
      if (!groups[record.hostel]) {
        groups[record.hostel] = [];
      }

      groups[record.hostel].push(record);

      return groups;
    },
    {}
  );

  // --------------------------------
  // TOGGLE STUDENT
  // --------------------------------
  const toggleStudent = (student) => {
    setOpenStudents((previous) => ({
      ...previous,
      [student]: !previous[student],
    }));
  };

  // --------------------------------
  // TOGGLE HOSTEL
  // --------------------------------
  const toggleHostel = (hostel) => {
    setOpenHostels((previous) => ({
      ...previous,
      [hostel]: !previous[hostel],
    }));
  };

  // --------------------------------
  // VIEW LAUNDRY RECEIPT
  // --------------------------------
  const handleView = async (record) => {
    try {
      const response = await fetch(
        `${API_URL}/api/laundry/record/${record.id}/${record.studentId}`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load laundry record."
        );
      }

      const laundry = result.data;

      const receipt = {
        recordId: laundry.record_id,
        slipNumber: laundry.slip_number,
        totalItems: laundry.number_of_items,

        items: laundry.items.map((item) => ({
          name: item.item_type,
          quantity: item.quantity,
        })),

        imageUrls: laundry.image_urls || [],

        submissionDate: laundry.submission_date,
      };

      navigate("/digital-receipt", {
        state: {
          receipt,
          fromAdmin: true,
        },
      });
    } catch (err) {
      console.error("VIEW HISTORY ERROR:", err);

      alert(
        err.message ||
          "Unable to open laundry receipt."
      );
    }
  };

  // --------------------------------
  // SIDEBAR
  // --------------------------------
  const handleLogout = () => {
    localStorage.removeItem("adminId");
    localStorage.removeItem("adminEmail");

    navigate("/admin-login");
  };

  // --------------------------------
  // UI
  // --------------------------------
  return (
    <div className="admin-history-page">

      {/* SIDEBAR */}
      <aside className="history-sidebar">

        <div className="sidebar-logo">
          <div className="logo-icon">⌂</div>

          <h2>Mangla Laundry</h2>

          <p>Admin Portal</p>
        </div>

        <nav className="sidebar-nav">

          <button
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            🏠 Dashboard
          </button>

          <button
            onClick={() =>
              navigate("/laundry-management")
            }
          >
            🧺 Laundry Management
          </button>

          <button
            onClick={() => navigate("/students")}
          >
            👥 Students
          </button>

          <button
            onClick={() => navigate("/hostels")}
          >
            🏢 Hostels
          </button>

          <button
            onClick={() =>
              navigate("/unidentified-clothes")
            }
          >
            🔍 Unidentified Clothes
          </button>

          <button
            onClick={() =>
              navigate("/send-notification")
            }
          >
            🔔 Notifications
          </button>

          <button
            onClick={() =>
              navigate("/admin-complaints")
            }
          >
            💬 Complaints
          </button>

          <button
            className="active"
            onClick={() =>
              navigate("/admin-view-history")
            }
          >
            📊 View History
          </button>

          <button
            onClick={() => navigate("/reports")}
          >
            📈 Reports
          </button>

          <button
            onClick={() => navigate("/settings")}
          >
            ⚙️ Settings
          </button>

        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          ⇥ Logout
        </button>

        <div className="sidebar-bottom-text">
          Clean Clothes
          <br />
          Brighter
          <br />
          Tomorrows ♡
        </div>

      </aside>

      {/* MAIN */}
      <main className="history-main">

        {/* HEADER */}
        <header className="history-header">

          <div>
            <h1>View History</h1>

            <p>
              Search and explore past laundry records
            </p>
          </div>

          <div className="admin-profile">
            <span>🔔</span>
            <span>👤</span>
            <strong>Admin⌄</strong>
          </div>

        </header>

        <div className="breadcrumb">
          Dashboard <span>›</span> View History
        </div>

        {/* FILTERS */}
        <section className="filter-card">

          <h2>🔽 Filters</h2>

          <div className="filter-grid">

            {/* STUDENT NAME */}
            <div className="filter-field">

              <label>Student Name</label>

              <input
                type="text"
                placeholder="Enter student name"
                value={studentName}
                onChange={(event) =>
                  setStudentName(event.target.value)
                }
              />

            </div>

            {/* HOSTEL */}
            <div className="filter-field">

              <label>Hostel</label>

              <select
                value={selectedHostel}
                onChange={handleHostelChange}
              >

                <option value="All Hostels">
                  All Hostels
                </option>

                {availableHostels.map((hostel) => (
                  <option
                    key={hostel}
                    value={hostel}
                  >
                    {hostel}
                  </option>
                ))}

              </select>

            </div>

            {/* DATE */}
            <div className="filter-field">

              <label>Submitted On</label>

              {selectedHostel !==
              "All Hostels" ? (
                <select
                  value={submittedOn}
                  onChange={(event) =>
                    setSubmittedOn(event.target.value)
                  }
                >

                  <option value="">
                    All Dates
                  </option>

                  {availableDates.map((date) => (
                    <option
                      key={date}
                      value={date}
                    >
                      {date}
                    </option>
                  ))}

                </select>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. 06 Sep 2026"
                  value={submittedOn}
                  onChange={(event) =>
                    setSubmittedOn(event.target.value)
                  }
                />
              )}

            </div>

            {/* LAUNDRY NO */}
            <div className="filter-field">

              <label>Laundry No.</label>

              <input
                type="text"
                placeholder="Enter laundry number"
                value={laundryNo}
                onChange={(event) =>
                  setLaundryNo(event.target.value)
                }
              />

            </div>

          </div>

          <div className="filter-actions">

            <button
              className="search-button"
              onClick={handleSearch}
            >
              🔍 Search
            </button>

            <button
              className="clear-button"
              onClick={handleClearFilters}
            >
              ⟳ Clear Filters
            </button>

          </div>

        </section>

        {/* RESULTS */}
        <section className="results-card">

          <div className="results-heading">

            <div>

              <h2>Results</h2>

              <p>
                {loading
                  ? "Loading laundry records..."
                  : searched
                  ? `${filteredRecords.length} record(s) found`
                  : `Showing ${filteredRecords.length} laundry record(s)`}
              </p>

            </div>

            <button
              className="export-button"
              onClick={() =>
                alert(
                  "Export feature will be connected next."
                )
              }
            >
              ⇩ Export
            </button>

          </div>

          {/* LOADING */}
          {loading && (
            <div className="no-results">
              Loading laundry history...
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="no-results">
              <p>{error}</p>

              <button
                className="search-button"
                onClick={fetchHistory}
              >
                Retry
              </button>
            </div>
          )}

          {/* NO RESULTS */}
          {!loading &&
            !error &&
            filteredRecords.length === 0 && (
              <div className="no-results">
                No laundry records found for the
                selected filters.
              </div>
            )}

          {/* RESULTS */}
          {!loading &&
            !error &&
            filteredRecords.length > 0 && (
              <>
                {/* STUDENT SECTION */}
                {studentName.trim() !== "" && (
                  <div className="history-section">

                    <div className="section-title">

                      <h3>
                        👤 Student Records
                      </h3>

                      <span>
                        {
                          Object.keys(
                            groupedByStudent
                          ).length
                        } students
                      </span>

                    </div>

                    {Object.entries(
                      groupedByStudent
                    ).map(
                      ([student, records]) => (
                        <div
                          className="group-box"
                          key={student}
                        >

                          <button
                            className="group-header"
                            onClick={() =>
                              toggleStudent(student)
                            }
                          >

                            <span>

                              {openStudents[
                                student
                              ]
                                ? "⌄"
                                : "›"}{" "}

                              <strong>
                                {student}
                              </strong>

                              <small>
                                {" "}
                                (
                                {
                                  records[0]
                                    .hostel
                                }{" "}
                                ·{" "}
                                {
                                  records.length
                                }{" "}
                                laundries)
                              </small>

                            </span>

                            <span>
                              {openStudents[
                                student
                              ]
                                ? "Hide"
                                : "View"}
                            </span>

                          </button>

                          {openStudents[
                            student
                          ] && (
                            <HistoryTable
                              records={records}
                              onView={handleView}
                            />
                          )}

                        </div>
                      )
                    )}

                  </div>
                )}

                {/* HOSTEL SECTION */}
                {studentName.trim() === "" &&
                  selectedHostel !==
                    "All Hostels" && (
                    <div className="history-section">

                      <div className="section-title">

                        <h3>
                          🏢 Hostel Records
                        </h3>

                        <span>
                          {
                            Object.keys(
                              groupedByHostel
                            ).length
                          } hostels
                        </span>

                      </div>

                      {Object.entries(
                        groupedByHostel
                      ).map(
                        ([hostel, records]) => (
                          <div
                            className="group-box"
                            key={hostel}
                          >

                            <button
                              className="group-header"
                              onClick={() =>
                                toggleHostel(
                                  hostel
                                )
                              }
                            >

                              <span>

                                {openHostels[
                                  hostel
                                ]
                                  ? "⌄"
                                  : "›"}{" "}

                                <strong>
                                  Hostel:{" "}
                                  {hostel}
                                </strong>

                                <small>
                                  {" "}
                                  (
                                  {
                                    records.length
                                  }{" "}
                                  laundries)
                                </small>

                              </span>

                              <span>
                                {openHostels[
                                  hostel
                                ]
                                  ? "Hide"
                                  : "View"}
                              </span>

                            </button>

                            {openHostels[
                              hostel
                            ] && (
                              <HistoryTable
                                records={
                                  records
                                }
                                onView={
                                  handleView
                                }
                              />
                            )}

                          </div>
                        )
                      )}

                    </div>
                  )}

                {/* BOTH SECTIONS */}
                {studentName.trim() === "" &&
                  selectedHostel ===
                    "All Hostels" && (
                    <>
                      {/* STUDENTS */}
                      <div className="history-section">

                        <div className="section-title">

                          <h3>
                            👤 Student Records
                          </h3>

                          <span>
                            {
                              Object.keys(
                                groupedByStudent
                              ).length
                            } students
                          </span>

                        </div>

                        {Object.entries(
                          groupedByStudent
                        ).map(
                          ([student, records]) => (
                            <div
                              className="group-box"
                              key={student}
                            >

                              <button
                                className="group-header"
                                onClick={() =>
                                  toggleStudent(
                                    student
                                  )
                                }
                              >

                                <span>

                                  {openStudents[
                                    student
                                  ]
                                    ? "⌄"
                                    : "›"}{" "}

                                  <strong>
                                    {student}
                                  </strong>

                                  <small>
                                    {" "}
                                    (
                                    {
                                      records[0]
                                        .hostel
                                    }{" "}
                                    ·{" "}
                                    {
                                      records.length
                                    }{" "}
                                    laundries)
                                  </small>

                                </span>

                                <span>
                                  {openStudents[
                                    student
                                  ]
                                    ? "Hide"
                                    : "View"}
                                </span>

                              </button>

                              {openStudents[
                                student
                              ] && (
                                <HistoryTable
                                  records={records}
                                  onView={
                                    handleView
                                  }
                                />
                              )}

                            </div>
                          )
                        )}

                      </div>

                      {/* HOSTELS */}
                      <div className="history-section">

                        <div className="section-title">

                          <h3>
                            🏢 Hostel Records
                          </h3>

                          <span>
                            {
                              Object.keys(
                                groupedByHostel
                              ).length
                            } hostels
                          </span>

                        </div>

                        {Object.entries(
                          groupedByHostel
                        ).map(
                          ([hostel, records]) => (
                            <div
                              className="group-box"
                              key={hostel}
                            >

                              <button
                                className="group-header"
                                onClick={() =>
                                  toggleHostel(
                                    hostel
                                  )
                                }
                              >

                                <span>

                                  {openHostels[
                                    hostel
                                  ]
                                    ? "⌄"
                                    : "›"}{" "}

                                  <strong>
                                    Hostel:{" "}
                                    {hostel}
                                  </strong>

                                  <small>
                                    {" "}
                                    (
                                    {
                                      records.length
                                    }{" "}
                                    laundries)
                                  </small>

                                </span>

                                <span>
                                  {openHostels[
                                    hostel
                                  ]
                                    ? "Hide"
                                    : "View"}
                                </span>

                              </button>

                              {openHostels[
                                hostel
                              ] && (
                                <HistoryTable
                                  records={
                                    records
                                  }
                                  onView={
                                    handleView
                                  }
                                />
                              )}

                            </div>
                          )
                        )}

                      </div>
                    </>
                  )}
              </>
            )}

        </section>

        <footer className="history-footer">

          <span>
            © 2025 Mangla Laundry. All rights
            reserved.
          </span>

          <span>
            Making Laundry Simple
          </span>

        </footer>

      </main>
    </div>
  );
}

// ======================================
// HISTORY TABLE
// ======================================

function HistoryTable({
  records,
  onView,
}) {
  return (
    <div className="table-wrapper">

      <table>

        <thead>
          <tr>
            <th>S.No.</th>
            <th>Laundry No.</th>
            <th>Student Name</th>
            <th>Roll No.</th>
            <th>Hostel</th>
            <th>Items</th>
            <th>Submitted On</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>

          {records.map((record, index) => (
            <tr key={record.id}>

              <td>{index + 1}</td>

              <td>
                {record.laundryNo}
              </td>

              <td>
                {record.studentName}
              </td>

              <td>
                {record.rollNo}
              </td>

              <td>
                {record.hostel}
              </td>

              <td>
                {record.items}
              </td>

              <td>
                {record.submittedOn}
              </td>

              <td>

                <button
                  className="view-button"
                  onClick={() =>
                    onView(record)
                  }
                >
                  👁 View
                </button>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}

export default AdminViewHistory;