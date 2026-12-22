import React, { useEffect, useState, useMemo } from "react";
import useUser from "../../../../Hooks/useUser";
import usePublicAxios from "../../../../Hooks/usePublicAxios";
import Swal from "sweetalert2";
import {
  Eye,
  Package,
  Calendar,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  User,
  X,
  ChevronDown,
  ChevronRight,
  Printer,
  Search,
  RefreshCw,
  Truck,
  CheckCircle2,
  Clock,
} from "lucide-react";

const STATUS_TABS = [
  { id: "all", label: "All Orders" },
  { id: "pending", label: "Pending" },
  { id: "processing", label: "Processing" },
  { id: "ready-to-ship", label: "Ready to Ship" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const SellerOrders = () => {
  const { user, loading: userLoading } = useUser();
  const axiosPublic = usePublicAxios();
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [stickerOrder, setStickerOrder] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState(new Set());
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const token = localStorage.getItem("token");

  const getSellerItems = (order) =>
    (order?.items || []).filter(
      (item) => String(item.vendorId) === String(user?.id || user?._id)
    );

  const getCodAmount = (order) => {
    if (order?.paymentStatus === "paid") return 0;
    if (typeof order?.dueAtDelivery === "number") return Math.max(0, order.dueAtDelivery);
    if (typeof order?.paymentBreakdown?.dueOnDelivery === "number") {
      return Math.max(0, order.paymentBreakdown.dueOnDelivery);
    }
    if (typeof order?.remainingAmount === "number") {
      return Math.max(0, order.remainingAmount);
    }
    return Number(order?.totalAmount || 0);
  };

  // fetch orders for this seller
  const fetchOrders = async () => {
    const vendorId = user?.id || user?._id;
    if (!vendorId) return;
    setLoading(true);
    try {
      const res = await axiosPublic.get(`/seller/orders/${vendorId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const sorted = [...(res.data.orders || [])].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setOrders(sorted);
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to fetch orders", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userLoading) fetchOrders();
  }, [userLoading]);

  // update order item status
  const handleStatusChange = async (orderId, itemId, newStatus) => {
    try {
      const confirm = await Swal.fire({
        title: "Update Item Status?",
        text: `Change status to "${newStatus.replace("-", " ")}"?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#0f766e",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, update!",
      });

      if (!confirm.isConfirmed) return;

      const res = await axiosPublic.put(
        `/seller/orders/${orderId}/item/${itemId}`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedOrderStatus = res.data?.orderStatus;

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: updatedOrderStatus || order.orderStatus,
                items: order.items.map((item) =>
                  item._id === itemId
                    ? { ...item, itemOrderStatus: newStatus }
                    : item
                ),
              }
            : order
        )
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) =>
          prev
            ? {
                ...prev,
                orderStatus: updatedOrderStatus || prev.orderStatus,
                items: prev.items.map((item) =>
                  item._id === itemId
                    ? { ...item, itemOrderStatus: newStatus }
                    : item
                ),
              }
            : null
        );
      }

      Swal.fire("Updated!", "Item status updated successfully", "success");
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to update status", "error");
    }
  };

  const getPaymentStatusBadge = (order) => {
    const status = order?.paymentStatus || "pending";
    const statusMap = {
      paid: { cls: "bg-emerald-100 text-emerald-700", label: "Paid Online" },
      confirmed: { cls: "bg-emerald-100 text-emerald-700", label: "Confirmed" },
      advance_paid: { cls: "bg-teal-100 text-teal-700", label: "Advance Paid" },
      pending: { cls: "bg-amber-100 text-amber-700", label: "COD / Pending" },
      failed: { cls: "bg-red-100 text-red-700", label: "Failed" },
    };
    const info = statusMap[status] || {
      cls: "bg-gray-100 text-gray-700",
      label: status,
    };
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${info.cls}`}
      >
        {info.label}
      </span>
    );
  };

  const getItemStatusColor = (status) => {
    const colors = {
      pending: "text-amber-700 bg-amber-50 border-amber-200",
      processing: "text-blue-700 bg-blue-50 border-blue-200",
      "ready-to-ship": "text-purple-700 bg-purple-50 border-purple-200",
      shipped: "text-indigo-700 bg-indigo-50 border-indigo-200",
      delivered: "text-emerald-700 bg-emerald-50 border-emerald-200",
      cancelled: "text-rose-700 bg-rose-50 border-rose-200",
    };
    return colors[status] || "text-gray-700 bg-gray-50 border-gray-200";
  };

  const toggleOrderExpansion = (orderId) => {
    setExpandedOrders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) newSet.delete(orderId);
      else newSet.add(orderId);
      return newSet;
    });
  };

  const openOrderDetails = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const stats = useMemo(() => {
    const counts = {
      all: orders.length,
      pending: 0,
      processing: 0,
      "ready-to-ship": 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    orders.forEach((o) => {
      const s = (o.orderStatus || "pending").toLowerCase();
      if (counts[s] !== undefined) counts[s] += 1;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (
        statusFilter !== "all" &&
        (order.orderStatus || "pending").toLowerCase() !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      const idMatch = order._id?.toLowerCase().includes(q);
      const nameMatch = order.shippingInfo?.fullName?.toLowerCase().includes(q);
      const phoneMatch = order.shippingInfo?.phone?.toLowerCase().includes(q);
      const districtMatch = (
        order.shippingInfo?.district ||
        order.shippingInfo?.city ||
        ""
      )
        .toLowerCase()
        .includes(q);
      return idMatch || nameMatch || phoneMatch || districtMatch;
    });
  }, [orders, statusFilter, searchQuery]);

  const handlePrintSticker = (order) => {
    const sellerItems = getSellerItems(order);
    const shortId = order._id?.slice(-8).toUpperCase();
    const district =
      order.shippingInfo?.district || order.shippingInfo?.city || "N/A";
    const street =
      order.shippingInfo?.street || order.shippingInfo?.fullAddress || "N/A";
    const codDue = getCodAmount(order);
    const totalQty = sellerItems.reduce(
      (sum, it) => sum + Number(it.quantity || 1),
      0
    );

    const itemsRows = sellerItems
      .map(
        (it) => `
        <tr>
          <td>${escapeHtml(it.title)}${
          it.selectedSize || it.selectedColor
            ? ` <span class="muted">(${escapeHtml(
                [it.selectedSize, it.selectedColor].filter(Boolean).join(", ")
              )})</span>`
            : ""
        }</td>
          <td style="text-align:center;font-weight:700;">${escapeHtml(
            it.quantity || 1
          )}</td>
          <td style="text-align:right;">৳${Number(it.price || 0).toLocaleString()}</td>
        </tr>`
      )
      .join("");

    const printWindow = window.open("", "_blank", "width=460,height=680");
    if (!printWindow) {
      Swal.fire(
        "Popup Blocked",
        "Please allow popups in your browser to print the delivery sticker.",
        "warning"
      );
      return;
    }

    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Delivery Sticker #${escapeHtml(shortId)}</title>
  <style>
    @page { size: 100mm 150mm; margin: 4mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: #fff; color: #111; padding: 8px; }
    .sticker {
      width: 100%;
      max-width: 94mm;
      margin: 0 auto;
      border: 2px solid #000;
      border-radius: 6px;
      overflow: hidden;
    }
    .header {
      background: #000;
      color: #fff;
      padding: 8px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand { font-size: 14px; font-weight: 900; letter-spacing: 0.6px; }
    .order-id { font-size: 13px; font-weight: 800; font-family: monospace; background: #fff; color: #000; padding: 2px 6px; border-radius: 3px; }
    .meta {
      display: flex;
      justify-content: space-between;
      padding: 5px 10px;
      border-bottom: 1.5px dashed #000;
      font-size: 11px;
      font-weight: 600;
    }
    .box { padding: 8px 10px; border-bottom: 1.5px solid #000; }
    .label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #444; margin-bottom: 3px; }
    .to-name { font-size: 15px; font-weight: 900; margin-bottom: 2px; }
    .to-phone { font-size: 14px; font-weight: 800; margin-bottom: 4px; }
    .district-pill {
      display: inline-block;
      background: #000;
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 3px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .to-addr { font-size: 12px; line-height: 1.35; font-weight: 600; }
    .cod-box {
      padding: 8px 10px;
      border-bottom: 1.5px solid #000;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f5f5f5;
    }
    .cod-label { font-size: 11px; font-weight: 800; text-transform: uppercase; }
    .cod-amount { font-size: 18px; font-weight: 900; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { text-align: left; border-bottom: 1px solid #000; padding: 4px 0; font-size: 10px; text-transform: uppercase; }
    td { padding: 4px 0; border-bottom: 1px dotted #ccc; vertical-align: top; }
    .muted { color: #555; font-size: 10px; }
    .footer {
      padding: 6px 10px;
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      font-weight: 700;
      background: #fafafa;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="sticker">
    <div class="header">
      <div class="brand">FLYBOOK PARCEL</div>
      <div class="order-id">#${escapeHtml(shortId)}</div>
    </div>
    <div class="meta">
      <span>Date: ${escapeHtml(new Date(order.createdAt).toLocaleDateString())}</span>
      <span>Qty: ${escapeHtml(totalQty)} pcs</span>
    </div>
    <div class="box">
      <div class="label">Deliver To (Customer)</div>
      <div class="to-name">${escapeHtml(order.shippingInfo?.fullName || "Customer")}</div>
      <div class="to-phone">TEL: ${escapeHtml(order.shippingInfo?.phone || "N/A")}</div>
      <div class="district-pill">DISTRICT: ${escapeHtml(district)}</div>
      <div class="to-addr">${escapeHtml(street)}${
      order.shippingInfo?.postalCode ? `, ${escapeHtml(order.shippingInfo.postalCode)}` : ""
    }</div>
    </div>
    <div class="cod-box">
      <div>
        <div class="cod-label">${codDue > 0 ? "Cash to Collect (COD)" : "Payment Status"}</div>
        <div style="font-size:10px;color:#333;">${
          order.paymentStatus === "advance_paid"
            ? `Advance Paid: ৳${Number(order.advanceDeliveryAmount || order.deliveryCharges || 0).toLocaleString()}`
            : order.paymentStatus === "paid"
            ? "Paid Online via EPS"
            : "Cash on Delivery"
        }</div>
      </div>
      <div class="cod-amount">${codDue > 0 ? `৳${codDue.toLocaleString()}` : "PREPAID"}</div>
    </div>
    <div class="box">
      <div class="label">Package Contents</div>
      <table>
        <thead>
          <tr><th>Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Price</th></tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>
    </div>
    <div class="box" style="border-bottom:1.5px solid #000;">
      <div class="label">From (Seller)</div>
      <div style="font-size:12px;font-weight:700;">${escapeHtml(user?.name || "FlyBook Seller")}</div>
      <div style="font-size:11px;">${escapeHtml(user?.number || user?.phone || "")}</div>
    </div>
    <div class="footer">
      <span>HANDLE WITH CARE</span>
      <span>flybook.com.bd</span>
    </div>
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-teal-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-3 py-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
              Orders Management
            </h1>
            <p className="text-sm text-gray-600">
              Track, update status, and print delivery box stickers
            </p>
          </div>
          <button
            onClick={fetchOrders}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100 transition shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className="h-4 w-4 text-teal-600" />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-500 mb-1">
              <span>Total Orders</span>
              <Package className="h-4 w-4 text-teal-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.all}</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-600 mb-1">
              <span>Pending</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.pending}</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-600 mb-1">
              <span>Shipped / Ready</span>
              <Truck className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats["ready-to-ship"] + stats.shipped}
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 mb-1">
              <span>Delivered</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.delivered}</div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl p-3 sm:p-4 border border-gray-100 shadow-sm mb-5 space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID, Customer Name, Phone, or District..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === tab.id
                    ? "bg-teal-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {tab.label} ({stats[tab.id] ?? 0})
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No orders found
            </h3>
            <p className="text-gray-500 text-sm">
              {orders.length === 0
                ? "You haven't received any orders yet."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const sellerItems = getSellerItems(order);
              const codDue = getCodAmount(order);
              const district =
                order.shippingInfo?.district || order.shippingInfo?.city;
              const isExpanded = expandedOrders.has(order._id);

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                >
                  {/* Order Summary Header */}
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <Package className="h-4 w-4 text-teal-600 flex-shrink-0" />
                        <span className="font-mono text-sm font-bold text-gray-900">
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${getItemStatusColor(
                            order.orderStatus || "pending"
                          )}`}
                        >
                          {(order.orderStatus || "pending")
                            .replace("-", " ")
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {getPaymentStatusBadge(order)}
                        <button
                          onClick={() => setStickerOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition text-xs font-semibold"
                          title="Print Delivery Box Sticker"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Print Sticker
                        </button>
                        <button
                          onClick={() => openOrderDetails(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-100 transition text-xs font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        <button
                          onClick={() => toggleOrderExpansion(order._id)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                          title={isExpanded ? "Collapse" : "Manage Items"}
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-gray-500" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Customer & Meta Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                        <span className="font-semibold text-gray-800 truncate">
                          {order.shippingInfo?.fullName || "Customer"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                        <span>{order.shippingInfo?.phone || "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-teal-600 flex-shrink-0" />
                        <span className="truncate">
                          {district ? `${district} — ` : ""}
                          {order.shippingInfo?.street ||
                            order.shippingInfo?.fullAddress ||
                            "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <span className="flex items-center gap-1 text-gray-500">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-gray-900">
                          <CreditCard className="h-3.5 w-3.5 text-teal-600" />
                          ৳{Number(order.totalAmount || 0).toLocaleString()}
                          {codDue > 0 ? (
                            <span className="text-amber-600 font-semibold">
                              (COD: ৳{codDue.toLocaleString()})
                            </span>
                          ) : null}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Items Management */}
                  {isExpanded && (
                    <div className="p-4 bg-gray-50">
                      <div className="space-y-3">
                        {sellerItems.map((item) => (
                          <div
                            key={item._id}
                            className="bg-white rounded-lg p-3 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex gap-3 min-w-0 flex-1">
                              <img
                                src={
                                  item.image ||
                                  item.images?.[0] ||
                                  "/api/placeholder/60/60"
                                }
                                alt={item.title}
                                className="w-14 h-14 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                                onError={(e) => {
                                  e.target.src = "/api/placeholder/60/60";
                                }}
                              />
                              <div className="min-w-0 flex-1">
                                <h4 className="font-semibold text-gray-900 text-sm line-clamp-1">
                                  {item.title}
                                </h4>
                                <div className="flex flex-wrap gap-2 text-xs text-gray-600 mt-1">
                                  <span>Qty: {item.quantity}</span>
                                  <span>• ৳{item.price}</span>
                                  {item.selectedSize ? (
                                    <span>• Size: {item.selectedSize}</span>
                                  ) : null}
                                  {item.selectedColor ? (
                                    <span>• Color: {item.selectedColor}</span>
                                  ) : null}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 sm:w-56">
                              <select
                                className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-medium bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                                value={item.itemOrderStatus || "pending"}
                                onChange={(e) =>
                                  handleStatusChange(
                                    order._id,
                                    item._id,
                                    e.target.value
                                  )
                                }
                              >
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="ready-to-ship">Ready to Ship</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Order Details Modal */}
        {isModalOpen && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-3">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Order Details
                  </h2>
                  <p className="text-sm font-mono text-gray-600">
                    #{selectedOrder._id.slice(-8).toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePrintSticker(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition text-xs font-semibold"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Sticker
                  </button>
                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto max-h-[calc(95vh-80px)] p-4 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                      Order & Payment Info
                    </h3>
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Date:</span>
                        <span className="text-gray-900">
                          {new Date(selectedOrder.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Payment:</span>
                        {getPaymentStatusBadge(selectedOrder)}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Method:</span>
                        <span className="text-gray-900 font-medium">
                          {selectedOrder.paymentMethod || "COD"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order Status:</span>
                        <span className="text-gray-900 capitalize font-medium">
                          {selectedOrder.orderStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                      Shipping Address
                    </h3>
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-gray-400" />
                        <span className="text-gray-900 font-semibold">
                          {selectedOrder.shippingInfo?.fullName || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-gray-400" />
                        <span className="text-gray-900 font-medium">
                          {selectedOrder.shippingInfo?.phone || "N/A"}
                        </span>
                      </div>
                      {selectedOrder.shippingInfo?.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-gray-700 text-xs">
                            {selectedOrder.shippingInfo.email}
                          </span>
                        </div>
                      )}
                      <div className="flex items-start gap-2">
                        <MapPin className="h-3.5 w-3.5 text-teal-600 mt-0.5 flex-shrink-0" />
                        <div className="text-gray-800 text-xs">
                          <div className="font-bold text-teal-700">
                            District:{" "}
                            {selectedOrder.shippingInfo?.district ||
                              selectedOrder.shippingInfo?.city ||
                              "N/A"}
                          </div>
                          <div>
                            {selectedOrder.shippingInfo?.street ||
                              selectedOrder.shippingInfo?.fullAddress}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                    Items ({getSellerItems(selectedOrder).length})
                  </h3>
                  <div className="space-y-2.5">
                    {getSellerItems(selectedOrder).map((item) => (
                      <div
                        key={item._id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border border-gray-200 rounded-lg"
                      >
                        <div className="flex gap-3">
                          <img
                            src={
                              item.image ||
                              item.images?.[0] ||
                              "/api/placeholder/80/80"
                            }
                            alt={item.title}
                            className="w-14 h-14 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                            onError={(e) => {
                              e.target.src = "/api/placeholder/80/80";
                            }}
                          />
                          <div>
                            <h4 className="font-semibold text-gray-900 text-sm">
                              {item.title}
                            </h4>
                            <div className="text-xs text-gray-600 mt-0.5">
                              Qty: {item.quantity} × ৳{item.price}
                              {item.selectedSize ? ` • Size: ${item.selectedSize}` : ""}
                              {item.selectedColor ? ` • Color: ${item.selectedColor}` : ""}
                            </div>
                          </div>
                        </div>
                        <select
                          className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-medium bg-white"
                          value={item.itemOrderStatus || "pending"}
                          onChange={(e) =>
                            handleStatusChange(
                              selectedOrder._id,
                              item._id,
                              e.target.value
                            )
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="ready-to-ship">Ready to Ship</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-teal-50 rounded-lg p-4 text-sm space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">
                      ৳{Number(selectedOrder.subtotal || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Charge:</span>
                    <span className="font-medium">
                      ৳{Number(selectedOrder.deliveryCharges || 0).toLocaleString()}
                    </span>
                  </div>
                  {Number(selectedOrder.coinsUsed || 0) > 0 && (
                    <div className="flex justify-between text-teal-700">
                      <span>Points Used:</span>
                      <span>
                        -৳{Number(selectedOrder.coinsInTaka || selectedOrder.coinsUsed).toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-teal-200 pt-2 flex justify-between font-bold text-gray-900">
                    <span>Grand Total:</span>
                    <span className="text-teal-700">
                      ৳{Number(selectedOrder.totalAmount || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-amber-700">
                    <span>Collect on Delivery (COD):</span>
                    <span>
                      {getCodAmount(selectedOrder) > 0
                        ? `৳${getCodAmount(selectedOrder).toLocaleString()}`
                        : "PAID (৳0)"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delivery Box Sticker Preview Modal */}
        {stickerOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-3">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Delivery Box Sticker Preview
                  </h3>
                  <p className="text-xs text-gray-500">
                    100mm × 150mm (4×6") Thermal & A4 Print Ready
                  </p>
                </div>
                <button
                  onClick={() => setStickerOrder(null)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg"
                >
                  <X className="h-5 w-5 text-gray-400" />
                </button>
              </div>

              <div className="p-4 bg-gray-100 max-h-[70vh] overflow-y-auto">
                <div className="bg-white border-2 border-black rounded-md overflow-hidden text-black">
                  <div className="bg-black text-white px-3 py-2 flex justify-between items-center">
                    <span className="font-black text-sm tracking-wide">
                      FLYBOOK PARCEL
                    </span>
                    <span className="bg-white text-black font-mono font-bold text-xs px-2 py-0.5 rounded">
                      #{stickerOrder._id.slice(-8).toUpperCase()}
                    </span>
                  </div>
                  <div className="px-3 py-1.5 border-b border-dashed border-black flex justify-between text-xs font-semibold">
                    <span>
                      Date: {new Date(stickerOrder.createdAt).toLocaleDateString()}
                    </span>
                    <span>
                      Qty:{" "}
                      {getSellerItems(stickerOrder).reduce(
                        (s, it) => s + Number(it.quantity || 1),
                        0
                      )}{" "}
                      pcs
                    </span>
                  </div>
                  <div className="p-3 border-b border-black">
                    <div className="text-[10px] font-bold uppercase text-gray-500 mb-0.5">
                      Deliver To (Customer)
                    </div>
                    <div className="text-base font-black">
                      {stickerOrder.shippingInfo?.fullName || "Customer"}
                    </div>
                    <div className="text-sm font-extrabold mb-1">
                      TEL: {stickerOrder.shippingInfo?.phone || "N/A"}
                    </div>
                    <span className="inline-block bg-black text-white text-[11px] font-bold px-2 py-0.5 rounded uppercase mb-1">
                      DISTRICT:{" "}
                      {stickerOrder.shippingInfo?.district ||
                        stickerOrder.shippingInfo?.city ||
                        "N/A"}
                    </span>
                    <div className="text-xs font-medium">
                      {stickerOrder.shippingInfo?.street ||
                        stickerOrder.shippingInfo?.fullAddress ||
                        "N/A"}
                    </div>
                  </div>
                  <div className="px-3 py-2 border-b border-black bg-gray-100 flex justify-between items-center">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase">
                        {getCodAmount(stickerOrder) > 0
                          ? "Cash to Collect (COD)"
                          : "Payment Status"}
                      </div>
                      <div className="text-[10px] text-gray-600">
                        {stickerOrder.paymentStatus === "advance_paid"
                          ? `Advance Paid: ৳${Number(
                              stickerOrder.advanceDeliveryAmount ||
                                stickerOrder.deliveryCharges ||
                                0
                            ).toLocaleString()}`
                          : stickerOrder.paymentStatus === "paid"
                          ? "Paid Online via EPS"
                          : "Cash on Delivery"}
                      </div>
                    </div>
                    <div className="text-lg font-black">
                      {getCodAmount(stickerOrder) > 0
                        ? `৳${getCodAmount(stickerOrder).toLocaleString()}`
                        : "PREPAID"}
                    </div>
                  </div>
                  <div className="p-3 border-b border-black">
                    <div className="text-[10px] font-bold uppercase text-gray-500 mb-1">
                      Package Contents
                    </div>
                    {getSellerItems(stickerOrder).map((it) => (
                      <div
                        key={it._id}
                        className="flex justify-between text-xs py-0.5 border-b border-dotted border-gray-300"
                      >
                        <span className="truncate pr-2">{it.title}</span>
                        <span className="font-bold whitespace-nowrap">
                          ×{it.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="px-3 py-2 text-xs">
                    <div className="text-[10px] font-bold uppercase text-gray-500">
                      From (Seller)
                    </div>
                    <div className="font-bold">{user?.name || "FlyBook Seller"}</div>
                    <div className="text-[11px] text-gray-600">
                      {user?.number || user?.phone || ""}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-gray-200 flex gap-2 justify-end">
                <button
                  onClick={() => setStickerOrder(null)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Close
                </button>
                <button
                  onClick={() => handlePrintSticker(stickerOrder)}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-teal-600 text-white text-sm font-bold rounded-lg hover:bg-teal-700 shadow-sm"
                >
                  <Printer className="h-4 w-4" />
                  Print Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerOrders;
