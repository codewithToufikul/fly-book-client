import React, { useState, useEffect } from "react";
import usePublicAxios from "../../Hooks/usePublicAxios";
import Swal from "sweetalert2";
import { Newspaper, Plus, Edit2, Trash2, Star, X } from "lucide-react";

const CATEGORIES = ["Bangladesh", "International", "Education", "Health", "Technology", "Sports", "Business", "Opinion"];

const ManageNewspaper = () => {
  const axiosPublic = usePublicAxios();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Bangladesh",
    summary: "",
    content: "",
    image: "",
    authorName: "FlyBook Desk",
    isFeatured: true,
    status: "published",
  });

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await axiosPublic.get("/api/admin/news-articles");
      if (res.data?.success) setArticles(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: "",
      category: "Bangladesh",
      summary: "",
      content: "",
      image: "",
      authorName: "FlyBook Desk",
      isFeatured: true,
      status: "published",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      Swal.fire("Required", "Title and content are required", "warning");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await axiosPublic.put(`/api/admin/news-articles/${editingId}`, form);
        Swal.fire("Updated!", "News article updated", "success");
      } else {
        await axiosPublic.post("/api/admin/news-articles", form);
        Swal.fire("Published!", "News article published to আমাদের নিউজ পেপার", "success");
      }
      setModalOpen(false);
      resetForm();
      fetchArticles();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Failed to save article", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Delete article?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, Delete",
    });
    if (!confirm.isConfirmed) return;
    try {
      await axiosPublic.delete(`/api/admin/news-articles/${id}`);
      setArticles((prev) => prev.filter((a) => a._id !== id));
      Swal.fire("Deleted", "Article removed", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to delete", "error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Newspaper className="text-teal-600" />
              আমাদের নিউজ পেপার (FlyBook Built-in Newspaper)
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Publish articles here — they appear at the very top of Channel → News inside the FlyBook App.
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-bold shadow"
          >
            <Plus size={16} /> Publish News
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">Loading articles...</div>
          ) : articles.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No articles published yet. Click "Publish News" to add your first headline!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {articles.map((art) => (
                <div key={art._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50">
                  <div className="flex gap-3 items-start">
                    {art.image ? (
                      <img src={art.image} alt="" className="w-16 h-16 rounded-xl object-cover border border-slate-200 flex-shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center flex-shrink-0">
                        <Newspaper size={24} />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 text-[11px] font-bold">
                          {art.category}
                        </span>
                        {art.isFeatured && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                            <Star size={10} /> Featured
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            art.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {art.status}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 mt-1">{art.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{art.summary || art.content}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => {
                        setEditingId(art._id);
                        setForm({
                          title: art.title || "",
                          category: art.category || "Bangladesh",
                          summary: art.summary || "",
                          content: art.content || "",
                          image: art.image || "",
                          authorName: art.authorName || "FlyBook Desk",
                          isFeatured: !!art.isFeatured,
                          status: art.status || "published",
                        });
                        setModalOpen(true);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(art._id)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {modalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
              <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                <h2 className="font-extrabold text-slate-900">
                  {editingId ? "Edit News Article" : "Publish to আমাদের নিউজ পেপার"}
                </h2>
                <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-3 text-sm">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Headline / শিরোনাম *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    placeholder="সংবাদের শিরোনাম লিখুন..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Author / Desk</label>
                    <input
                      type="text"
                      value={form.authorName}
                      onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Cover Image URL</label>
                    <input
                      type="url"
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl"
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full News Content / বিস্তারিত সংবাদ *</label>
                  <textarea
                    rows={5}
                    required
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    placeholder="বিস্তারিত সংবাদ লিখুন..."
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Pin as Top Featured Story
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 bg-teal-600 text-white rounded-xl font-bold"
                  >
                    {saving ? "Saving..." : "Save Article"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageNewspaper;
