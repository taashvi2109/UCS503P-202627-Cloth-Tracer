import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Notifications.css";

function Notifications() {
    const navigate = useNavigate();

    const [activeFilter, setActiveFilter] =
        useState("All");

    const notifications = [
        {
            id: 1,
            category: "Complaints",
            section: "Today",
            title: "Complaint Response Received",
            message:
                "Mangla Laundry has responded to your complaint regarding Lost Clothes.",
            time: "04:15 PM",
            icon: "💬",
            iconType: "complaint",
            unread: true,
            path: "/complaint-details",
        },

        {
            id: 2,
            category: "Orders",
            section: "Today",
            title: "Laundry Delivered",
            message:
                "Your laundry #LN20240045 has been delivered successfully.",
            time: "01:20 PM",
            icon: "👕",
            iconType: "delivered",
            unread: true,
            path: "/view-history",
        },

        {
            id: 3,
            category: "Orders",
            section: "Today",
            title: "Laundry In Progress",
            message:
                "Your laundry #LN20240046 is now in progress.",
            time: "10:30 AM",
            icon: "◷",
            iconType: "progress",
            unread: true,
            path: "/view-history",
        },

        {
            id: 4,
            category: "Complaints",
            section: "Yesterday",
            title: "Complaint Resolved",
            message:
                "Your complaint regarding Delay in Delivery has been resolved.",
            time: "Yesterday, 06:45 PM",
            icon: "✓",
            iconType: "resolved",
            unread: true,
            path: "/view-complaints",
        },

        {
            id: 5,
            category: "Orders",
            section: "Yesterday",
            title: "New Order Placed",
            message:
                "Your laundry #LN20240047 has been placed successfully.",
            time: "Yesterday, 11:10 AM",
            icon: "▤",
            iconType: "order",
            unread: true,
            path: "/view-history",
        },

        {
            id: 6,
            category: "Orders",
            section: "Earlier",
            title: "Order Reminder",
            message:
                "Don't forget! Your laundry #LN20240045 will be delivered today.",
            time: "22 Aug 2026, 08:30 PM",
            icon: "♧",
            iconType: "reminder",
            unread: false,
            path: "/view-history",
        },

        {
            id: 7,
            category: "Updates",
            section: "Earlier",
            title: "Welcome to Mangla Laundry",
            message:
                "Thank you for joining us! We're here to make your laundry experience easy and hassle-free.",
            time: "20 Aug 2026, 09:00 AM",
            icon: "ⓘ",
            iconType: "welcome",
            unread: false,
            path: null,
        },
    ];


    // =========================
    // FILTER NOTIFICATIONS
    // =========================

    const filteredNotifications =
        activeFilter === "All"
            ? notifications
            : notifications.filter(
                  (notification) =>
                      notification.category ===
                      activeFilter
              );


    // =========================
    // GROUP BY SECTION
    // =========================

    const sections = [
        "Today",
        "Yesterday",
        "Earlier",
    ];


    // =========================
    // OPEN NOTIFICATION
    // =========================

    const handleNotificationClick = (
        notification
    ) => {
        if (notification.path) {
            navigate(notification.path);
        }
    };


    return (
        <div className="notifications-page">


            {/* =========================
                HEADER
            ========================= */}

            <header className="notifications-header">

                <button
                    className="notification-back-button"
                    onClick={() =>
                        navigate(
                            "/student-dashboard"
                        )
                    }
                >
                    ←
                </button>


                <div className="notifications-heading">

                    <h1>
                        Notifications
                    </h1>

                    <p>
                        Stay updated with your
                        laundry activity
                    </p>

                </div>


                <div className="notifications-header-actions">

                    {/* BELL */}

                    <button
                        className="header-bell"
                    >
                        ♧

                        <span>
                            3
                        </span>
                    </button>


                    {/* PROFILE */}

                    <button
                        className="header-profile"
                        onClick={() =>
                            navigate(
                                "/edit-profile"
                            )
                        }
                    >
                        ●
                    </button>

                </div>

            </header>



            {/* =========================
                FILTERS
            ========================= */}

            <div className="notification-filters">

                <button
                    className={
                        activeFilter === "All"
                            ? "filter active"
                            : "filter"
                    }
                    onClick={() =>
                        setActiveFilter("All")
                    }
                >
                    ▤
                    <span>
                        All
                    </span>
                </button>


                <button
                    className={
                        activeFilter === "Orders"
                            ? "filter active"
                            : "filter"
                    }
                    onClick={() =>
                        setActiveFilter("Orders")
                    }
                >
                    👕
                    <span>
                        Orders
                    </span>
                </button>


                <button
                    className={
                        activeFilter === "Complaints"
                            ? "filter active"
                            : "filter"
                    }
                    onClick={() =>
                        setActiveFilter(
                            "Complaints"
                        )
                    }
                >
                    ⚠
                    <span>
                        Complaints
                    </span>
                </button>


                <button
                    className={
                        activeFilter === "Updates"
                            ? "filter active"
                            : "filter"
                    }
                    onClick={() =>
                        setActiveFilter(
                            "Updates"
                        )
                    }
                >
                    📢
                    <span>
                        Updates
                    </span>
                </button>

            </div>



            {/* =========================
                NOTIFICATIONS
            ========================= */}

            <main className="notifications-content">

                {sections.map(
                    (section) => {

                        const sectionNotifications =
                            filteredNotifications.filter(
                                (notification) =>
                                    notification.section ===
                                    section
                            );


                        if (
                            sectionNotifications.length ===
                            0
                        ) {
                            return null;
                        }


                        return (

                            <section
                                key={section}
                                className="notification-section"
                            >

                                <h2>
                                    {section}
                                </h2>


                                <div className="notification-list">

                                    {sectionNotifications.map(
                                        (
                                            notification
                                        ) => (

                                            <div
                                                key={
                                                    notification.id
                                                }
                                                className={`notification-card ${
                                                    notification.unread
                                                        ? "unread"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleNotificationClick(
                                                        notification
                                                    )
                                                }
                                            >


                                                {/* ICON */}

                                                <div
                                                    className={`notification-icon ${notification.iconType}`}
                                                >
                                                    {
                                                        notification.icon
                                                    }
                                                </div>


                                                {/* CONTENT */}

                                                <div className="notification-body">

                                                    <div className="notification-title-row">

                                                        <h3>
                                                            {
                                                                notification.title
                                                            }
                                                        </h3>

                                                        <span className="notification-time">
                                                            {
                                                                notification.time
                                                            }
                                                        </span>

                                                    </div>


                                                    <p>
                                                        {
                                                            notification.message
                                                        }
                                                    </p>

                                                </div>


                                                {/* UNREAD DOT */}

                                                {notification.unread && (
                                                    <span className="unread-dot"></span>
                                                )}

                                            </div>

                                        )
                                    )}

                                </div>

                            </section>

                        );
                    }
                )}


                {/* =========================
                    EMPTY STATE
                ========================= */}

                {filteredNotifications.length ===
                    0 && (

                    <div className="empty-notifications">

                        <div>
                            ♧
                        </div>

                        <h3>
                            No notifications
                        </h3>

                        <p>
                            You're all caught up!
                        </p>

                    </div>

                )}

            </main>



            {/* =========================
                INFO
            ========================= */}

            <div className="notification-info">

                <div className="info-circle">
                    ⓘ
                </div>

                <div>

                    <strong>
                        Stay updated
                    </strong>

                    <p>
                        Tap on any notification
                        to view more details.
                        You can manage your
                        notifications from here.
                    </p>

                </div>

            </div>


        </div>
    );
}

export default Notifications;