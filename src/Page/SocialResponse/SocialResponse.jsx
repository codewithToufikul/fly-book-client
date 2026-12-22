import React, { useState, useEffect, useRef } from "react";
import {
  Phone,
  MessageCircle,
  AlertCircle,
  User,
  FileText,
  MapPin,
  CheckCircle,
  Send,
  Building2,
  Stethoscope,
  Download,
  ExternalLink,
  FolderLock,
  Check,
  X,
  Upload,
} from "lucide-react";
import io from "socket.io-client";
import toast from "react-hot-toast";
import Navbar from "../../Components/Navbar/Navbar";
import DownNav from "../../Components/DownNav/DownNav";
import usePublicAxios from "../../Hooks/usePublicAxios";
import useUser from "../../Hooks/useUser";

function SocialResponse() {
  const axiosPublic = usePublicAxios();
  const { user } = useUser();
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState("hospital"); // 'hospital' | 'vault' | 'doctors' | 'lawyers' | 'complaint'
  const [hospitalSubTab, setHospitalSubTab] = useState("consultation"); // 'consultation' | 'passes'

  // Hospital Circle state
  const [hospitals, setHospitals] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgInput, setMsgInput] = useState("");
  const [initForm, setInitForm] = useState({
    hospitalId: "",
    doctorId: "",
    patientName: "",
    patientPhone: "",
    symptoms: "",
  });
  const [loadingConv, setLoadingConv] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Vault & Incoming Reports state
  const [prescriptions, setPrescriptions] = useState([]);
  const [incomingReports, setIncomingReports] = useState([]);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    doctorHospitalName: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
  });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadingVault, setUploadingVault] = useState(false);

  // Social Response Professionals & Complaint
  const [professionals, setProfessionals] = useState([]);
  const [proLoading, setProLoading] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    name: "",
    phone: "",
    location: "",
    message: "",
    priority: "medium",
  });
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
  const baseUrl =
    axiosPublic?.defaults?.baseURL || "https://api.flybook.com.bd";

  const resolveUrl = (u) => {
    if (!u) return "#";
    if (u.startsWith("http://") || u.startsWith("https://")) return u;
    return `${baseUrl.replace(/\/+$/, "")}${u.startsWith("/") ? "" : "/"}${u}`;
  };

  // Load Hospital Circle base data
  useEffect(() => {
    fetchHospitalsAndDoctors();
    if (token) {
      fetchMyTickets();
      fetchActiveConversation();
      fetchVaultData();
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      setInitForm((prev) => ({
        ...prev,
        patientName: prev.patientName || user.name || "",
        patientPhone: prev.patientPhone || user.number || user.phone || "",
      }));
      setComplaintForm((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        phone: prev.phone || user.number || user.phone || "",
      }));
    }
  }, [user]);

  // Socket.IO for live Hospital Circle messages & vault reports
  useEffect(() => {
    if (!token) return;
    const s = io(baseUrl, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    socketRef.current = s;

    s.on("connect", () => {
      if (user?._id || user?.id) {
        s.emit("joinUserRoom", user._id || user.id);
      }
      if (activeConv?._id) {
        s.emit("hospital:join_room", { conversationId: activeConv._id });
      }
    });

    s.on("hospital:new_message", (msg) => {
      if (activeConv && String(msg.conversationId) === String(activeConv._id)) {
        setMessages((prev) =>
          prev.some((m) => String(m._id) === String(msg._id))
            ? prev
            : [...prev, msg]
        );
      }
    });

    s.on("hospital:ticket_created", (data) => {
      if (data?.message) {
        setMessages((prev) =>
          prev.some((m) => String(m._id) === String(data.message._id))
            ? prev
            : [...prev, data.message]
        );
      }
      fetchMyTickets();
      toast.success("New Hospital Circle Pass generated!");
    });

    s.on("hospital:vault_report_received", () => {
      fetchVaultData();
      toast.success("New medical report received in your Vault (Approval Required)!");
    });

    return () => {
      s.disconnect();
    };
  }, [token, activeConv?._id, user?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchHospitalsAndDoctors = async () => {
    try {
      const res = await axiosPublic.get("/api/my-hospital/hospitals-and-doctors");
      if (res.data?.success) {
        setHospitals(res.data.data?.hospitals || []);
        setDoctorsList(res.data.data?.doctors || []);
      }
    } catch (err) {
      console.error("Failed loading hospitals:", err);
    }
  };

  const fetchMyTickets = async () => {
    try {
      const res = await axiosPublic.get("/api/my-hospital/tickets/my-tickets", {
        headers: authHeaders,
      });
      if (res.data?.success) setMyTickets(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchActiveConversation = async () => {
    setLoadingConv(true);
    try {
      const res = await axiosPublic.get("/api/my-hospital/conversations/my-active", {
        headers: authHeaders,
      });
      if (res.data?.success && res.data.data) {
        setActiveConv(res.data.data);
        const msgRes = await axiosPublic.get(
          `/api/my-hospital/conversations/${res.data.data._id}/messages`,
          { headers: authHeaders }
        );
        if (msgRes.data?.success) setMessages(msgRes.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingConv(false);
    }
  };

  const handleStartConsultation = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Please login first to start Hospital Circle consultation");
      return;
    }
    if (!initForm.patientName || !initForm.patientPhone) {
      toast.error("Please enter your name and phone number");
      return;
    }
    setLoadingConv(true);
    try {
      const res = await axiosPublic.post(
        "/api/my-hospital/conversations/init",
        initForm,
        { headers: authHeaders }
      );
      if (res.data?.success && res.data.data) {
        setActiveConv(res.data.data);
        const msgRes = await axiosPublic.get(
          `/api/my-hospital/conversations/${res.data.data._id}/messages`,
          { headers: authHeaders }
        );
        if (msgRes.data?.success) setMessages(msgRes.data.data || []);
        toast.success("Connected to Hospital Circle Live Desk!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start consultation");
    } finally {
      setLoadingConv(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgInput.trim() || !activeConv?._id) return;
    const text = msgInput.trim();
    setMsgInput("");
    try {
      const res = await axiosPublic.post(
        `/api/my-hospital/conversations/${activeConv._id}/messages`,
        { text },
        { headers: authHeaders }
      );
      if (res.data?.success && res.data.data) {
        setMessages((prev) =>
          prev.some((m) => String(m._id) === String(res.data.data._id))
            ? prev
            : [...prev, res.data.data]
        );
      }
    } catch (err) {
      toast.error("Failed to send message");
      setMsgInput(text);
    }
  };

  const fetchVaultData = async () => {
    if (!token) return;
    setVaultLoading(true);
    try {
      const [vaultRes, incRes] = await Promise.all([
        axiosPublic.get("/api/prescriptions", { headers: authHeaders }),
        axiosPublic.get("/api/prescriptions/incoming", { headers: authHeaders }),
      ]);
      if (vaultRes.data?.success) setPrescriptions(vaultRes.data.data || []);
      if (incRes.data?.success) setIncomingReports(incRes.data.data || []);
    } catch (err) {
      console.error("Vault load error:", err);
    } finally {
      setVaultLoading(false);
    }
  };

  const handleRespondIncoming = async (transferId, action) => {
    try {
      const res = await axiosPublic.post(
        `/api/prescriptions/incoming/${transferId}/respond`,
        { action },
        { headers: authHeaders }
      );
      if (res.data?.success) {
        toast.success(res.data.message);
        fetchVaultData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update report");
    }
  };

  const handleUploadToVault = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadForm.title.trim()) {
      toast.error("Please select a file and enter a title");
      return;
    }
    setUploadingVault(true);
    try {
      const presign = await axiosPublic.post("/upload/presigned-url", {
        fileName: uploadFile.name,
        fileType: uploadFile.type || "application/pdf",
        folder: (uploadFile.type || "").includes("pdf")
          ? "prescriptions/pdf"
          : "prescriptions/image",
      });
      await fetch(presign.data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": uploadFile.type || "application/pdf" },
        body: uploadFile,
      });

      const res = await axiosPublic.post(
        "/api/prescriptions",
        {
          ...uploadForm,
          fileUrl: presign.data.publicUrl,
          fileType: uploadFile.type || "application/pdf",
        },
        { headers: authHeaders }
      );
      if (res.data?.success) {
        toast.success("Saved to your Prescription Vault!");
        setUploadForm({
          title: "",
          doctorHospitalName: "",
          date: new Date().toISOString().split("T")[0],
          description: "",
        });
        setUploadFile(null);
        fetchVaultData();
      }
    } catch (err) {
      toast.error("Failed to upload prescription");
    } finally {
      setUploadingVault(false);
    }
  };

  const fetchProfessionals = async (type) => {
    setProLoading(true);
    try {
      const res = await axiosPublic.get(
        `/api/social-response/professionals?type=${type}`
      );
      if (res.data?.success) setProfessionals(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setProLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "doctors") fetchProfessionals("doctor");
    if (activeTab === "lawyers") fetchProfessionals("lawyer");
  }, [activeTab]);

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!complaintForm.name || !complaintForm.phone || !complaintForm.message) {
      toast.error("Please fill all required fields");
      return;
    }
    setSubmittingComplaint(true);
    try {
      await axiosPublic.post("/api/social-response/complaint", complaintForm);
      toast.success("Complaint submitted to FlyBook 24/7 Social Response!");
      setComplaintForm({
        name: user?.name || "",
        phone: user?.number || "",
        location: "",
        message: "",
        priority: "medium",
      });
    } catch (err) {
      toast.error("Failed to submit complaint");
    } finally {
      setSubmittingComplaint(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 pt-6">
        {/* Hero Header */}
        <div className="bg-gradient-to-r from-teal-700 to-emerald-600 rounded-2xl p-6 text-white shadow-lg mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-xs font-bold mb-2">
                24/7 SOCIAL RESPONSE &amp; HOSPITAL CIRCLE
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold">
                FlyBook Hospital Circle &amp; Social Response
              </h1>
              <p className="text-teal-50 text-sm mt-1">
                Live hospital consultation, discounted Hospital Circle Passes, Prescription Vault &amp; specialist support.
              </p>
            </div>
            {incomingReports.length > 0 && (
              <button
                onClick={() => setActiveTab("vault")}
                className="bg-amber-400 text-amber-950 px-4 py-2.5 rounded-xl text-xs font-extrabold shadow hover:bg-amber-300 transition"
              >
                📩 {incomingReports.length} New Report Pending Approval
              </button>
            )}
          </div>
        </div>

        {/* Top Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: "hospital", label: "🏥 Hospital Circle", icon: Building2 },
            {
              id: "vault",
              label: `🔒 Prescription Vault${
                incomingReports.length > 0 ? ` (${incomingReports.length})` : ""
              }`,
              icon: FolderLock,
            },
            { id: "doctors", label: "👨‍⚕️ Doctors", icon: Stethoscope },
            { id: "lawyers", label: "⚖️ Legal Support", icon: FileText },
            { id: "complaint", label: "🚨 Emergency Help", icon: AlertCircle },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition shadow-sm ${
                activeTab === t.id
                  ? "bg-teal-600 text-white"
                  : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: HOSPITAL CIRCLE */}
        {activeTab === "hospital" && (
          <div className="space-y-6">
            <div className="flex gap-2">
              <button
                onClick={() => setHospitalSubTab("consultation")}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  hospitalSubTab === "consultation"
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-700"
                }`}
              >
                💬 Live Consultation
              </button>
              <button
                onClick={() => setHospitalSubTab("passes")}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  hospitalSubTab === "passes"
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-700"
                }`}
              >
                🎫 Hospital Circle ({myTickets.length})
              </button>
            </div>

            {hospitalSubTab === "passes" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myTickets.length === 0 ? (
                  <div className="col-span-full bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-500">
                    No Hospital Circle passes issued yet. Start a Live Consultation to get your discounted pass!
                  </div>
                ) : (
                  myTickets.map((ticket) => (
                    <div
                      key={ticket._id}
                      className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">
                            {ticket.ticketNumber}
                          </span>
                          <h3 className="text-base font-extrabold text-slate-900 mt-2">
                            {ticket.doctorName}
                          </h3>
                          <p className="text-xs text-slate-500">
                            🏥 {ticket.hospitalName}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                          {ticket.discountPercent || 0}% Discount
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 flex justify-between border-t pt-2">
                        <span>📅 {ticket.appointmentDate}</span>
                        <span>⏰ {ticket.appointmentTime || "Regular Hours"}</span>
                      </div>
                      {ticket.specialInstructions && (
                        <div className="bg-amber-50 border-l-4 border-amber-500 p-3 rounded text-xs text-slate-800">
                          <div className="font-bold text-amber-800 mb-0.5">
                            বিশেষ নির্দেশনা / Special Note:
                          </div>
                          <div>{ticket.specialInstructions}</div>
                        </div>
                      )}
                      {ticket.pdfUrl && (
                        <a
                          href={resolveUrl(ticket.pdfUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700"
                        >
                          <Download size={14} />
                          View / Download Hospital Circle PDF
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chat / Request Box */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[460px]">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <div>
                      <h2 className="font-extrabold text-slate-800">
                        Hospital Circle Live Support
                      </h2>
                      <p className="text-xs text-slate-500">
                        {activeConv
                          ? "Connected with FlyBook Hospital Desk"
                          : "Start a consultation to receive doctor suggestions & Hospital Circle Pass"}
                      </p>
                    </div>
                    {activeConv && (
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">
                        Active
                      </span>
                    )}
                  </div>

                  {loadingConv ? (
                    <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
                      Loading consultation...
                    </div>
                  ) : !activeConv ? (
                    <form onSubmit={handleStartConsultation} className="p-6 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Patient Full Name *"
                          value={initForm.patientName}
                          onChange={(e) =>
                            setInitForm({ ...initForm, patientName: e.target.value })
                          }
                          className="p-3 border border-slate-200 rounded-xl text-sm"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Phone Number *"
                          value={initForm.patientPhone}
                          onChange={(e) =>
                            setInitForm({ ...initForm, patientPhone: e.target.value })
                          }
                          className="p-3 border border-slate-200 rounded-xl text-sm"
                          required
                        />
                      </div>
                      <select
                        value={initForm.hospitalId}
                        onChange={(e) =>
                          setInitForm({ ...initForm, hospitalId: e.target.value })
                        }
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-white"
                      >
                        <option value="">Any Partner Hospital (Recommended)</option>
                        {hospitals.map((h) => (
                          <option key={h._id} value={h._id}>
                            {h.name} ({h.defaultDiscountPercent || 15}% Discount)
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={3}
                        placeholder="Describe symptoms or what doctor/hospital service you need..."
                        value={initForm.symptoms}
                        onChange={(e) =>
                          setInitForm({ ...initForm, symptoms: e.target.value })
                        }
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                      />
                      <button
                        type="submit"
                        className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition"
                      >
                        Start Hospital Circle Consultation
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="flex-1 p-4 overflow-y-auto space-y-3 max-h-[380px] bg-slate-50/50">
                        {messages.map((m) => {
                          const isUser = m.senderRole === "user";
                          return (
                            <div
                              key={m._id}
                              className={`flex ${
                                isUser ? "justify-end" : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                                  isUser
                                    ? "bg-teal-600 text-white"
                                    : "bg-white border border-slate-200 text-slate-800"
                                }`}
                              >
                                <div className="text-[10px] opacity-75 font-bold mb-0.5">
                                  {m.senderName}
                                </div>
                                <div className="whitespace-pre-wrap">{m.text}</div>
                                {m.metadata?.pdfUrl && (
                                  <a
                                    href={resolveUrl(m.metadata.pdfUrl)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold"
                                  >
                                    <Download size={13} />
                                    Download Hospital Circle PDF
                                  </a>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>
                      <form
                        onSubmit={handleSendMessage}
                        className="p-3 border-t border-slate-200 flex gap-2 bg-white"
                      >
                        <input
                          type="text"
                          value={msgInput}
                          onChange={(e) => setMsgInput(e.target.value)}
                          placeholder="Type a message..."
                          className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-teal-500"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 bg-teal-600 text-white rounded-xl font-bold flex items-center gap-1.5"
                        >
                          <Send size={15} />
                          Send
                        </button>
                      </form>
                    </>
                  )}
                </div>

                {/* Partner Hospitals Directory */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <h3 className="font-extrabold text-slate-800 mb-3">
                    Partner Hospitals ({hospitals.length})
                  </h3>
                  <div className="space-y-2.5 max-h-[400px] overflow-y-auto">
                    {hospitals.map((h) => (
                      <div
                        key={h._id}
                        className="p-3 rounded-xl border border-slate-100 bg-slate-50"
                      >
                        <div className="flex justify-between items-start">
                          <div className="font-bold text-sm text-slate-800">
                            {h.name}
                          </div>
                          <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                            {h.defaultDiscountPercent || 15}% OFF
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          📍 {h.city || h.address}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRESCRIPTION VAULT & INCOMING APPROVALS */}
        {activeTab === "vault" && (
          <div className="space-y-6">
            {!token ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-600">
                Please login to access your Prescription Vault.
              </div>
            ) : (
              <>
                {incomingReports.length > 0 && (
                  <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3">
                    <h2 className="font-extrabold text-amber-900 text-base">
                      📩 Incoming Hospital Reports (Approval Required)
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {incomingReports.map((rep) => (
                        <div
                          key={rep._id}
                          className="bg-white rounded-xl p-4 border border-amber-200 shadow-sm space-y-3"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-bold text-slate-900">{rep.title}</h3>
                              <p className="text-xs text-slate-500">
                                🏥 {rep.hospitalName} • {rep.date}
                              </p>
                              {rep.description && (
                                <p className="text-xs text-slate-600 mt-1">{rep.description}</p>
                              )}
                            </div>
                            <a
                              href={rep.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-bold text-teal-700 flex items-center gap-1"
                            >
                              View <ExternalLink size={12} />
                            </a>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRespondIncoming(rep._id, "approve")}
                              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                            >
                              <Check size={14} /> Approve &amp; Save to Vault
                            </button>
                            <button
                              onClick={() => handleRespondIncoming(rep._id, "reject")}
                              className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-xs font-bold flex items-center gap-1"
                            >
                              <X size={14} /> Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <h2 className="font-extrabold text-slate-800 text-lg mb-4">
                      My Prescription Vault ({prescriptions.length})
                    </h2>
                    {vaultLoading ? (
                      <div className="text-sm text-slate-400">Loading vault...</div>
                    ) : prescriptions.length === 0 ? (
                      <div className="text-sm text-slate-500 py-8 text-center">
                        No prescriptions or approved reports stored yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {prescriptions.map((p) => (
                          <div
                            key={p._id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-2"
                          >
                            <div>
                              <div className="font-bold text-slate-900 text-sm">{p.title}</div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {p.doctorHospitalName ? `${p.doctorHospitalName} • ` : ""}
                                {p.date}
                              </div>
                            </div>
                            <a
                              href={p.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
                            >
                              <ExternalLink size={13} /> Open Prescription / Report
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <form
                    onSubmit={handleUploadToVault}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
                  >
                    <h3 className="font-extrabold text-slate-800">Upload New Record</h3>
                    <input
                      type="text"
                      placeholder="Title *"
                      value={uploadForm.title}
                      onChange={(e) =>
                        setUploadForm({ ...uploadForm, title: e.target.value })
                      }
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Doctor / Hospital Name"
                      value={uploadForm.doctorHospitalName}
                      onChange={(e) =>
                        setUploadForm({
                          ...uploadForm,
                          doctorHospitalName: e.target.value,
                        })
                      }
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                    <input
                      type="date"
                      value={uploadForm.date}
                      onChange={(e) =>
                        setUploadForm({ ...uploadForm, date: e.target.value })
                      }
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                    <label className="flex items-center gap-2 p-3 border border-dashed border-teal-500 rounded-xl text-xs font-bold text-teal-700 cursor-pointer">
                      <Upload size={15} />
                      <span>{uploadFile ? uploadFile.name : "Choose PDF / Image..."}</span>
                      <input
                        type="file"
                        accept="application/pdf,image/*"
                        className="hidden"
                        onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={uploadingVault}
                      className="w-full py-2.5 bg-teal-600 text-white rounded-xl text-sm font-bold"
                    >
                      {uploadingVault ? "Uploading..." : "Store in Vault"}
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3 & 4: DOCTORS / LAWYERS */}
        {(activeTab === "doctors" || activeTab === "lawyers") && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {proLoading ? (
              <div className="col-span-full text-center py-10 text-slate-400">
                Loading professionals...
              </div>
            ) : professionals.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl p-8 text-center text-slate-500 border border-slate-200">
                No verified professionals found right now.
              </div>
            ) : (
              professionals.map((pro) => (
                <div
                  key={pro._id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2"
                >
                  <div className="font-extrabold text-slate-900">{pro.name}</div>
                  <div className="text-xs font-bold text-teal-700">{pro.specialty}</div>
                  {pro.degrees && (
                    <div className="text-xs text-slate-500">{pro.degrees}</div>
                  )}
                  <div className="text-xs text-slate-600 flex items-center gap-1">
                    <MapPin size={12} /> {pro.location || pro.clinic || "Bangladesh"}
                  </div>
                  {pro.consultationFee && (
                    <div className="text-xs font-bold text-emerald-600">
                      Fee: ৳{pro.consultationFee}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: EMERGENCY COMPLAINT */}
        {activeTab === "complaint" && (
          <form
            onSubmit={handleComplaintSubmit}
            className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">
              24/7 Emergency / Social Complaint
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Your Name *"
                value={complaintForm.name}
                onChange={(e) =>
                  setComplaintForm({ ...complaintForm, name: e.target.value })
                }
                className="p-3 border border-slate-200 rounded-xl text-sm"
                required
              />
              <input
                type="text"
                placeholder="Phone Number *"
                value={complaintForm.phone}
                onChange={(e) =>
                  setComplaintForm({ ...complaintForm, phone: e.target.value })
                }
                className="p-3 border border-slate-200 rounded-xl text-sm"
                required
              />
            </div>
            <input
              type="text"
              placeholder="Location"
              value={complaintForm.location}
              onChange={(e) =>
                setComplaintForm({ ...complaintForm, location: e.target.value })
              }
              className="w-full p-3 border border-slate-200 rounded-xl text-sm"
            />
            <textarea
              rows={4}
              placeholder="Describe your emergency or issue..."
              value={complaintForm.message}
              onChange={(e) =>
                setComplaintForm({ ...complaintForm, message: e.target.value })
              }
              className="w-full p-3 border border-slate-200 rounded-xl text-sm"
              required
            />
            <button
              type="submit"
              disabled={submittingComplaint}
              className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl"
            >
              {submittingComplaint ? "Submitting..." : "Submit Emergency Report"}
            </button>
          </form>
        )}
      </div>

      <DownNav />
    </div>
  );
}

export default SocialResponse;
