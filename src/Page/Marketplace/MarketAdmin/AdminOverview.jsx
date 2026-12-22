import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import usePublicAxios from "../../../Hooks/usePublicAxios";
import {
    Store,
    Package,
    ShoppingCart,
    TrendingUp,
    DollarSign,
    Clock,
    CheckCircle2,
    ArrowRight,
    RefreshCw,
} from "lucide-react";

const AdminOverview = () => {
    const axiosPublic = usePublicAxios();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalSellers: 0,
        pendingSellers: 0,
        totalProducts: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalRevenue: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [recentProducts, setRecentProducts] = useState([]);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");

            const [sellersRes, productsRes, ordersRes] = await Promise.all([
                axiosPublic.get("/sellers", { headers: { Authorization: `Bearer ${token}` } }),
                axiosPublic.get("/get-admin-products", { headers: { Authorization: `Bearer ${token}` } }),
                axiosPublic.get("/admin-products/orders", { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const sellers = sellersRes.data?.sellers || [];
            const products = productsRes.data?.products || [];
            const orders = [...(ordersRes.data?.orders || [])].sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );

            setStats({
                totalSellers: sellers.length,
                pendingSellers: sellers.filter(s => String(s.status) === 'pending').length,
                totalProducts: products.length,
                totalOrders: orders.length,
                pendingOrders: orders.filter(o => String(o.orderStatus) === 'pending').length,
                totalRevenue: orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0)
            });
            setRecentOrders(orders.slice(0, 6));
            setRecentProducts(products.slice(0, 6));
        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: "Total Sellers", value: stats.totalSellers, icon: Store, color: "text-blue-600", bg: "bg-blue-50", to: "/market-dashboard/sellers" },
        { label: "Pending Sellers", value: stats.pendingSellers, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50", to: "/market-dashboard/seller-requests" },
        { label: "Total Products", value: stats.totalProducts, icon: Package, color: "text-teal-600", bg: "bg-teal-50", to: "/market-dashboard/products" },
        { label: "Total Orders", value: stats.totalOrders, icon: ShoppingCart, color: "text-purple-600", bg: "bg-purple-50", to: "/market-dashboard/orders" },
        { label: "Pending Orders", value: stats.pendingOrders, icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50", to: "/market-dashboard/orders" },
        { label: "Total Revenue", value: `৳${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-green-600", bg: "bg-green-50", to: "/market-dashboard/payments" },
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Marketplace Dashboard</h2>
                    <p className="text-xs text-gray-500">Custom overview of sellers, products, images &amp; customer orders</p>
                </div>
                <button
                    onClick={fetchDashboardStats}
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 shadow-sm"
                >
                    <RefreshCw className="w-3.5 h-3.5 text-teal-600" />
                    Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <button
                            key={index}
                            onClick={() => navigate(card.to)}
                            className="text-left bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`${card.bg} p-3 rounded-xl`}>
                                    <Icon className={`w-6 h-6 ${card.color}`} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{card.label}</p>
                                    <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
                                </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-gray-300" />
                        </button>
                    );
                })}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-teal-600" />
                    Quick Actions
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <button
                        onClick={() => navigate("/market-dashboard/seller-requests")}
                        className="p-3.5 rounded-xl bg-teal-50 text-teal-700 text-sm font-semibold hover:bg-teal-100 transition-colors"
                    >
                        Review Sellers
                    </button>
                    <button
                        onClick={() => navigate("/market-dashboard/products")}
                        className="p-3.5 rounded-xl bg-blue-50 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition-colors"
                    >
                        Manage Products
                    </button>
                    <button
                        onClick={() => navigate("/market-dashboard/orders")}
                        className="p-3.5 rounded-xl bg-purple-50 text-purple-700 text-sm font-semibold hover:bg-purple-100 transition-colors"
                    >
                        Customer Orders
                    </button>
                    <button
                        onClick={() => navigate("/market-dashboard/payments")}
                        className="p-3.5 rounded-xl bg-green-50 text-green-700 text-sm font-semibold hover:bg-green-100 transition-colors"
                    >
                        Payments
                    </button>
                </div>
            </div>

            {/* Recent Customer Orders & Products Gallery */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-bold text-gray-800">Recent Customer Orders</h3>
                        <button
                            onClick={() => navigate("/market-dashboard/orders")}
                            className="text-xs font-bold text-teal-600 hover:underline"
                        >
                            View All →
                        </button>
                    </div>
                    {recentOrders.length === 0 ? (
                        <div className="text-sm text-gray-400 py-8 text-center">No customer orders yet.</div>
                    ) : (
                        <div className="space-y-3">
                            {recentOrders.map((ord) => {
                                const firstImg = ord.items?.[0]?.image || ord.items?.[0]?.images?.[0];
                                return (
                                    <div
                                        key={ord._id}
                                        onClick={() => navigate("/market-dashboard/orders")}
                                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            {firstImg ? (
                                                <img src={firstImg} alt="" className="w-11 h-11 rounded-lg object-cover border border-gray-200 flex-shrink-0" />
                                            ) : (
                                                <div className="w-11 h-11 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                                                    <Package className="w-5 h-5 text-gray-400" />
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <div className="text-sm font-bold text-gray-900 truncate">
                                                    #{ord._id.slice(-8).toUpperCase()} • {ord.shippingInfo?.fullName || "Customer"}
                                                </div>
                                                <div className="text-xs text-gray-500 truncate">
                                                    {ord.shippingInfo?.district || ord.shippingInfo?.city || "Bangladesh"} • {ord.items?.length || 0} items
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <div className="text-sm font-extrabold text-teal-700">৳{Number(ord.totalAmount || 0).toLocaleString()}</div>
                                            <div className="text-[10px] font-bold uppercase text-gray-500">{ord.orderStatus}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-bold text-gray-800">Latest Products</h3>
                        <button
                            onClick={() => navigate("/market-dashboard/products")}
                            className="text-xs font-bold text-teal-600 hover:underline"
                        >
                            Manage →
                        </button>
                    </div>
                    {recentProducts.length === 0 ? (
                        <div className="text-sm text-gray-400 py-8 text-center">No products available.</div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {recentProducts.map((prod) => (
                                <div key={prod._id} className="border border-gray-100 rounded-xl overflow-hidden bg-gray-50">
                                    <img
                                        src={prod.images?.[0] || "/api/placeholder/120/120"}
                                        alt={prod.title}
                                        className="w-full h-24 object-cover bg-white"
                                    />
                                    <div className="p-2">
                                        <div className="text-xs font-bold text-gray-900 truncate">{prod.title}</div>
                                        <div className="flex justify-between items-center mt-1 text-[11px]">
                                            <span className="font-extrabold text-teal-700">৳{prod.price}</span>
                                            <span className="text-gray-500">Stock: {prod.stock ?? 0}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
