
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ViewHistory.css";

function ViewHistory() {
  const navigate = useNavigate();

  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);

  // TEMPORARY TESTING MODE
  // Evaluation ke baad ise false kar dena.
  const TEST_MODE = true;

  // ================= FETCH HISTORY =================

  const fetchHistory = async () => {
    try {
      const studentId = localStorage.getItem("userId");

      if (!studentId) {
        setError("Student information not found.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/laundry/${studentId}`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch laundry history."
        );
      }

      const groupedRecords = {};

      result.data.forEach((item) => {
        if (!groupedRecords[item.record_id]) {
          groupedRecords[item.record_id] = {
            recordId: item.record_id,
            slipNumber: item.slip_number,
            date: item.submission_date,
            items: item.number_of_items,
            status: item.status || "Submitted",
            isCollectionDay:
              Number(item.is_collection_day) === 1,
            clothes: [],
          };
        }

        groupedRecords[item.record_id].clothes.push({
          name: item.item_type,
          quantity: item.quantity,
        });
      });

      const history = Object.values(groupedRecords);

      // Latest submission first
      history.sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime()
      );

      setReceipts(history);
      setError("");
    } catch (err) {
      console.error("History fetch error:", err);
      setError("Unable to load laundry history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // ================= DATE & TIME =================

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";

    const date = new Date(dateString);

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return "N/A";

    const date = new Date(dateString);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ================= INDIA DATE =================

  const getIndiaDateKey = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  // ================= COLLECTION ELIGIBILITY =================

  const canConfirmReceipt = (receipt) => {
    const today = getIndiaDateKey(new Date());
    const submissionDate = getIndiaDateKey(receipt.date);

    const isOldSubmission = submissionDate < today;

    const isNotCollected =
      String(receipt.status).toLowerCase() !== "collected";

    const isCollectionDay = receipt.isCollectionDay;

    // TEST MODE: collection-day check temporarily bypassed
    if (TEST_MODE) {
      return isOldSubmission && isNotCollected;
    }

    // NORMAL MODE
    return (
      isCollectionDay &&
      isOldSubmission &&
      isNotCollected
    );
  };

  // ================= VIEW RECEIPT =================

  const handleViewReceipt = async (receipt) => {
    try {
      const studentId = localStorage.getItem("userId");

      if (!studentId) {
        alert("Student information not found.");
        return;
      }

      const response = await fetch(
        `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/laundry/record/${receipt.recordId}/${studentId}`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load receipt."
        );
      }

      const record = result.data;

      const items = record.items.map((item) => ({
        name: item.item_type,
        quantity: item.quantity,
      }));

      // Get student details
      const userResponse = await fetch(
        `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/users/${studentId}`
      );

      const userResult = await userResponse.json();

      const user = userResult.success
        ? userResult.data
        : {};

      const submissionDate = new Date(record.submission_date);

      const receiptData = {
        receiptNumber: record.record_id,

        name: user.name || "N/A",
        rollNumber: user.roll_number || "N/A",
        email: user.email || "N/A",
        hostel: user.hostel || "N/A",
        laundryNumber: user.laundry_number || "N/A",

        slipNumber: record.slip_number,

        date: submissionDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),

        time: submissionDate.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),

        totalItems: record.number_of_items,

        items: items,

        // Actual Cloudinary photos
        imageUrls: record.image_urls || [],
      };

      localStorage.setItem(
        "selectedHistoryReceipt",
        JSON.stringify(receiptData)
      );

      navigate("/digital-receipt", {
        state: {
          receipt: receiptData,
        },
      });
    } catch (error) {
      console.error("VIEW RECEIPT ERROR:", error);

      alert(
        "Unable to load this receipt. Please try again."
      );
    }
  };

  // ================= RECEIVED PROPERLY =================

  const handleConfirmReceived = async (receipt) => {
    const confirmed = window.confirm(
      "Have you received all your clothes properly? Once confirmed, the laundry photos will be deleted."
    );

    if (!confirmed) return;

    try {
      const studentId = localStorage.getItem("userId");

      if (!studentId) {
        alert("Student information not found.");
        return;
      }

      setConfirmingId(receipt.recordId);

      const response = await fetch(
        `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/laundry/record/${receipt.recordId}/confirm-received`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            student_id: studentId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Unable to confirm laundry collection."
        );
      }

      // Keep SQL record, update only its status
      setReceipts((prevReceipts) =>
        prevReceipts.map((item) =>
          item.recordId === receipt.recordId
            ? {
                ...item,
                status: "Collected",
                isCollectionDay: false,
              }
            : item
        )
      );

      alert(
        `Laundry collection confirmed successfully! ${
          result.deleted_images ?? 0
        } photo(s) deleted.`
      );

    } catch (error) {
      console.error("CONFIRM RECEIVED ERROR:", error);

      alert(
        error.message ||
          "Unable to confirm. Please try again."
      );

    } finally {
      setConfirmingId(null);
    }
  };

  // ================= UI =================

  return (
    <div className="history-page">

      {/* HEADER */}

      <header className="history-header">

        <button
          className="history-back-button"
          onClick={() => navigate("/student-dashboard")}
        >
          ←
        </button>

        <div className="history-title">
          <h1>View History</h1>
          <p>Your previous laundry receipts</p>
        </div>

        <div className="history-actions">

          <button
            className="history-notification"
            onClick={() => navigate("/Notifications")}
          >
            ♧
            <span>3</span>
          </button>

          <button className="history-profile">
            ●
          </button>

        </div>

      </header>

      {/* CONTENT */}

      <main className="history-content">

        <h2 className="previous-title">
          Previous Receipts
        </h2>

        {/* LOADING */}

        {loading && (
          <div className="history-info">
            <div className="history-info-icon">
              ⏳
            </div>

            <div>
              <p>Loading your laundry history...</p>
            </div>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="history-info">
            <div className="history-info-icon">
              !
            </div>

            <div>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* NO HISTORY */}

        {!loading &&
          !error &&
          receipts.length === 0 && (
            <div className="history-info">
              <div className="history-info-icon">
                ⓘ
              </div>

              <div>
                <p>No laundry submissions found.</p>
              </div>
            </div>
          )}

        {/* RECEIPTS */}

        {!loading &&
          !error &&
          receipts.length > 0 && (

            <div className="receipt-list">

              {receipts.map((receipt) => (

                <div
                  className="history-receipt-card"
                  key={receipt.recordId}
                >

                  <div className="history-receipt-icon">
                    ▤
                  </div>

                  <div className="history-receipt-details">

                    <h3>
                      Laundry #{receipt.recordId}
                    </h3>

                    <p>
                      <span>▤</span>
                      Slip No: {receipt.slipNumber}
                    </p>

                    <p>
                      <span>▣</span>
                      {formatDate(receipt.date)} •{" "}
                      {formatTime(receipt.date)}
                    </p>

                    <p>
                      <span>♧</span>
                      {receipt.items} Items
                    </p>

                    <p>
                      <strong>Status:</strong>{" "}
                      {receipt.status}
                    </p>

                  </div>

                  {/* VIEW RECEIPT */}

                  <button
                    className="view-receipt-button"
                    onClick={() =>
                      handleViewReceipt(receipt)
                    }
                  >
                    ▤ &nbsp; View Receipt
                  </button>

                  {/* RECEIVED PROPERLY BUTTON */}

                  {canConfirmReceipt(receipt) && (

                    <button
                      className="received-properly-button"
                      onClick={() =>
                        handleConfirmReceived(receipt)
                      }
                      disabled={
                        confirmingId === receipt.recordId
                      }
                    >
                      {confirmingId === receipt.recordId
                        ? "Confirming..."
                        : "✓ Received Properly"}
                    </button>

                  )}

                </div>

              ))}

            </div>
          )}

        {/* INFO */}

        {!loading && (
          <div className="history-info">

            <div className="history-info-icon">
              ⓘ
            </div>

            <div>
              <p>
                Your laundry submissions are shown here.
              </p>

              <p>
                For any issue with your receipt, please
                contact the laundry manager.
              </p>
            </div>

          </div>
        )}

      </main>

    </div>
  );
}

export default ViewHistory;
