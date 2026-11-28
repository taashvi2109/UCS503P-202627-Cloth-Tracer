import { useLocation, useNavigate } from "react-router-dom";
import "../styles/DigitalReceipt.css";

function DigitalReceipt() {

    const location = useLocation();
    const navigate = useNavigate();

    // ==========================================
    // GET RECEIPT DATA
    // ==========================================

    let receipt = location.state?.receipt || null;


    // ==========================================
    // FALLBACK: LOCAL STORAGE
    // ==========================================

    if (!receipt) {

        try {

            const savedReceipt =
                localStorage.getItem(
                    "latestLaundryReceipt"
                );

            if (savedReceipt) {

                receipt =
                    JSON.parse(savedReceipt);

            }

        } catch (error) {

            console.error(
                "Error loading receipt:",
                error
            );

        }

    }


    // ==========================================
    // RECEIPT NOT FOUND
    // ==========================================

    if (!receipt) {

        return (

            <div className="receipt-page">

                <div className="receipt-not-found">

                    <div className="not-found-icon">
                        !
                    </div>

                    <h1>
                        Receipt Not Found
                    </h1>

                    <p>
                        No laundry submission was found.
                    </p>

                    <button
                        className="dashboard-btn"
                        onClick={() =>
                            navigate(
                                "/student-dashboard"
                            )
                        }
                    >
                        ← Back to Dashboard
                    </button>

                </div>

            </div>

        );

    }


    // ==========================================
    // DIGITAL RECEIPT
    // ==========================================

    return (

        <div className="receipt-page">

            <div className="receipt-container">


                {/* ==================================
                    HEADER
                ================================== */}

                <div className="receipt-header">

                    <div className="receipt-logo">
                        👕
                    </div>

                    <div>

                        <h1>
                            CLOTH <span>TRACER</span>
                        </h1>

                        <p>
                            SMART LAUNDRY SYSTEM
                        </p>

                    </div>

                </div>


                {/* ==================================
                    SUCCESS MESSAGE
                ================================== */}

                <div className="success-box">

                    <div className="success-icon">
                        ✓
                    </div>

                    <h2>
                        Laundry Submitted Successfully!
                    </h2>

                    <p>
                        Your laundry has been successfully
                        submitted.
                    </p>

                </div>


                {/* ==================================
                    RECEIPT NUMBER
                ================================== */}

                <div className="receipt-id-box">

                    <p>
                        DIGITAL RECEIPT
                    </p>

                    <h2>
                        #{receipt.receiptNumber || "N/A"}
                    </h2>

                </div>


                {/* ==================================
                    STUDENT DETAILS
                ================================== */}

                <div className="receipt-section">

                    <h3>
                        Student Details
                    </h3>

                    <div className="details-grid">


                        <div className="detail-item">

                            <span>
                                Full Name
                            </span>

                            <strong>
                                {receipt.name || "N/A"}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Roll Number
                            </span>

                            <strong>
                                {receipt.rollNumber || "N/A"}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Thapar Email
                            </span>

                            <strong>
                                {receipt.email || "N/A"}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Hostel
                            </span>

                            <strong>
                                {receipt.hostel || "N/A"}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Laundry Number
                            </span>

                            <strong>
                                {receipt.laundryNumber || "N/A"}
                            </strong>

                        </div>

                    </div>

                </div>


                {/* ==================================
                    LAUNDRY DETAILS
                ================================== */}

                <div className="receipt-section">

                    <h3>
                        Laundry Details
                    </h3>

                    <div className="details-grid">


                        <div className="detail-item">

                            <span>
                                Laundry Slip Number
                            </span>

                            <strong>
                                {receipt.slipNumber || "N/A"}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Submission Date
                            </span>

                            <strong>
                                {receipt.date || "N/A"}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Submission Time
                            </span>

                            <strong>
                                {receipt.time || "N/A"}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Total Clothes
                            </span>

                            <strong>
                                {receipt.totalItems || 0}
                            </strong>

                        </div>


                        <div className="detail-item">

                            <span>
                                Status
                            </span>

                            <strong className="status-badge">
                                SUBMITTED
                            </strong>

                        </div>

                    </div>

                </div>


                {/* ==================================
                    CLOTHES
                ================================== */}

                <div className="receipt-section">

                    <h3>
                        Clothes Submitted
                    </h3>


                    <div className="clothes-list">

                        {receipt.items &&
                            receipt.items.length > 0 ? (

                            receipt.items.map(
                                (item, index) => (

                                    <div
                                        className="clothes-row"
                                        key={index}
                                    >

                                        <div className="cloth-name">

                                            <span className="cloth-icon">
                                                👕
                                            </span>

                                            <span>
                                                {item.name}
                                            </span>

                                        </div>


                                        <strong>
                                            × {item.quantity}
                                        </strong>

                                    </div>

                                )
                            )

                        ) : (

                            <p className="no-items">
                                No clothes information available.
                            </p>

                        )}

                    </div>

                    {/* ==================================
    CLOTH PHOTOS
================================== */}

                    {receipt.imageUrls && receipt.imageUrls.length > 0 && (
                        <div className="receipt-section">
                            <h3>
                                Clothes Photos
                            </h3>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
                                    gap: "15px",
                                    marginTop: "15px",
                                }}
                            >
                                {receipt.imageUrls.map((url, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            border: "1px solid #e5e7eb",
                                            borderRadius: "12px",
                                            padding: "8px",
                                            background: "#fff",
                                            overflow: "hidden",
                                        }}
                                    >
                                        <img
                                            src={url}
                                            alt={`Clothing ${index + 1}`}
                                            style={{
                                                width: "100%",
                                                height: "150px",
                                                objectFit: "cover",
                                                borderRadius: "8px",
                                                display: "block",
                                            }}
                                        />

                                        <p
                                            style={{
                                                textAlign: "center",
                                                margin: "8px 0 2px",
                                                fontSize: "13px",
                                                color: "#666",
                                            }}
                                        >
                                            Cloth {index + 1}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {/* TOTAL */}

                    <div className="total-row">

                        <span>
                            Total Clothes
                        </span>

                        <strong>
                            {receipt.totalItems || 0}
                        </strong>

                    </div>

                </div>


                {/* ==================================
                    RECEIPT FOOTER
                ================================== */}

                <div className="receipt-footer">

                    <p>
                        Please keep this receipt for
                        future reference.
                    </p>

                    <p>
                        CLOTH TRACER · Mangla Laundry
                    </p>

                </div>


                {/* ==================================
                    ACTION BUTTONS
                ================================== */}

                <div className="receipt-actions">

                    <button
                        className="dashboard-btn"
                        onClick={() =>
                            navigate(
                                "/student-dashboard"
                            )
                        }
                    >
                        ← Back to Dashboard
                    </button>


                    <button
                        className="print-btn"
                        onClick={() =>
                            window.print()
                        }
                    >
                        🖨 Print Receipt
                    </button>

                </div>

            </div>

        </div>

    );

}

export default DigitalReceipt;