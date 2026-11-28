
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/LaundrySubmitted.css";
import API_URL from "../api";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function LaundrySubmitted() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH LAUNDRY RECORDS
  // ==========================================

  useEffect(() => {
    fetchLaundry();
  }, []);

  const fetchLaundry = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/laundry`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch laundry records."
        );
      }

      setRecords(data.data || []);

    } catch (error) {
      console.error("LAUNDRY MANAGEMENT ERROR:", error);
      setError("Unable to load laundry submissions.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // HOSTELS FROM DATABASE
  // ==========================================

  const hostels = useMemo(() => {
    const hostelList = records
      .map((record) => record.hostel)
      .filter(
        (hostel) =>
          hostel &&
          hostel.trim() !== ""
      );

    return [...new Set(hostelList)].sort();
  }, [records]);

  // ==========================================
  // FILTER RECORDS
  // ==========================================

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {

      const hostelMatch =
        selectedHostel === "ALL" ||
        (record.hostel || "NO HOSTEL") === selectedHostel;

      const searchText = search.toLowerCase().trim();

      const searchMatch =
        !searchText ||
        record.name?.toLowerCase().includes(searchText) ||
        String(record.roll_number || "")
          .toLowerCase()
          .includes(searchText) ||
        String(record.slip_number || "")
          .toLowerCase()
          .includes(searchText);

      return hostelMatch && searchMatch;
    });
  }, [records, selectedHostel, search]);

  // ==========================================
  // TOTAL CLOTHES
  // ==========================================

  const totalClothes = filteredRecords.reduce(
    (total, record) =>
      total + Number(record.number_of_items || 0),
    0
  );

  // ==========================================
  // FORMAT CLOTHES DETAILS
  // ==========================================

  const getClothesDetails = (items) => {
    if (!items || items.length === 0) {
      return "No clothing details";
    }

    return items
      .map(
        (item) =>
          `${item.item_type} x ${item.quantity}`
      )
      .join(", ");
  };

  // ==========================================
  // VIEW DIGITAL RECEIPT
  // ==========================================

  const viewReceipt = (record) => {

    const receipt = {
      recordId: record.record_id,
      laundryNumber: record.slip_number,
      slipNumber: record.slip_number,

      studentName: record.name,
      rollNumber: record.roll_number,
      phone: record.phone_number,
      email: record.email,
      hostel: record.hostel,

      totalItems: Number(
        record.number_of_items || 0
      ),

      submissionDate: record.submission_date,

      items: (record.items || []).map(
        (item) => ({
          name: item.item_type,
          quantity: Number(item.quantity || 0),
        })
      ),

      imageUrls: (record.items || [])
        .map((item) => item.image_url)
        .filter(Boolean),
    };

    navigate("/digital-receipt", {
      state: {
        receipt,
        fromAdmin: true,
      },
    });
  };

  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // ==========================================
  // DOWNLOAD PDF REPORT
  // ==========================================

  const downloadReport = () => {

    if (filteredRecords.length === 0) {
      alert("No records available to download.");
      return;
    }

    try {
      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const hostelName =
        selectedHostel === "ALL"
          ? "All Hostels"
          : selectedHostel;

      // TITLE
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(23, 63, 107);

      doc.text("CLOTH TRACER", 14, 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(13);
      doc.setTextColor(50, 50, 50);

      doc.text("Laundry Submission Report", 14, 27);

      // REPORT INFORMATION
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);

      doc.text(`Hostel: ${hostelName}`, 14, 36);

      doc.text(
        `Total Submissions: ${filteredRecords.length}`,
        14,
        43
      );

      doc.text(
        `Total Clothes: ${totalClothes}`,
        105,
        43
      );

      doc.text(
        `Generated On: ${new Date().toLocaleDateString("en-IN")}`,
        220,
        43
      );

      // TABLE DATA
      const tableRows = filteredRecords.map(
        (record, index) => [
          index + 1,
          record.record_id,
          record.slip_number || "—",
          record.name || "—",
          record.roll_number || "—",
          record.phone_number || "—",
          record.hostel || "—",
          Number(record.number_of_items || 0),
          getClothesDetails(record.items),
          formatDate(record.submission_date),
        ]
      );

      // GENERATE TABLE
      autoTable(doc, {
        startY: 50,

        head: [[
          "S.No.",
          "Record ID",
          "Slip No.",
          "Student Name",
          "Roll No.",
          "Phone",
          "Hostel",
          "Clothes",
          "Clothes Details",
          "Submitted On",
        ]],

        body: tableRows,

        theme: "grid",

        styles: {
          font: "helvetica",
          fontSize: 8,
          cellPadding: 3,
          overflow: "linebreak",
          textColor: [40, 40, 40],
        },

        headStyles: {
          fillColor: [23, 63, 107],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },

        alternateRowStyles: {
          fillColor: [240, 246, 255],
        },

        columnStyles: {
          0: { cellWidth: 12 },
          1: { cellWidth: 17 },
          2: { cellWidth: 17 },
          3: { cellWidth: 32 },
          4: { cellWidth: 23 },
          5: { cellWidth: 25 },
          6: { cellWidth: 18 },
          7: { cellWidth: 15 },
          8: { cellWidth: 65 },
          9: { cellWidth: 35 },
        },

        margin: {
          left: 14,
          right: 14,
          bottom: 18,
        },

        didDrawPage: function () {
          const pageNumber =
            doc.internal.getNumberOfPages();

          doc.setFontSize(8);
          doc.setTextColor(100, 100, 100);

          doc.text(
            `Cloth Tracer | Page ${pageNumber}`,
            14,
            doc.internal.pageSize.height - 8
          );
        },
      });

      // FILE NAME
      const safeHostelName =
        selectedHostel === "ALL"
          ? "All_Hostels"
          : selectedHostel.replace(/[^a-zA-Z0-9_-]/g, "_");

      const fileName =
        `ClothTracer_${safeHostelName}_Report.pdf`;

      // DOWNLOAD PDF
      doc.save(fileName);

    } catch (error) {
      console.error("PDF GENERATION ERROR:", error);

      alert(
        "Unable to generate PDF report. Please try again."
      );
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="laundry-submitted-page">

      {/* HEADER */}

      <header className="laundry-header">

        <div>
          <h1>👕 Laundry Submitted</h1>

          <p>
            View and manage student laundry submissions
          </p>
        </div>

        <div className="admin-user">
          🔔 &nbsp; 👤 Admin ▾
        </div>

      </header>

      <div className="breadcrumb">
        Dashboard &nbsp;›&nbsp; Laundry Management
      </div>

      {/* HOSTEL FILTER */}

      <section className="hostel-selector card">

        <div className="selector-icon">
          🏢
        </div>

        <div>

          <label>
            Select Hostel
          </label>

          <select
            value={selectedHostel}
            onChange={(e) =>
              setSelectedHostel(e.target.value)
            }
          >

            <option value="ALL">
              All Hostels
            </option>

            {hostels.map((hostel) => (
              <option
                key={hostel}
                value={hostel}
              >
                {hostel}
              </option>
            ))}

          </select>

        </div>

      </section>

      {/* SUMMARY */}

      <section className="total-card card">

        <div className="total-icon">
          📄
        </div>

        <div>

          <h3>
            Total Submissions
            {selectedHostel !== "ALL"
              ? ` (${selectedHostel})`
              : ""}
          </h3>

          <strong>
            {loading
              ? "..."
              : filteredRecords.length}
          </strong>

          <p>
            {totalClothes} clothes recorded
          </p>

        </div>

      </section>

      {/* SUBMISSIONS */}

      <section className="submissions-card card">

        <div className="section-heading">

          <div>

            <h2>
              👥 Student Submissions
              {selectedHostel !== "ALL"
                ? ` (${selectedHostel})`
                : ""}
            </h2>

            <p>
              Latest laundry records from students
            </p>

          </div>

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="🔍 Search name, roll number or slip..."
          />

        </div>

        {/* ERROR */}

        {error && (
          <div
            style={{
              background: "#fff1f1",
              color: "#b42318",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
            }}
          >
            {error}
          </div>
        )}

        {/* LOADING */}

        {loading ? (

          <div
            style={{
              textAlign: "center",
              padding: "45px",
              color: "#718096",
            }}
          >
            Loading laundry submissions...
          </div>

        ) : filteredRecords.length === 0 ? (

          <div
            style={{
              textAlign: "center",
              padding: "45px",
              color: "#718096",
            }}
          >
            No laundry submissions found.
          </div>

        ) : (

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>
                  <th>S.No.</th>
                  <th>Student Name</th>
                  <th>Roll No.</th>
                  <th>Phone No.</th>
                  <th>Clothes</th>
                  <th>Clothes Details</th>
                  <th>Submitted On</th>
                  <th>Receipt</th>
                </tr>

              </thead>

              <tbody>

                {filteredRecords.map(
                  (record, index) => (

                    <tr key={record.record_id}>

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        <strong>
                          {record.name}
                        </strong>
                      </td>

                      <td>
                        {record.roll_number || "—"}
                      </td>

                      <td>
                        {record.phone_number || "—"}
                      </td>

                      <td>
                        <span
                          style={{
                            fontWeight: "700",
                            color: "#173f6b",
                          }}
                        >
                          {record.number_of_items}
                        </span>
                      </td>

                      <td>
                        {getClothesDetails(record.items)}
                      </td>

                      <td>
                        {formatDate(record.submission_date)}
                      </td>

                      <td>

                        <button
                          className="receipt-btn"
                          onClick={() =>
                            viewReceipt(record)
                          }
                        >
                          View Receipt
                        </button>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

        {/* FOOTER */}

        {!loading &&
          filteredRecords.length > 0 && (

            <div className="table-footer">

              <p>
                Showing{" "}
                <strong>
                  {filteredRecords.length}
                </strong>{" "}
                submission
                {filteredRecords.length !== 1
                  ? "s"
                  : ""}
              </p>

            </div>

          )}

      </section>

      {/* DOWNLOAD REPORT */}

      <section className="download-card card">

        <div>

          <h2>
            📄 Download Report
          </h2>

          <p>
            Download laundry submission details
            for{" "}
            {selectedHostel === "ALL"
              ? "all hostels"
              : selectedHostel}.
          </p>

        </div>

        <button
          className="download-btn"
          onClick={downloadReport}
          disabled={loading || filteredRecords.length === 0}
        >
          ⬇ Download Report (PDF)
        </button>

      </section>

    </div>
  );
}

export default LaundrySubmitted;
