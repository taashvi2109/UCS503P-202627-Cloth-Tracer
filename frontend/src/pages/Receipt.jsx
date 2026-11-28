import { useNavigate } from "react-router-dom";
import "../styles/Receipt.css";

function Receipt() {
    const navigate = useNavigate();

    const slipNumber =
        localStorage.getItem("currentLaundrySlipNumber") ||
        "RCPT-250525-00147";

    const savedItems = JSON.parse(
        localStorage.getItem("submittedLaundryItems") || "[]"
    );

    // Quantity calculate
    const itemMap = {};

    savedItems.forEach((item) => {
        if (!itemMap[item.name]) {
            itemMap[item.name] = 0;
        }

        itemMap[item.name] += 1;
    });

    const items = Object.keys(itemMap).map((name) => ({
        name,
        quantity: itemMap[name],
    }));

    const totalItems = items.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const today = new Date();

    const date = today.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    const time = today.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
    });

    const handleHome = () => {
        navigate("/student-dashboard");
    };

    return (
        <div className="receipt-page">

            {/* HEADER */}
            <div className="receipt-header">

                <div className="laundry-logo">
                    🧺
                </div>

                <div>
                    <h1>MANGLA LAUNDRY</h1>
                    <p>Clean Clothes, Happy You!</p>
                </div>

            </div>


            {/* SUCCESS */}
            <div className="success-section">

                <div className="success-icon">
                    ✓
                </div>

                <h2>Submission Successful!</h2>

                <p>
                    Your items have been submitted successfully.
                </p>

                <button className="digital-receipt-button">
                    🧾 Digital Receipt
                </button>

            </div>


            {/* RECEIPT CARD */}
            <div className="receipt-card">

                {/* RECEIPT ID */}
                <div className="receipt-id-section">

                    <div className="receipt-icon">
                        🧾
                    </div>

                    <div>
                        <span>Receipt ID</span>

                        <strong>
                            {slipNumber}
                        </strong>

                        <small>
                            {date}, {time}
                        </small>
                    </div>

                </div>


                {/* USER DETAILS */}
                <div className="details-grid">

                    <div className="detail">
                        <span>👤</span>

                        <div>
                            <label>Name</label>
                            <p>Student</p>
                        </div>
                    </div>


                    <div className="detail">
                        <span>📅</span>

                        <div>
                            <label>Date of Submission</label>
                            <p>{date}</p>
                        </div>
                    </div>


                    <div className="detail">
                        <span>📞</span>

                        <div>
                            <label>Phone Number</label>
                            <p>6284514871</p>
                        </div>
                    </div>


                    <div className="detail">
                        <span>🕐</span>

                        <div>
                            <label>Time of Submission</label>
                            <p>{time}</p>
                        </div>
                    </div>


                    <div className="detail">
                        <span>🏢</span>

                        <div>
                            <label>Hostel</label>
                            <p>Girls Hostel, Room 205</p>
                        </div>
                    </div>

                </div>


                {/* ITEMS TABLE */}
                <div className="items-section">

                    <h3>
                        Submitted Items
                        <span>
                            (Total: {totalItems} Items)
                        </span>
                    </h3>

                    <table>

                        <thead>
                            <tr>
                                <th>S. No.</th>
                                <th>Item Type</th>
                                <th>Quantity</th>
                            </tr>
                        </thead>

                        <tbody>

                            {items.length > 0 ? (

                                items.map((item, index) => (

                                    <tr key={item.name}>

                                        <td>
                                            {index + 1}
                                        </td>

                                        <td>
                                            {item.name}
                                        </td>

                                        <td>
                                            {item.quantity}
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td>1</td>
                                    <td>No items added</td>
                                    <td>0</td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                    <div className="total-row">
                        Total Items
                        <strong>
                            {totalItems}
                        </strong>
                    </div>

                </div>


                {/* THANK YOU */}
                <div className="thank-you">

                    <span>♡</span>

                    <div>
                        <strong>
                            Thank you for using our service!
                        </strong>

                        <p>
                            We will process your items and keep you updated.
                        </p>
                    </div>

                </div>


                {/* BUTTONS */}
                <div className="receipt-buttons">

                    <button className="download-button">
                        ↓ Download Receipt
                    </button>

                    <button
                        className="home-button"
                        onClick={handleHome}
                    >
                        ⌂ Back to Home
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Receipt;