import React, { useEffect, useState } from "react";
import usePublicAxios from "../../../Hooks/usePublicAxios";
import {
    Users,
    Store,
    Package,
    ShoppingCart,
    TrendingUp,
    DollarSign,
    Clock,
    CheckCircle2
} from "lucide-react";

const AdminOverview = () => {
    const axiosPublic = usePublicAxios();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalSellers: 0,
        pendingSellers: 0,
        totalProducts: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalRevenue: 0
    });

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");

            // Fetching multiple data points
            const [sellersRes, productsRes, ordersRes] = await Promise.all([
                axiosPublic.get("/sellers", { headers: { Authorization: `Bearer ${token}` } }),
                axiosPublic.get("/get-admin-products", { headers: { Authorization: `Bearer ${token}` } }),
                axiosPublic.get("/admin-products/orders", { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const sellers = sellersRes.data?.sellers || [];
            const products = productsRes.data?.products || [];
            const orders = ordersRes.data?.orders || [];

            setStats({
                totalSellers: sellers.length,
                pendingSellers: sellers.filter(s => String(s.status) === 'pending').length,
                totalProducts: products.length,
                totalOrders: orders.length,
                pendingOrders: orders.filter(o => String(o.orderStatus) === 'pending').length,
                totalRevenue: orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0)
            });
        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: "Total Sellers", value: stats.totalSellers, icon: Store, color: "text-blue-600", bg: "bg-blue-50" },
        { label: "Pending Sellers", value: stats.pendingSellers, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
        { label: "Total Products", value: stats.totalProducts, icon: Package, color: "text-teal-600", bg: "bg-teal-50" },
        { label: "Total Orders", value: stats.totalOrders, icon: ShoppingCart, color: "text-purple-600", bg: "bg-purple-50" },
        { label: "Pending Orders", value: stats.pendingOrders, icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
        { label: "Total Revenue", value: `৳${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Marketplace Overview</h2>
                <span className="text-sm text-gray-500">Last updated: {new Date().toLocaleTimeString()}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div key={index} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                <div className={`${card.bg} p-3 rounded-xl`}>
                                    <Icon className={`w-6 h-6 ${card.color}`} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{card.label}</p>
                                    <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-teal-600" />
                    Quick Actions
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button className="p-4 rounded-xl bg-teal-50 text-teal-700 font-medium hover:bg-teal-100 transition-colors">Review Sellers</button>
                    <button className="p-4 rounded-xl bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 transition-colors">Manage Products</button>
                    <button className="p-4 rounded-xl bg-purple-50 text-purple-700 font-medium hover:bg-purple-100 transition-colors">View Orders</button>
                    <button className="p-4 rounded-xl bg-green-50 text-green-700 font-medium hover:bg-green-100 transition-colors">Payments</button>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
