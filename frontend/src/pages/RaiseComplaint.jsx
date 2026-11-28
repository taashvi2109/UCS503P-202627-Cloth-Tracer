import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/RaiseComplaint.css";

function RaiseComplaint() {
    const navigate = useNavigate();

    const [category, setCategory] = useState("");
    const [receiptId, setReceiptId] = useState("");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState("");

    // Automatically loaded student information
    const [student, setStudent] = useState(null);

    const [notes, setNotes] = useState("");

    // Laundry record data
    const [laundryRecord, setLaundryRecord] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);

    const [loadingRecord, setLoadingRecord] = useState(false);
    const [loadingStudent, setLoadingStudent] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const categories = [
        {
            name: "Late Delivery",
            icon: "◷",
            text: "Delivery delayed beyond promised time",
        },
        {
            name: "Clothes Damaged",
            icon: "👕",
            text: "Received clothes are damaged",
        },
        {
            name: "Missing Items",
            icon: "▣",
            text: "Items missing from your order",
        },
        {
            name: "Poor Cleaning",
            icon: "🧼",
            text: "Clothes not cleaned properly",
        },
        {
            name: "Wrong Item Returned",
            icon: "♧",
            text: "Received wrong item back",
        },
        {
            name: "Other Issue",
            icon: "☷",
            text: "Any other issue not listed above",
        },
    ];

    // ======================================================
    // LOAD LOGGED-IN STUDENT
    // ======================================================

    useEffect(() => {
        const loadStudent = async () => {
            const studentId = localStorage.getItem("userId");

            if (!studentId) {
                alert("Student information not found. Please login again.");
                setLoadingStudent(false);
                return;
            }

            try {
                const response = await fetch(
                    `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/users/${studentId}`
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    alert(
                        result.message ||
                        "Unable to load student information."
                    );
                    return;
                }

                setStudent(result.data);

            } catch (error) {
                console.error(
                    "LOAD STUDENT ERROR:",
                    error
                );

                alert(
                    "Unable to connect to the server."
                );
            } finally {
                setLoadingStudent(false);
            }
        };

        loadStudent();
    }, []);

    // ======================================================
    // LOAD LAUNDRY RECORD
    // ======================================================

    const handleLoadRecord = async () => {
        if (!receiptId.trim()) {
            alert("Please enter the Laundry Record ID.");
            return;
        }

        const studentId = localStorage.getItem("userId");

        if (!studentId) {
            alert("Student information not found. Please login again.");
            return;
        }

        setLoadingRecord(true);
        setLaundryRecord(null);
        setSelectedItem(null);

        try {
            const response = await fetch(
                `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/laundry/record/${receiptId}/${studentId}`
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                alert(
                    result.message ||
                    "Laundry record not found."
                );
                return;
            }

            setLaundryRecord(result.data);

        } catch (error) {
            console.error(
                "LOAD LAUNDRY RECORD ERROR:",
                error
            );

            alert(
                "Unable to connect to the server."
            );
        } finally {
            setLoadingRecord(false);
        }
    };

    // ======================================================
    // SELECT CLOTHING ITEM
    // ======================================================

    const handleSelectItem = (item) => {
        setSelectedItem(item);
    };

    // ======================================================
    // SUBMIT COMPLAINT
    // ======================================================

    const handleSubmit = async () => {
        if (!category) {
            alert("Please select a complaint category.");
            return;
        }

        if (!receiptId.trim()) {
            alert("Please enter the Laundry Record ID.");
            return;
        }

        if (!laundryRecord) {
            alert("Please load your laundry record first.");
            return;
        }

        if (!selectedItem) {
            alert(
                "Please select the clothing item related to your complaint."
            );
            return;
        }

        if (!description.trim()) {
            alert("Please describe your issue.");
            return;
        }

        if (!date) {
            alert("Please select the date.");
            return;
        }

        const studentId = localStorage.getItem("userId");

        if (!studentId) {
            alert(
                "Student information not found. Please login again."
            );
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch(
                "http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/complaints",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        record_id: Number(receiptId),
                        student_id: Number(studentId),
                        issue_type: category,
                        description: description.trim(),

                        // Selected laundry item
                        selected_item_id: selectedItem.item_id,
                        selected_item_type: selectedItem.item_type,
                        selected_item_photo:
                            selectedItem.image_urls?.[0] || null,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                alert(
                    result.message ||
                    "Failed to submit complaint."
                );
                return;
            }

            // Keep complaint information for success page
            const complaintData = {
                complaintId: result.data.complaint_id,

                category: result.data.issue_type,

                receiptId: result.data.record_id,

                description:
                    result.data.description,

                dateOfIssue: date,

                selectedItem: {
                    item_id: selectedItem.item_id,
                    item_type: selectedItem.item_type,
                    image_urls:
                        selectedItem.image_urls || [],
                },

                name:
                    student?.name ||
                    "Not provided",

                phone:
                    student?.phone_number ||
                    "Not provided",

                email:
                    student?.email ||
                    "",

                hostel:
                    student?.hostel ||
                    "",

                notes: notes || "",

                submittedAt:
                    new Date().toLocaleString(),
            };

            localStorage.setItem(
                "complaintData",
                JSON.stringify(complaintData)
            );

            navigate("/complaint-success");

        } catch (error) {
            console.error(
                "COMPLAINT SUBMIT ERROR:",
                error
            );

            alert(
                "Unable to connect to the server."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="complaint-page">

            {/* ==================================================
                HEADER
            ================================================== */}

            <header className="complaint-header">

                <button
                    className="complaint-back"
                    onClick={() =>
                        navigate(
                            "/student-dashboard"
                        )
                    }
                >
                    ←
                </button>

                <h1>
                    Raise Complaint
                </h1>

            </header>


            {/* ==================================================
                BRAND
            ================================================== */}

            <div className="complaint-brand">

                <div className="brand-logo">
                    🧺
                </div>

                <div>
                    <h2>
                        Mangla Laundry
                    </h2>

                    <p>
                        Clean Clothes, Happy You!
                    </p>
                </div>

            </div>


            {/* ==================================================
                MAIN
            ================================================== */}

            <main className="complaint-content">


                {/* ==================================================
                    1. CATEGORY
                ================================================== */}

                <section className="complaint-section">

                    <h2>
                        1. Complaint Category
                    </h2>

                    <p className="section-subtitle">
                        Select the category that best
                        describes your issue.
                    </p>

                    <div className="category-grid">

                        {categories.map(
                            (item) => (

                                <button
                                    key={item.name}
                                    type="button"
                                    className={`category-card ${
                                        category ===
                                        item.name
                                            ? "category-selected"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        setCategory(
                                            item.name
                                        )
                                    }
                                >

                                    <div className="category-icon">
                                        {item.icon}
                                    </div>

                                    <div className="category-text">

                                        <h3>
                                            {item.name}
                                        </h3>

                                        <p>
                                            {item.text}
                                        </p>

                                    </div>

                                </button>

                            )
                        )}

                    </div>

                </section>


                {/* ==================================================
                    2. COMPLAINT DETAILS
                ================================================== */}

                <section className="complaint-section">

                    <h2>
                        2. Complaint Details
                    </h2>

                    <p className="section-subtitle">
                        Select your laundry record and
                        the item related to your complaint.
                    </p>


                    {/* LAUNDRY RECORD */}

                    <label>
                        Laundry Record ID
                        <b>*</b>
                    </label>

                    <div
                        style={{
                            display: "flex",
                            gap: "10px",
                            alignItems: "center",
                        }}
                    >

                        <input
                            type="text"
                            placeholder="Enter Laundry Record ID"
                            value={receiptId}
                            onChange={(e) => {
                                setReceiptId(
                                    e.target.value
                                );

                                // Clear previously loaded
                                // record if ID changes
                                setLaundryRecord(null);
                                setSelectedItem(null);
                            }}
                            style={{
                                flex: 1,
                            }}
                        />

                        <button
                            type="button"
                            onClick={
                                handleLoadRecord
                            }
                            disabled={
                                loadingRecord
                            }
                            style={{
                                padding: "12px 18px",
                                border: "none",
                                borderRadius: "8px",
                                background:
                                    "#4c16c7",
                                color: "white",
                                cursor:
                                    loadingRecord
                                        ? "not-allowed"
                                        : "pointer",
                                whiteSpace:
                                    "nowrap",
                            }}
                        >
                            {loadingRecord
                                ? "Loading..."
                                : "Load Record"}
                        </button>

                    </div>


                    {/* ==================================================
                        LAUNDRY ITEMS
                    ================================================== */}

                    {laundryRecord && (

                        <div
                            style={{
                                marginTop: "20px",
                            }}
                        >

                            <label>
                                Select Item Related
                                to Complaint
                                <b>*</b>
                            </label>

                            <p
                                className="section-subtitle"
                                style={{
                                    marginBottom: "15px",
                                }}
                            >
                                Select the clothing item
                                from your original laundry
                                submission. Its existing
                                photo will be used as proof.
                            </p>


                            {/* RECORD INFO */}

                            <div
                                style={{
                                    padding: "12px 15px",
                                    marginBottom: "15px",
                                    borderRadius: "10px",
                                    background:
                                        "#f7f3ff",
                                    border:
                                        "1px solid #e5d9ff",
                                }}
                            >

                                <strong>
                                    Laundry Record #
                                    {
                                        laundryRecord.record_id
                                    }
                                </strong>

                                <div
                                    style={{
                                        fontSize: "13px",
                                        marginTop: "4px",
                                        color: "#666",
                                    }}
                                >
                                    Slip No:{" "}
                                    {
                                        laundryRecord.slip_number
                                    }
                                    {" • "}
                                    Total Items:{" "}
                                    {
                                        laundryRecord.number_of_items
                                    }
                                </div>

                            </div>


                            {/* ITEM CARDS */}

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(auto-fill, minmax(180px, 1fr))",
                                    gap: "15px",
                                }}
                            >

                                {laundryRecord.items &&
                                laundryRecord.items.length >
                                    0 ? (

                                    laundryRecord.items.map(
                                        (item) => {

                                            const isSelected =
                                                selectedItem?.item_id ===
                                                item.item_id;

                                            return (
                                                <button
                                                    key={
                                                        item.item_id
                                                    }
                                                    type="button"
                                                    onClick={() =>
                                                        handleSelectItem(
                                                            item
                                                        )
                                                    }
                                                    style={{
                                                        border:
                                                            isSelected
                                                                ? "2px solid #4c16c7"
                                                                : "1px solid #ddd",
                                                        borderRadius:
                                                            "12px",
                                                        padding:
                                                            "10px",
                                                        background:
                                                            isSelected
                                                                ? "#f7f1ff"
                                                                : "#fff",
                                                        cursor:
                                                            "pointer",
                                                        textAlign:
                                                            "left",
                                                    }}
                                                >

                                                    {/* PHOTO */}

                                                    {item.image_urls &&
                                                    item.image_urls
                                                        .length >
                                                        0 ? (

                                                        <img
                                                            src={
                                                                item
                                                                    .image_urls[0]
                                                            }
                                                            alt={
                                                                item.item_type
                                                            }
                                                            style={{
                                                                width:
                                                                    "100%",
                                                                height:
                                                                    "150px",
                                                                objectFit:
                                                                    "cover",
                                                                borderRadius:
                                                                    "8px",
                                                                display:
                                                                    "block",
                                                            }}
                                                        />

                                                    ) : (

                                                        <div
                                                            style={{
                                                                width:
                                                                    "100%",
                                                                height:
                                                                    "150px",
                                                                borderRadius:
                                                                    "8px",
                                                                background:
                                                                    "#f1f1f1",
                                                                display:
                                                                    "flex",
                                                                alignItems:
                                                                    "center",
                                                                justifyContent:
                                                                    "center",
                                                                fontSize:
                                                                    "40px",
                                                            }}
                                                        >
                                                            👕
                                                        </div>

                                                    )}


                                                    {/* ITEM NAME */}

                                                    <div
                                                        style={{
                                                            marginTop:
                                                                "10px",
                                                        }}
                                                    >

                                                        <strong
                                                            style={{
                                                                fontSize:
                                                                    "14px",
                                                                color:
                                                                    "#222",
                                                            }}
                                                        >
                                                            {
                                                                item.item_type
                                                            }
                                                        </strong>

                                                        <p
                                                            style={{
                                                                margin:
                                                                    "4px 0 0",
                                                                fontSize:
                                                                    "12px",
                                                                color:
                                                                    "#666",
                                                            }}
                                                        >
                                                            Quantity:{" "}
                                                            {
                                                                item.quantity
                                                            }
                                                        </p>

                                                    </div>


                                                    {/* SELECTED */}

                                                    <div
                                                        style={{
                                                            marginTop:
                                                                "8px",
                                                            fontSize:
                                                                "12px",
                                                            fontWeight:
                                                                "600",
                                                            color:
                                                                isSelected
                                                                    ? "#4c16c7"
                                                                    : "#888",
                                                        }}
                                                    >
                                                        {isSelected
                                                            ? "✓ Selected"
                                                            : "Select this item"}
                                                    </div>

                                                </button>
                                            );
                                        }
                                    )

                                ) : (

                                    <p>
                                        No clothing items
                                        found for this
                                        laundry record.
                                    </p>

                                )}

                            </div>


                            {/* SELECTED ITEM MESSAGE */}

                            {selectedItem && (

                                <div
                                    style={{
                                        marginTop: "15px",
                                        padding: "12px 15px",
                                        borderRadius: "10px",
                                        background:
                                            "#eefbf3",
                                        border:
                                            "1px solid #bde8ca",
                                        color:
                                            "#176b35",
                                        fontSize: "13px",
                                    }}
                                >
                                    ✓ Selected item:{" "}
                                    <strong>
                                        {
                                            selectedItem.item_type
                                        }
                                    </strong>

                                    <br />

                                    <span>
                                        The original laundry
                                        photo will be used
                                        as complaint proof.
                                    </span>
                                </div>

                            )}

                        </div>

                    )}


                    {/* ==================================================
                        DESCRIPTION
                    ================================================== */}

                    <label
                        style={{
                            marginTop: "22px",
                            display: "block",
                        }}
                    >
                        Describe Your Issue
                        <b>*</b>
                    </label>

                    <textarea
                        className="large-textarea"
                        placeholder="Write details about your issue..."
                        maxLength={500}
                        value={description}
                        onChange={(e) =>
                            setDescription(
                                e.target.value
                            )
                        }
                    />

                    <div className="character-count">
                        {description.length}/500
                    </div>


                    {/* DATE */}

                    <label>
                        When did this issue occur?
                        <b>*</b>
                    </label>

                    <input
                        type="date"
                        value={date}
                        onChange={(e) =>
                            setDate(
                                e.target.value
                            )
                        }
                    />


                    {/* ==================================================
                        NO NEW PHOTO UPLOAD
                    ================================================== */}

                    {laundryRecord && (

                        <div
                            style={{
                                marginTop: "18px",
                                padding: "14px 16px",
                                borderRadius: "10px",
                                background:
                                    "#f7f3ff",
                                border:
                                    "1px solid #e3d5ff",
                                fontSize: "13px",
                                color: "#555",
                            }}
                        >

                            📷 <strong>
                                No need to upload
                                another photo
                            </strong>

                            <br />

                            <span>
                                The photo from your
                                original laundry submission
                                will be automatically linked
                                to this complaint.
                            </span>

                        </div>

                    )}

                </section>


                {/* ==================================================
                    3. CONTACT INFORMATION
                ================================================== */}

                <section className="complaint-section">

                    <h2>
                        3. Contact Information
                    </h2>

                    <p className="section-subtitle">
                        Your contact information is
                        automatically taken from your
                        logged-in account.
                    </p>


                    {loadingStudent ? (

                        <p>
                            Loading your account
                            information...
                        </p>

                    ) : student ? (

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: "12px",
                                marginTop: "10px",
                            }}
                        >

                            {/* NAME */}

                            <div
                                style={{
                                    padding:
                                        "14px 16px",
                                    borderRadius:
                                        "10px",
                                    background:
                                        "#f8f8fb",
                                    border:
                                        "1px solid #e5e5e8",
                                }}
                            >

                                <div
                                    style={{
                                        fontSize:
                                            "11px",
                                        color:
                                            "#777",
                                        marginBottom:
                                            "5px",
                                    }}
                                >
                                    NAME
                                </div>

                                <strong>
                                    {student.name}
                                </strong>

                            </div>


                            {/* PHONE */}

                            <div
                                style={{
                                    padding:
                                        "14px 16px",
                                    borderRadius:
                                        "10px",
                                    background:
                                        "#f8f8fb",
                                    border:
                                        "1px solid #e5e5e8",
                                }}
                            >

                                <div
                                    style={{
                                        fontSize:
                                            "11px",
                                        color:
                                            "#777",
                                        marginBottom:
                                            "5px",
                                    }}
                                >
                                    PHONE
                                </div>

                                <strong>
                                    {
                                        student.phone_number
                                    }
                                </strong>

                            </div>


                            {/* EMAIL */}

                            <div
                                style={{
                                    padding:
                                        "14px 16px",
                                    borderRadius:
                                        "10px",
                                    background:
                                        "#f8f8fb",
                                    border:
                                        "1px solid #e5e5e8",
                                }}
                            >

                                <div
                                    style={{
                                        fontSize:
                                            "11px",
                                        color:
                                            "#777",
                                        marginBottom:
                                            "5px",
                                    }}
                                >
                                    EMAIL
                                </div>

                                <strong
                                    style={{
                                        fontSize:
                                            "13px",
                                        wordBreak:
                                            "break-word",
                                    }}
                                >
                                    {student.email}
                                </strong>

                            </div>


                            {/* HOSTEL */}

                            <div
                                style={{
                                    padding:
                                        "14px 16px",
                                    borderRadius:
                                        "10px",
                                    background:
                                        "#f8f8fb",
                                    border:
                                        "1px solid #e5e5e8",
                                }}
                            >

                                <div
                                    style={{
                                        fontSize:
                                            "11px",
                                        color:
                                            "#777",
                                        marginBottom:
                                            "5px",
                                    }}
                                >
                                    HOSTEL
                                </div>

                                <strong>
                                    {student.hostel}
                                </strong>

                            </div>

                        </div>

                    ) : (

                        <p>
                            Unable to load account
                            information.
                        </p>

                    )}

                </section>


                {/* ==================================================
                    4. ADDITIONAL NOTES
                ================================================== */}

                <section className="complaint-section">

                    <h2>
                        4. Additional Notes
                        <span>
                            {" "}
                            (Optional)
                        </span>
                    </h2>

                    <p className="section-subtitle">
                        Any other information you
                        would like to add.
                    </p>

                    <textarea
                        className="notes-textarea"
                        placeholder="Additional notes..."
                        maxLength={300}
                        value={notes}
                        onChange={(e) =>
                            setNotes(
                                e.target.value
                            )
                        }
                    />

                    <div className="character-count">
                        {notes.length}/300
                    </div>

                </section>


                {/* ==================================================
                    SUBMIT
                ================================================== */}

                <section className="complaint-submit">

                    <button
                        type="button"
                        className="submit-complaint-button"
                        onClick={
                            handleSubmit
                        }
                        disabled={submitting}
                    >
                        {submitting
                            ? "Submitting..."
                            : "➤  Submit Complaint"}
                    </button>

                    <p>
                        🔒 We take your complaints
                        seriously and will resolve
                        them at the earliest.
                    </p>

                </section>

            </main>

        </div>
    );
}

export default RaiseComplaint;