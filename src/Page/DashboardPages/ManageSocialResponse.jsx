import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import usePublicAxios from '../../Hooks/usePublicAxios';
import { MdVerified, MdPendingActions, MdBlock } from 'react-icons/md';
import { FaStethoscope, FaGavel } from 'react-icons/fa';

const ManageSocialResponse = () => {
    const axiosPublic = usePublicAxios();
    const [professionals, setProfessionals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchProfessionals();
    }, []);

    const fetchProfessionals = async () => {
        setLoading(true);
        try {
            const res = await axiosPublic.get(`/api/admin/social-response/professionals`);
            if (res.data.success) {
                setProfessionals(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching professionals:', error);
            Swal.fire('Error', 'Failed to load professional applications', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        const result = await Swal.fire({
            title: `Are you sure?`,
            text: `You want to ${status} this professional?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: status === 'approved' ? '#10B981' : '#EF4444',
            cancelButtonColor: '#6B7280',
            confirmButtonText: `Yes, ${status}!`
        });

        if (result.isConfirmed) {
            try {
                const res = await axiosPublic.patch(`/api/admin/social-response/professionals/${id}/status`, { status });
                if (res.data.success) {
                    Swal.fire('Updated!', `Professional has been ${status}.`, 'success');
                    fetchProfessionals();
                }
            } catch (error) {
                Swal.fire('Error', 'Failed to update status', 'error');
            }
        }
    };

    const filteredData = filter === 'all' 
        ? professionals 
        : professionals.filter(p => p.status === filter);

    return (
        <div className="p-4 lg:p-8 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                            <MdVerified className="text-blue-600" />
                            Social Response Management
                        </h1>
                        <p className="text-gray-500 mt-1">Review and manage professional applications (Doctors & Lawyers)</p>
                    </div>
                    
                    <div className="flex bg-white p-1 rounded-xl shadow-sm border">
                        {['all', 'pending', 'approved', 'rejected'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                                    filter === f 
                                    ? 'bg-blue-600 text-white shadow-md' 
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 border-b">
                                    <tr>
                                        <th className="p-4 font-bold text-gray-700">Professional</th>
                                        <th className="p-4 font-bold text-gray-700">Type & Specialty</th>
                                        <th className="p-4 font-bold text-gray-700">Contact</th>
                                        <th className="p-4 font-bold text-gray-700">Location</th>
                                        <th className="p-4 font-bold text-gray-700 text-center">Status</th>
                                        <th className="p-4 font-bold text-gray-700 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredData.length > 0 ? filteredData.map((item) => (
                                        <tr key={item._id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                        item.type === 'doctor' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'
                                                    }`}>
                                                        {item.type === 'doctor' ? <FaStethoscope size={20} /> : <FaGavel size={20} />}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-800">{item.name}</p>
                                                        <p className="text-xs text-gray-500 italic">{item.experience} Years Exp.</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2 py-1 rounded-md text-xs font-bold bg-gray-100 text-gray-600 uppercase">
                                                    {item.type}
                                                </span>
                                                <p className="mt-1 text-sm text-gray-600 font-medium">{item.specialty}</p>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm text-gray-700 font-medium">{item.phone}</p>
                                            </td>
                                            <td className="p-4 text-sm text-gray-600">{item.location}</td>
                                            <td className="p-4">
                                                <div className="flex justify-center">
                                                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                                                        item.status === 'approved' 
                                                            ? 'bg-green-100 text-green-700' 
                                                            : item.status === 'rejected'
                                                            ? 'bg-red-100 text-red-700'
                                                            : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                        {item.status === 'approved' ? <MdVerified /> : item.status === 'rejected' ? <MdBlock /> : <MdPendingActions />}
                                                        {item.status.toUpperCase()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex justify-end gap-2">
                                                    {item.status !== 'approved' && (
                                                        <button
                                                            onClick={() => handleUpdateStatus(item._id, 'approved')}
                                                            className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                                                            title="Approve"
                                                        >
                                                            <MdVerified size={20} />
                                                        </button>
                                                    )}
                                                    {item.status !== 'rejected' && (
                                                        <button
                                                            onClick={() => handleUpdateStatus(item._id, 'rejected')}
                                                            className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                                            title="Reject"
                                                        >
                                                            <MdBlock size={20} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="6" className="p-12 text-center text-gray-400">
                                                <div className="flex flex-col items-center gap-2">
                                                    <MdPendingActions size={48} className="text-gray-200" />
                                                    <p>No applications found in this category.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageSocialResponse;
