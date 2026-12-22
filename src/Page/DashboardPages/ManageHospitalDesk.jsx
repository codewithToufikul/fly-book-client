import React, { useState, useEffect, useRef } from 'react';
import usePublicAxios from '../../Hooks/usePublicAxios';
import useUser from '../../Hooks/useUser';
import Swal from 'sweetalert2';
import io from 'socket.io-client';
import {
  FaHospital,
  FaUserMd,
  FaFilePdf,
  FaCoins,
  FaPaperPlane,
  FaCheckCircle,
  FaClock,
  FaSearch,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaUser,
  FaCalendarAlt,
  FaPercentage,
  FaMoneyBillWave,
  FaInfoCircle
} from 'react-icons/fa';
import { MdLocalHospital, MdOutlineHealthAndSafety, MdVerified } from 'react-icons/md';

const ManageHospitalDesk = () => {
  const axiosPublic = usePublicAxios();
  const { user } = useUser();
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // States
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [userSummary, setUserSummary] = useState(null);

  // Hospitals & Doctors
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');

  const [activeTopTab, setActiveTopTab] = useState('consultations'); // 'consultations' | 'hospitals_approval'
  const [allHospitalsList, setAllHospitalsList] = useState([]);
  const [hospitalsFilter, setHospitalsFilter] = useState('pending'); // 'pending' | 'approved' | 'rejected' | 'suspended' | 'all'
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [hospitalsLoading, setHospitalsLoading] = useState(false);
  const [selectedHospitalDetail, setSelectedHospitalDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);
  const [savingHospital, setSavingHospital] = useState(false);

  // Ticket Form
  const [ticketForm, setTicketForm] = useState({
    patientName: '',
    patientPhone: '',
    patientAge: '30',
    patientGender: 'Male',
    hospitalName: '',
    doctorName: '',
    serviceType: 'Doctor Consultation',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '06:00 PM',
    discountPercent: 20,
    specialInstructions: ''
  });
  const [generatingTicket, setGeneratingTicket] = useState(false);
  const [activeRightTab, setActiveRightTab] = useState('ticket'); // 'ticket' | 'suggest' | 'user'
  const currentDoc = doctors.find((d) => String(d._id) === String(selectedDoctor)) || null;

  const selectedConvRef = useRef(selectedConv);
  useEffect(() => {
    selectedConvRef.current = selectedConv;
  }, [selectedConv]);

  // 1. Initialize Socket.IO connection once
  useEffect(() => {
    const socketServerUrl = import.meta.env.VITE_SOCKET_SERVER_URL || import.meta.env.VITE_API_URL || 'https://api.flybook.com.bd';
    const s = io(socketServerUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });
    socketRef.current = s;

    s.on('connect', () => {
      s.emit('hospital:admin_join_desk');
      if (selectedConvRef.current) {
        s.emit('hospital:admin_join_session', { conversationId: selectedConvRef.current._id });
      }
    });

    s.on('hospital:new_conversation', () => {
      fetchConversations();
    });

    s.on('hospital:new_message', (msg) => {
      if (selectedConvRef.current && String(msg.conversationId) === String(selectedConvRef.current._id)) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(msg._id))) return prev;
          return [...prev, msg];
        });
      }
      fetchConversations();
    });

    s.on('hospital:ticket_created', (data) => {
      if (selectedConvRef.current && String(data.ticket?.conversationId) === String(selectedConvRef.current._id)) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(data.message?._id))) return prev;
          return [...prev, data.message];
        });
      }
      fetchConversations();
    });

    s.on('hospital:new_registration', (data) => {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'info',
        title: data?.message || 'New Hospital Registration Pending!',
        showConfirmButton: false,
        timer: 4000,
      });
      fetchAllHospitals();
    });

    return () => {
      s.disconnect();
    };
  }, []);

  // 2. Fetch Initial Data
  useEffect(() => {
    fetchConversations();
    fetchHospitalsAndDoctors();
    fetchAllHospitals();
  }, [filter, hospitalsFilter, hospitalSearch]);

  const fetchAllHospitals = async () => {
    setHospitalsLoading(true);
    try {
      const res = await axiosPublic.get(
        `/api/my-hospital/portal/admin/hospitals?status=${hospitalsFilter}&search=${encodeURIComponent(hospitalSearch)}`
      );
      if (res.data.success) {
        setAllHospitalsList(res.data.hospitals || []);
      }
    } catch (err) {
      console.error('Error fetching all hospitals:', err);
    } finally {
      setHospitalsLoading(false);
    }
  };

  const handleOpenHospitalDetail = async (hosp) => {
    setSelectedHospitalDetail({ hospital: hosp, doctors: [], recentTickets: [] });
    setDetailLoading(true);
    try {
      const res = await axiosPublic.get(`/api/my-hospital/portal/admin/hospitals/${hosp._id}`);
      if (res.data.success) {
        setSelectedHospitalDetail({
          hospital: res.data.hospital,
          doctors: res.data.doctors || [],
          recentTickets: res.data.recentTickets || [],
        });
      }
    } catch (err) {
      console.error('Error fetching hospital detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSaveHospitalEdit = async (e) => {
    e.preventDefault();
    if (!editingHospital?._id) return;
    setSavingHospital(true);
    try {
      const res = await axiosPublic.put(
        `/api/my-hospital/portal/admin/hospitals/${editingHospital._id}`,
        editingHospital
      );
      if (res.data.success) {
        Swal.fire('Saved!', res.data.message || 'Hospital updated!', 'success');
        setEditingHospital(null);
        fetchAllHospitals();
        fetchHospitalsAndDoctors();
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || err.message, 'error');
    } finally {
      setSavingHospital(false);
    }
  };

  const handleDeleteHospital = async (hospitalId, hospitalName) => {
    const confirm = await Swal.fire({
      title: `Delete ${hospitalName}?`,
      text: 'ডিলিট করলে এই হাসপাতাল এবং এর ডাক্তারদের তালিকা মুছে যাবে।',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      confirmButtonText: 'Yes, Delete!',
    });
    if (!confirm.isConfirmed) return;

    try {
      const res = await axiosPublic.delete(`/api/my-hospital/portal/admin/hospitals/${hospitalId}`);
      if (res.data.success) {
        Swal.fire('Deleted!', res.data.message || 'Hospital deleted.', 'success');
        fetchAllHospitals();
        fetchHospitalsAndDoctors();
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || err.message, 'error');
    }
  };

  const handleUpdateHospitalStatus = async (hospitalId, status, hospitalName) => {
    const actionText =
      status === 'approved' ? 'Approve' : status === 'suspended' ? 'Suspend' : 'Reject';
    const confirm = await Swal.fire({
      title: `${actionText} ${hospitalName}?`,
      text: status === 'approved' 
        ? 'অনুমোদন দিলে হাসপাতালটি পোর্টালে লগইন করতে পারবে এবং অ্যাপে প্রদর্শিত হবে।'
        : status === 'suspended'
        ? 'সাসপেন্ড করলে হাসপাতালটি আপাতত লগইন করতে পারবে না।'
        : 'প্রত্যাখ্যান করলে হাসপাতালটি লগইন করতে পারবে না।',
      icon: status === 'approved' ? 'question' : 'warning',
      showCancelButton: true,
      confirmButtonColor: status === 'approved' ? '#0d9488' : '#e11d48',
      confirmButtonText: `Yes, ${actionText}!`,
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await axiosPublic.patch(`/api/my-hospital/portal/admin/hospitals/${hospitalId}/status`, {
        status,
      });
      if (res.data.success) {
        Swal.fire('Success', res.data.message || 'Status updated!', 'success');
        fetchAllHospitals();
        fetchHospitalsAndDoctors();
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || err.message, 'error');
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await axiosPublic.get(`/api/my-hospital/admin/conversations?status=${filter}&search=${search}`);
      if (res.data.success) {
        setConversations(res.data.data);
      }
    } catch (err) {
      console.error('Error loading conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitalsAndDoctors = async () => {
    try {
      const res = await axiosPublic.get('/api/my-hospital/hospitals-and-doctors');
      if (res.data.success) {
        setHospitals(res.data.data.hospitals || []);
        setDoctors(res.data.data.doctors || []);
      }
    } catch (err) {
      console.error('Error fetching hospitals/doctors:', err);
    }
  };

  const getFullPdfUrl = (url) => {
    if (!url) return '#';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const base = axiosPublic?.defaults?.baseURL || 'https://api.flybook.com.bd';
    return `${base.replace(/\/+$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  // 3. Select Conversation & Load Messages + User Summary
  const handleSelectConversation = async (conv) => {
    setSelectedConv(conv);
    setMessagesLoading(true);
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('hospital:admin_join_session', { conversationId: conv._id });
    }

    // Pre-fill ticket patient details
    setTicketForm((prev) => ({
      ...prev,
      patientName: conv.userName || '',
      patientPhone: conv.userPhone || '',
    }));

    try {
      const [msgRes, userRes] = await Promise.all([
        axiosPublic.get(`/api/my-hospital/conversations/${conv._id}/messages`),
        axiosPublic.get(`/api/my-hospital/admin/user-summary/${conv.userId}`)
      ]);

      if (msgRes.data.success) {
        setMessages(msgRes.data.data);
      }
      if (userRes.data.success) {
        setUserSummary(userRes.data.data);
      }
    } catch (err) {
      console.error('Error loading conversation details:', err);
    } finally {
      setMessagesLoading(false);
    }
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 4. Send Message from Admin
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedConv) return;

    const text = inputText.trim();
    setInputText('');

    const payload = {
      conversationId: selectedConv._id,
      senderId: user?._id || user?.id,
      senderName: user?.name || 'Hospital Admin',
      senderRole: 'admin',
      text,
      messageType: 'text',
    };

    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('hospital:send_message', payload, (res) => {
        if (!res || !res.success) {
          axiosPublic.post(`/api/my-hospital/conversations/${selectedConv._id}/messages`, payload).then((httpRes) => {
            if (httpRes.data.success) {
              setMessages((prev) => {
                if (prev.some((m) => String(m._id) === String(httpRes.data.data?._id))) return prev;
                return [...prev, httpRes.data.data];
              });
            }
          });
        }
      });
    } else {
      try {
        const res = await axiosPublic.post(`/api/my-hospital/conversations/${selectedConv._id}/messages`, payload);
        if (res.data.success) {
          setMessages((prev) => {
            if (prev.some((m) => String(m._id) === String(res.data.data?._id))) return prev;
            return [...prev, res.data.data];
          });
        }
      } catch (err) {
        console.error('Error sending message via HTTP:', err);
      }
    }
  };

  // 5. Send Doctor Suggestion Card
  const handleSendDoctorSuggestion = () => {
    if (!selectedConv || !selectedHospital || !selectedDoctor) {
      Swal.fire('Warning', 'Please select both Hospital and Doctor to send suggestion', 'warning');
      return;
    }

    const hospObj = hospitals.find((h) => String(h._id) === String(selectedHospital));
    const docObj = doctors.find((d) => String(d._id) === String(selectedDoctor));

    if (!hospObj || !docObj) return;

    if (socketRef.current) {
      socketRef.current.emit('hospital:suggest_doctor', {
        conversationId: selectedConv._id,
        adminId: user?._id,
        doctor: docObj,
        hospital: hospObj,
        customNote: 'Recommended based on your medical requirements.',
      });
      Swal.fire('Sent!', 'Doctor recommendation card sent into chat.', 'success');
      setActiveRightTab('ticket');
    }
  };

  // 6. Generate Hospital Ticket & PDF
  const handleGenerateTicket = async (e) => {
    e.preventDefault();
    if (!selectedConv || !ticketForm.hospitalName?.trim() || !ticketForm.doctorName?.trim()) {
      Swal.fire('Incomplete Form', 'Please enter both Hospital Name and Doctor Name before generating ticket.', 'error');
      return;
    }

    setGeneratingTicket(true);
    try {
      const payload = {
        conversationId: selectedConv._id,
        userId: selectedConv.userId,
        patientName: ticketForm.patientName || selectedConv.userName,
        patientPhone: ticketForm.patientPhone || selectedConv.userPhone,
        patientAge: ticketForm.patientAge,
        patientGender: ticketForm.patientGender,
        hospitalName: ticketForm.hospitalName.trim(),
        doctorName: ticketForm.doctorName.trim(),
        serviceType: ticketForm.serviceType || 'Doctor Consultation',
        appointmentDate: ticketForm.appointmentDate,
        appointmentTime: ticketForm.appointmentTime,
        discountPercent: Number(ticketForm.discountPercent) || 20,
        specialInstructions: ticketForm.specialInstructions,
      };

      const res = await axiosPublic.post('/api/my-hospital/admin/tickets/generate', payload);
      if (res.data.success) {
        Swal.fire({
          title: '🎉 Ticket Generated!',
          text: `Ticket #${res.data.data.ticketNumber} created & PDF delivered to user.`,
          icon: 'success',
          confirmButtonText: 'Great!',
        });
        fetchConversations();
        if (selectedConv) {
          axiosPublic.get(`/api/my-hospital/conversations/${selectedConv._id}/messages`).then((msgRes) => {
            if (msgRes.data?.success) setMessages(msgRes.data.data);
          });
        }
      }
    } catch (err) {
      console.error('Error generating ticket:', err);
      Swal.fire('Error', err.response?.data?.message || 'Failed to generate ticket', 'error');
    } finally {
      setGeneratingTicket(false);
    }
  };

  return (
    <div className="p-4 bg-slate-100 min-h-screen">
      {/* Main Switcher: Consultations vs Hospital Approvals */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => setActiveTopTab('consultations')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
            activeTopTab === 'consultations'
              ? 'bg-teal-600 text-white shadow-md'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <FaHospital />
          Live Consultations & Tickets
        </button>
        <button
          onClick={() => setActiveTopTab('hospitals_approval')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
            activeTopTab === 'hospitals_approval'
              ? 'bg-teal-600 text-white shadow-md'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <MdVerified />
          Hospital Partner Approvals & Registry
          {allHospitalsList.filter((h) => h.status === 'pending').length > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] bg-amber-400 text-amber-950 font-black rounded-full">
              {allHospitalsList.filter((h) => h.status === 'pending').length}
            </span>
          )}
        </button>
      </div>

      {activeTopTab === 'hospitals_approval' ? (
        /* ================= HOSPITAL APPROVALS & REGISTRY VIEW ================= */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-800">Hospital Partner Applications</h2>
              <p className="text-xs text-slate-500">
                Review and approve or reject hospital registrations from the FlyBook Hospital Portal
              </p>
            </div>

            {/* Search & Status Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
                <input
                  type="text"
                  placeholder="Search name, code, email, city..."
                  value={hospitalSearch}
                  onChange={(e) => setHospitalSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-teal-500 w-56"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {[
                  { id: 'pending', label: 'Pending' },
                  { id: 'approved', label: 'Approved' },
                  { id: 'suspended', label: 'Suspended' },
                  { id: 'rejected', label: 'Rejected' },
                  { id: 'all', label: 'All' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setHospitalsFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      hospitalsFilter === tab.id
                        ? 'bg-white text-teal-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {hospitalsLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading hospitals...</div>
          ) : allHospitalsList.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No hospitals found matching current filter ({hospitalsFilter}).
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-3">Hospital Name</th>
                    <th className="py-3 px-3">Code</th>
                    <th className="py-3 px-3">Admin Email & Phone</th>
                    <th className="py-3 px-3">City / Address</th>
                    <th className="py-3 px-3">Discount & Stats</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allHospitalsList.map((hosp) => (
                    <tr key={hosp._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-extrabold text-slate-800 text-sm">{hosp.name}</div>
                        <div className="text-[11px] text-slate-400">
                          Manager: {hosp.adminName || 'N/A'} • Reg: {hosp.licenseNumber || 'None'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          {hosp.code || 'N/A'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        <div>📧 {hosp.email || hosp.adminEmail}</div>
                        <div className="text-[11px] text-slate-400">📞 {hosp.phone || 'N/A'}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-[180px]">
                        <div className="font-bold">{hosp.city}</div>
                        <div className="text-[11px] text-slate-400 truncate">{hosp.address}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-black text-emerald-600 text-sm">
                          {hosp.defaultDiscountPercent || 15}%
                        </div>
                        <div className="text-[10px] text-slate-500">
                          👨‍⚕️ {hosp.doctorCount || 0} Docs • 🎫 {hosp.ticketCount || 0} Tickets
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${
                            hosp.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : hosp.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : hosp.status === 'suspended'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {hosp.status || 'PENDING'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenHospitalDetail(hosp)}
                            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition"
                          >
                            View
                          </button>
                          <button
                            onClick={() =>
                              setEditingHospital({
                                ...hosp,
                                defaultDiscountPercent: hosp.defaultDiscountPercent || 15,
                              })
                            }
                            className="px-2 py-1 bg-sky-100 hover:bg-sky-200 text-sky-700 rounded-lg font-bold text-[11px] transition"
                          >
                            Edit
                          </button>
                          {hosp.status !== 'approved' && (
                            <button
                              onClick={() => handleUpdateHospitalStatus(hosp._id, 'approved', hosp.name)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] transition shadow-sm"
                            >
                              Approve
                            </button>
                          )}
                          {hosp.status === 'approved' && (
                            <button
                              onClick={() => handleUpdateHospitalStatus(hosp._id, 'suspended', hosp.name)}
                              className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold text-[11px] transition"
                            >
                              Suspend
                            </button>
                          )}
                          {hosp.status !== 'rejected' && hosp.status !== 'approved' && (
                            <button
                              onClick={() => handleUpdateHospitalStatus(hosp._id, 'rejected', hosp.name)}
                              className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-bold text-[11px] transition shadow-sm"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteHospital(hosp._id, hosp.name)}
                            className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg font-bold text-[11px] transition"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
      /* ================= LIVE CONSULTATIONS VIEW ================= */
      <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <FaHospital className="text-teal-600" />
            My Hospital Live Support Desk
          </h1>
          <p className="text-xs text-slate-500">
            Real-time Patient Consultations, Doctor Recommendations & Digital Referral Tickets
          </p>
        </div>

        {/* Status Filter Badges */}
        <div className="flex items-center gap-2 mt-3 md:mt-0 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
          {['all', 'waiting', 'active', 'ticket_generated', 'completed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === st ? 'bg-teal-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st === 'ticket_generated' ? 'Ticket Issued' : st.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-170px)]">
        {/* COLUMN 1: Inbound Queue (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-slate-400 text-sm" />
              <input
                type="text"
                placeholder="Search patient, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchConversations()}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-slate-400 text-xs">Loading queue...</div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">No active consultations found.</div>
            ) : (
              conversations.map((conv) => {
                const isSelected = selectedConv && selectedConv._id === conv._id;
                return (
                  <div
                    key={conv._id}
                    onClick={() => handleSelectConversation(conv)}
                    className={`p-3.5 cursor-pointer transition-all ${
                      isSelected ? 'bg-teal-50/80 border-l-4 border-teal-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                        <FaUser className="text-teal-600 text-[10px]" />
                        {conv.userName || 'Patient'}
                      </h4>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          conv.status === 'waiting'
                            ? 'bg-amber-100 text-amber-700'
                            : conv.status === 'ticket_generated'
                            ? 'bg-purple-100 text-purple-700'
                            : conv.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {conv.status.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 font-medium truncate mt-1">
                      {conv.userProblemSummary || conv.lastMessageText}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                      <span>📞 {conv.userPhone || 'N/A'}</span>
                      <span className="flex items-center gap-1">
                        <FaClock className="text-[9px]" />
                        {new Date(conv.lastMessageAt || conv.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* COLUMN 2: Live Chat Console (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          {selectedConv ? (
            <>
              {/* Chat Header */}
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">
                    {selectedConv.userName ? selectedConv.userName.charAt(0) : 'P'}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">{selectedConv.userName}</h3>
                    <p className="text-[11px] text-slate-500">
                      Problem: <span className="text-teal-700 font-semibold">{selectedConv.problemCategory || 'Medical Consultation'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveRightTab('suggest')}
                    className="px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold rounded-lg transition"
                  >
                    Suggest Doctor
                  </button>
                  <button
                    onClick={() => setActiveRightTab('ticket')}
                    className="px-2.5 py-1.5 bg-teal-600 text-white hover:bg-teal-700 text-xs font-bold rounded-lg shadow-sm transition"
                  >
                    + Issue Ticket
                  </button>
                </div>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
                {messagesLoading ? (
                  <div className="text-center p-8 text-xs text-slate-400">Loading conversation history...</div>
                ) : messages.length === 0 ? (
                  <div className="text-center p-8 text-xs text-slate-400">No messages in this session yet.</div>
                ) : (
                  messages.map((msg, idx) => {
                    const isAdmin = msg.senderRole === 'admin';
                    const isTicket = msg.messageType === 'ticket_card';
                    const isSuggestion = msg.messageType === 'hospital_suggestion';

                    return (
                      <div
                        key={msg._id || idx}
                        className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                      >
                        <div className="text-[10px] text-slate-400 mb-1 px-1">
                          {msg.senderName} •{' '}
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>

                        {/* Standard Message Bubble */}
                        {!isTicket && !isSuggestion && (
                          <div
                            className={`p-3 rounded-2xl text-xs max-w-[85%] font-medium leading-relaxed ${
                              isAdmin
                                ? 'bg-teal-600 text-white rounded-br-none shadow-sm'
                                : 'bg-white text-slate-800 rounded-bl-none shadow-sm border border-slate-200'
                            }`}
                          >
                            {msg.text}
                          </div>
                        )}

                        {/* Suggestion Card */}
                        {isSuggestion && (
                          <div className="bg-white border-2 border-blue-200 rounded-2xl p-3.5 shadow-md max-w-[90%] text-xs space-y-2">
                            <div className="flex items-center gap-2 text-blue-700 font-bold">
                              <FaUserMd size={16} />
                              <span>Recommended Doctor & Hospital</span>
                            </div>
                            <div className="bg-blue-50/60 p-2.5 rounded-xl">
                              <h4 className="font-bold text-slate-800">{msg.metadata?.doctorName}</h4>
                              <p className="text-slate-600 text-[11px]">{msg.metadata?.doctorSpecialty}</p>
                              <p className="text-slate-500 text-[10px] mt-1">🏥 {msg.metadata?.hospitalName}</p>
                              <div className="flex justify-between items-center mt-2 text-[11px] font-bold text-teal-700">
                                <span>Fee: BDT {msg.metadata?.consultationFee}</span>
                                <span className="bg-teal-100 text-teal-800 px-2 py-0.5 rounded">
                                  {msg.metadata?.discountPercent}% Discount
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Ticket Card */}
                        {isTicket && (
                          <div className="bg-gradient-to-br from-teal-700 to-emerald-800 text-white rounded-2xl p-4 shadow-lg max-w-[95%] text-xs space-y-2.5">
                            <div className="flex items-center justify-between border-b border-teal-600 pb-2">
                              <span className="font-black text-amber-300 flex items-center gap-1.5">
                                <MdLocalHospital size={18} />
                                DIGITAL APPOINTMENT TICKET
                              </span>
                              <span className="bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                                {msg.metadata?.ticketNumber}
                              </span>
                            </div>

                            <div>
                              <p className="font-bold text-sm">{msg.metadata?.doctorName}</p>
                              <p className="text-teal-200 text-[11px]">{msg.metadata?.hospitalName}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 bg-white/10 p-2 rounded-xl text-[11px]">
                              <div>
                                <span className="text-teal-200 block text-[10px]">Appointment Date</span>
                                <span className="font-bold">{msg.metadata?.appointmentDate}</span>
                              </div>
                              <div>
                                <span className="text-teal-200 block text-[10px]">FlyBook Privilege</span>
                                <span className="font-bold text-amber-300">{msg.metadata?.discountPercent || 0}% Discount</span>
                              </div>
                            </div>

                            {msg.metadata?.pdfUrl && (
                              <a
                                href={getFullPdfUrl(msg.metadata.pdfUrl)}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 flex items-center justify-center gap-2 bg-white text-teal-800 font-bold py-2 rounded-xl shadow hover:bg-teal-50 transition"
                              >
                                <FaFilePdf className="text-red-500" />
                                View / Download Ticket PDF
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2">
                <input
                  type="text"
                  placeholder="Type advice, hospital recommendation or reply..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <FaPaperPlane size={11} />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <FaHospital size={48} className="text-slate-200 mb-3" />
              <h3 className="font-bold text-slate-600 text-sm">Select a patient from queue</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Click on any consultation request on the left to start live chat, suggest doctors and issue tickets.
              </p>
            </div>
          )}
        </div>

        {/* COLUMN 3: Patient Intelligence & Action Desk (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          {/* Tab Switcher */}
          <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold">
            <button
              onClick={() => setActiveRightTab('ticket')}
              className={`flex-1 py-3 text-center border-b-2 transition ${
                activeRightTab === 'ticket'
                  ? 'border-teal-600 text-teal-700 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Ticket Generator
            </button>
            <button
              onClick={() => setActiveRightTab('suggest')}
              className={`flex-1 py-3 text-center border-b-2 transition ${
                activeRightTab === 'suggest'
                  ? 'border-blue-600 text-blue-700 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Doctor Lookup
            </button>
            <button
              onClick={() => setActiveRightTab('user')}
              className={`flex-1 py-3 text-center border-b-2 transition ${
                activeRightTab === 'user'
                  ? 'border-amber-600 text-amber-700 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              User Wallet
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto">
            {/* USER WALLET & INTELLIGENCE SNAPSHOT */}
            {activeRightTab === 'user' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-2xl p-4 shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-100">FlyWallet Balance</span>
                  <div className="flex items-center gap-2 mt-1">
                    <FaCoins className="text-2xl text-amber-200" />
                    <span className="text-3xl font-black">{userSummary?.user?.flyWallet || 0}</span>
                    <span className="text-xs font-semibold text-amber-100">Coins</span>
                  </div>
                  <p className="text-[11px] text-amber-100 mt-2">
                    User can apply up to 100 coins for extra discounts on partner appointments.
                  </p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-2">
                  <h4 className="font-bold text-slate-800 border-b pb-1">Member Profile</h4>
                  <p>
                    <span className="text-slate-400">Name:</span> <strong>{userSummary?.user?.name || selectedConv?.userName}</strong>
                  </p>
                  <p>
                    <span className="text-slate-400">Phone:</span> <strong>{userSummary?.user?.number || selectedConv?.userPhone}</strong>
                  </p>
                  <p>
                    <span className="text-slate-400">Address:</span> <strong>{userSummary?.user?.address || 'Bangladesh'}</strong>
                  </p>
                </div>

                {userSummary?.previousTickets?.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs mb-2">Previous Appointment Tickets</h4>
                    <div className="space-y-2">
                      {userSummary.previousTickets.map((t) => (
                        <div key={t._id} className="p-2.5 bg-slate-50 border rounded-xl text-[11px] flex justify-between items-center">
                          <div>
                            <p className="font-bold text-slate-700">{t.doctorName}</p>
                            <p className="text-slate-400 text-[10px]">{t.hospitalName}</p>
                          </div>
                          <a
                            href={getFullPdfUrl(t.pdfUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 bg-teal-50 text-teal-700 rounded hover:bg-teal-100"
                            title="Download PDF"
                          >
                            <FaFilePdf size={14} />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* DOCTOR SUGGESTION DRAWER */}
            {activeRightTab === 'suggest' && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">1. Select Hospital</label>
                  <select
                    value={selectedHospital}
                    onChange={(e) => setSelectedHospital(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">-- Choose Partner Hospital --</option>
                    {hospitals.map((h) => (
                      <option key={h._id} value={h._id}>
                        {h.name} ({h.defaultDiscountPercent}% Off)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">2. Select Specialist Doctor</label>
                  <select
                    value={selectedDoctor}
                    onChange={(e) => {
                      setSelectedDoctor(e.target.value);
                      const d = doctors.find((doc) => String(doc._id) === String(e.target.value));
                      if (d) {
                        setTicketForm((prev) => ({
                          ...prev,
                          originalFee: d.consultationFee,
                        }));
                      }
                    }}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">-- Choose Specialist Doctor --</option>
                    {doctors
                      .filter((d) => !selectedHospital || String(d.hospitalId) === String(selectedHospital))
                      .map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name} ({d.specialty}) - BDT {d.consultationFee}
                        </option>
                      ))}
                  </select>
                </div>

                {currentDoc && (
                  <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-200 space-y-1 text-[11px]">
                    <p className="font-bold text-blue-900">{currentDoc.name}</p>
                    <p className="text-blue-700">{currentDoc.degrees}</p>
                    <p className="text-slate-600">🕒 {currentDoc.availableDays} ({currentDoc.availableTime})</p>
                    <p className="font-bold text-teal-700 mt-2">Consultation Fee: BDT {currentDoc.consultationFee}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSendDoctorSuggestion}
                  disabled={!selectedHospital || !selectedDoctor || !selectedConv}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow transition"
                >
                  Send Recommendation Card to Chat
                </button>
              </div>
            )}

            {/* TICKET GENERATION FORM */}
            {activeRightTab === 'ticket' && (
              <form onSubmit={handleGenerateTicket} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Partner Hospital Name *</label>
                  <input
                    type="text"
                    list="hospitalsList"
                    placeholder="e.g. Evercare Hospital Dhaka"
                    value={ticketForm.hospitalName}
                    onChange={(e) => setTicketForm({ ...ticketForm, hospitalName: e.target.value })}
                    required
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <datalist id="hospitalsList">
                    {hospitals.map((h) => (
                      <option key={h._id} value={h.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Doctor Name *</label>
                  <input
                    type="text"
                    list="doctorsList"
                    placeholder="e.g. Prof. Dr. Shams Munir (Cardiology)"
                    value={ticketForm.doctorName}
                    onChange={(e) => setTicketForm({ ...ticketForm, doctorName: e.target.value })}
                    required
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <datalist id="doctorsList">
                    {doctors.map((d) => (
                      <option key={d._id} value={`${d.name} (${d.specialty})`} />
                    ))}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Appointment Date *</label>
                    <input
                      type="date"
                      value={ticketForm.appointmentDate}
                      onChange={(e) => setTicketForm({ ...ticketForm, appointmentDate: e.target.value })}
                      required
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Appointment Time *</label>
                    <input
                      type="text"
                      placeholder="e.g. 06:30 PM"
                      value={ticketForm.appointmentTime}
                      onChange={(e) => setTicketForm({ ...ticketForm, appointmentTime: e.target.value })}
                      required
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Member Discount (%)</label>
                  <input
                    type="number"
                    placeholder="e.g. 20"
                    value={ticketForm.discountPercent}
                    onChange={(e) => setTicketForm({ ...ticketForm, discountPercent: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Special Note / বিশেষ নির্দেশনা (Bangla Supported)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="যেমন: সকাল ১০টার মধ্যে পূর্বের রিপোর্ট সাথে নিয়ে আসবেন।"
                    value={ticketForm.specialInstructions}
                    onChange={(e) => setTicketForm({ ...ticketForm, specialInstructions: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={generatingTicket || !selectedConv}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white font-extrabold rounded-xl shadow-md transition flex items-center justify-center gap-2 mt-2"
                >
                  <FaFilePdf size={14} />
                  {generatingTicket ? 'Generating PDF Ticket...' : '⚡ Generate & Send PDF Ticket'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      </>
      )}

      {/* Hospital Details Modal */}
      {selectedHospitalDetail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  {selectedHospitalDetail.hospital?.name}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Code: {selectedHospitalDetail.hospital?.code || 'N/A'} • Status:{' '}
                  {(selectedHospitalDetail.hospital?.status || 'pending').toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setSelectedHospitalDetail(null)}
                className="px-3 py-1 bg-slate-200 hover:bg-slate-300 rounded-lg text-xs font-bold text-slate-700"
              >
                Close
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <div className="font-bold text-slate-500">Manager / Admin</div>
                  <div className="font-bold text-slate-800">
                    {selectedHospitalDetail.hospital?.adminName || 'N/A'}
                  </div>
                  <div className="text-slate-600">
                    📧 {selectedHospitalDetail.hospital?.email || selectedHospitalDetail.hospital?.adminEmail}
                  </div>
                  <div className="text-slate-600">
                    📞 {selectedHospitalDetail.hospital?.phone || 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="font-bold text-slate-500">Location & Discount</div>
                  <div className="font-bold text-slate-800">
                    {selectedHospitalDetail.hospital?.city || 'N/A'}
                  </div>
                  <div className="text-slate-600">
                    {selectedHospitalDetail.hospital?.address || 'N/A'}
                  </div>
                  <div className="text-emerald-600 font-black mt-1">
                    Discount: {selectedHospitalDetail.hospital?.defaultDiscountPercent || 15}% • License:{' '}
                    {selectedHospitalDetail.hospital?.licenseNumber || 'None'}
                  </div>
                </div>
              </div>

              {detailLoading ? (
                <div className="text-center py-6 text-slate-400">Loading doctors & tickets...</div>
              ) : (
                <>
                  <div>
                    <h4 className="font-black text-slate-800 mb-2">
                      Registered Doctors ({selectedHospitalDetail.doctors.length})
                    </h4>
                    {selectedHospitalDetail.doctors.length === 0 ? (
                      <div className="text-slate-400 bg-slate-50 p-3 rounded-lg">No doctors added yet.</div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedHospitalDetail.doctors.map((d) => (
                          <div key={d._id} className="p-2.5 border border-slate-200 rounded-xl bg-white">
                            <div className="font-bold text-slate-800">{d.name}</div>
                            <div className="text-[11px] text-teal-700">{d.specialty} • {d.degrees}</div>
                            <div className="text-[11px] text-slate-500">
                              Fee: ৳{d.consultationFee || 0} • {d.availableDays} ({d.availableTime})
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-black text-slate-800 mb-2">
                      Recent Tickets ({selectedHospitalDetail.recentTickets.length})
                    </h4>
                    {selectedHospitalDetail.recentTickets.length === 0 ? (
                      <div className="text-slate-400 bg-slate-50 p-3 rounded-lg">No tickets issued yet.</div>
                    ) : (
                      <div className="space-y-1.5">
                        {selectedHospitalDetail.recentTickets.slice(0, 8).map((t) => (
                          <div
                            key={t._id}
                            className="flex items-center justify-between p-2 border border-slate-200 rounded-lg bg-white"
                          >
                            <div>
                              <span className="font-mono font-bold text-teal-700 mr-2">{t.ticketNumber}</span>
                              <span className="font-semibold text-slate-800">{t.patientName}</span>
                              <span className="text-slate-500 ml-2">({t.doctorName})</span>
                            </div>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {t.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Hospital Modal */}
      {editingHospital && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-black text-slate-800">Edit Hospital Info</h3>
              <button
                onClick={() => setEditingHospital(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveHospitalEdit} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hospital Name</label>
                  <input
                    type="text"
                    required
                    value={editingHospital.name || ''}
                    onChange={(e) => setEditingHospital({ ...editingHospital, name: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hospital Code</label>
                  <input
                    type="text"
                    value={editingHospital.code || ''}
                    onChange={(e) => setEditingHospital({ ...editingHospital, code: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editingHospital.phone || ''}
                    onChange={(e) => setEditingHospital({ ...editingHospital, phone: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Discount (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editingHospital.defaultDiscountPercent ?? 15}
                    onChange={(e) =>
                      setEditingHospital({ ...editingHospital, defaultDiscountPercent: Number(e.target.value) })
                    }
                    className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50 font-bold text-emerald-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={editingHospital.city || ''}
                    onChange={(e) => setEditingHospital({ ...editingHospital, city: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={editingHospital.status || 'pending'}
                    onChange={(e) => setEditingHospital({ ...editingHospital, status: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="suspended">Suspended</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={editingHospital.address || ''}
                  onChange={(e) => setEditingHospital({ ...editingHospital, address: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-xl bg-slate-50"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingHospital(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingHospital}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold"
                >
                  {savingHospital ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageHospitalDesk;
