"use client";

import { useState, useEffect, useCallback } from "react";
import { Building2, Check } from "lucide-react";

interface NodeOption {
  id: number;
  nodeName: string;
  location: string | null;
}

interface User {
  id: number;
  username: string;
  displayName: string;
  role: "admin" | "viewer";
  nodeIds: number[];
  createdAt: string;
}

interface CurrentUser {
  id: number;
  username: string;
  displayName: string;
  role: string;
}

const AVATAR_COLORS = [
  "bg-emerald-500",
  "bg-blue-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-pink-500",
  "bg-teal-500",
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [nodes, setNodes] = useState<NodeOption[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [expandedUserId, setExpandedUserId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Add form
  const [addForm, setAddForm] = useState({ username: "", password: "", displayName: "", role: "viewer", nodeIds: [] as number[] });
  const [addLoading, setAddLoading] = useState(false);

  // Edit form
  const [editForm, setEditForm] = useState({ displayName: "", role: "", nodeIds: [] as number[] });
  const [editLoading, setEditLoading] = useState(false);

  const showToast = useCallback((type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/gfm-iot/api/users");
      if (!res.ok) throw new Error("ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNodes = useCallback(async () => {
    try {
      const res = await fetch("/gfm-iot/api/nodes");
      if (res.ok) {
        const data = await res.json();
        setNodes(data.map((n: { id: number; nodeName: string; location: string | null }) => ({
          id: n.id,
          nodeName: n.nodeName,
          location: n.location,
        })));
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await fetch("/gfm-iot/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchNodes();
    fetchCurrentUser();
  }, [fetchUsers, fetchNodes, fetchCurrentUser]);

  // Add user
  async function handleAdd() {
    if (!addForm.username || !addForm.password || !addForm.displayName) {
      showToast("error", "กรุณากรอกข้อมูลให้ครบ");
      return;
    }
    setAddLoading(true);
    try {
      const res = await fetch("/gfm-iot/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "ไม่สามารถเพิ่มผู้ใช้ได้");
      }
      showToast("success", "เพิ่มผู้ใช้สำเร็จ");
      setShowAddModal(false);
      setAddForm({ username: "", password: "", displayName: "", role: "viewer", nodeIds: [] });
      fetchUsers();
    } catch (e) {
      showToast("error", e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    } finally {
      setAddLoading(false);
    }
  }

  // Edit user
  async function handleEdit(userId: number) {
    setEditLoading(true);
    try {
      const res = await fetch(`/gfm-iot/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "ไม่สามารถแก้ไขได้");
      }
      showToast("success", "บันทึกสำเร็จ");
      setExpandedUserId(null);
      fetchUsers();
    } catch (e) {
      showToast("error", e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    } finally {
      setEditLoading(false);
    }
  }

  // Delete user
  async function handleDelete(userId: number) {
    try {
      const res = await fetch(`/gfm-iot/api/users/${userId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "ไม่สามารถลบได้");
      }
      showToast("success", "ลบผู้ใช้สำเร็จ");
      setDeleteConfirmId(null);
      fetchUsers();
    } catch (e) {
      showToast("error", e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    }
  }

  function openExpand(user: User) {
    if (expandedUserId === user.id) {
      setExpandedUserId(null);
      return;
    }
    setExpandedUserId(user.id);
    setEditForm({ displayName: user.displayName, role: user.role, nodeIds: user.nodeIds || [] });
  }

  function toggleNodeId(nodeId: number, form: "add" | "edit") {
    if (form === "add") {
      setAddForm((prev) => ({
        ...prev,
        nodeIds: prev.nodeIds.includes(nodeId)
          ? prev.nodeIds.filter((id) => id !== nodeId)
          : [...prev.nodeIds, nodeId],
      }));
    } else {
      setEditForm((prev) => ({
        ...prev,
        nodeIds: prev.nodeIds.includes(nodeId)
          ? prev.nodeIds.filter((id) => id !== nodeId)
          : [...prev.nodeIds, nodeId],
      }));
    }
  }

  function selectAllNodes(form: "add" | "edit") {
    const allIds = nodes.map((n) => n.id);
    if (form === "add") {
      setAddForm((prev) => ({ ...prev, nodeIds: prev.nodeIds.length === allIds.length ? [] : allIds }));
    } else {
      setEditForm((prev) => ({ ...prev, nodeIds: prev.nodeIds.length === allIds.length ? [] : allIds }));
    }
  }

  const isSelf = (userId: number) => currentUser?.id === userId;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-6 lg:p-8">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-2xl text-sm font-medium shadow-lg transition-all ${
          toast.type === "success"
            ? "bg-emerald-600 text-white"
            : "bg-red-600 text-white"
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-zinc-800 dark:text-zinc-100">
            จัดการผู้ใช้
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {users.length} ผู้ใช้ในระบบ · {nodes.length} โรงเรือน
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="h-12 px-5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 active:scale-95 transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          เพิ่มผู้ใช้
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-zinc-500">กำลังโหลด...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-5 text-center">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={() => { setError(""); setLoading(true); fetchUsers(); }}
            className="mt-3 h-10 px-4 rounded-xl bg-red-600 text-white text-sm hover:bg-red-700 transition-colors"
          >
            ลองใหม่
          </button>
        </div>
      )}

      {/* User Cards */}
      {!loading && !error && (
        <div className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden transition-all"
            >
              {/* Card Main Row */}
              <button
                type="button"
                onClick={() => openExpand(user)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/50 active:bg-zinc-100 dark:active:bg-zinc-800 transition-colors"
              >
                {/* Avatar */}
                <div className={`w-11 h-11 rounded-full ${getAvatarColor(user.displayName)} flex items-center justify-center text-white font-semibold text-lg shrink-0`}>
                  {user.displayName.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                      {user.displayName}
                    </p>
                    <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      user.role === "admin"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
                    }`}>
                      {user.role === "admin" ? "Admin" : "Viewer"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    @{user.username} &middot; {formatDate(user.createdAt)}
                  </p>
                  {/* Node badges */}
                  {user.nodeIds && user.nodeIds.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {user.role === "admin" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                          <Building2 size={10} />
                          ทุกโรงเรือน
                        </span>
                      ) : (
                        user.nodeIds.map((nid) => {
                          const node = nodes.find((n) => n.id === nid);
                          return (
                            <span
                              key={nid}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/20 text-[10px] font-medium text-blue-600 dark:text-blue-400"
                            >
                              <Building2 size={9} />
                              {node ? node.nodeName : `Node #${nid}`}
                            </span>
                          );
                        })
                      )}
                    </div>
                  )}
                  {user.role !== "admin" && (!user.nodeIds || user.nodeIds.length === 0) && (
                    <p className="text-[10px] text-orange-500 mt-1">ยังไม่กำหนดโรงเรือน</p>
                  )}
                </div>

                {/* Expand chevron */}
                <svg
                  className={`w-5 h-5 text-zinc-400 transition-transform ${expandedUserId === user.id ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              {/* Expanded Edit Panel */}
              {expandedUserId === user.id && (
                <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 pb-4 pt-3 space-y-3 bg-zinc-50/50 dark:bg-zinc-800/30">
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">ชื่อที่แสดง</label>
                    <input
                      type="text"
                      value={editForm.displayName}
                      onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                      className="w-full h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">บทบาท</label>
                    <select
                      value={editForm.role}
                      onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                      className="w-full h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="admin">Admin</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </div>

                  {/* Node Assignment */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs text-zinc-500 dark:text-zinc-400">
                        โรงเรือนที่เข้าถึงได้
                      </label>
                      <button
                        type="button"
                        onClick={() => selectAllNodes("edit")}
                        className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {editForm.nodeIds.length === nodes.length ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {nodes.map((node) => {
                        const selected = editForm.nodeIds.includes(node.id);
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => toggleNodeId(node.id, "edit")}
                            className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                              selected
                                ? "border-emerald-400 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-900/20"
                                : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition ${
                              selected
                                ? "bg-emerald-500 text-white"
                                : "border border-zinc-300 dark:border-zinc-600"
                            }`}>
                              {selected && <Check size={12} strokeWidth={3} />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate">
                                {node.nodeName}
                              </p>
                              {node.location && (
                                <p className="text-[10px] text-zinc-400 truncate">{node.location}</p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-1.5">
                      เลือก {editForm.nodeIds.length} / {nodes.length} โรงเรือน
                      {editForm.role === "admin" && " (Admin เห็นทุกโรงเรือนอยู่แล้ว)"}
                    </p>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => handleEdit(user.id)}
                      disabled={editLoading}
                      className="flex-1 h-12 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {editLoading ? "กำลังบันทึก..." : "บันทึก"}
                    </button>
                    {!isSelf(user.id) && (
                      <button
                        onClick={() => setDeleteConfirmId(user.id)}
                        className="h-12 px-4 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/30 active:scale-[0.98] transition-all"
                      >
                        ลบ
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add User Modal (Bottom Sheet on mobile) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowAddModal(false)} />
          <div className="relative w-full sm:max-w-md bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-2xl p-6 pb-8 sm:pb-6 z-10 animate-[slideUp_0.3s_ease-out] max-h-[90vh] overflow-y-auto">
            {/* Handle bar (mobile) */}
            <div className="sm:hidden w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto mb-4" />

            <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-100 mb-5">
              เพิ่มผู้ใช้ใหม่
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">ชื่อผู้ใช้ (Username)</label>
                <input
                  type="text"
                  value={addForm.username}
                  onChange={(e) => setAddForm({ ...addForm, username: e.target.value })}
                  placeholder="เช่น somchai"
                  className="w-full h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">รหัสผ่าน</label>
                <input
                  type="password"
                  value={addForm.password}
                  onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  className="w-full h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">ชื่อที่แสดง</label>
                <input
                  type="text"
                  value={addForm.displayName}
                  onChange={(e) => setAddForm({ ...addForm, displayName: e.target.value })}
                  placeholder="เช่น สมชาย ใจดี"
                  className="w-full h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">บทบาท</label>
                <select
                  value={addForm.role}
                  onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                  className="w-full h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="viewer">Viewer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {/* Node Assignment for new user */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs text-zinc-500 dark:text-zinc-400">โรงเรือนที่เข้าถึงได้</label>
                  <button
                    type="button"
                    onClick={() => selectAllNodes("add")}
                    className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    {addForm.nodeIds.length === nodes.length ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {nodes.map((node) => {
                    const selected = addForm.nodeIds.includes(node.id);
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => toggleNodeId(node.id, "add")}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                          selected
                            ? "border-emerald-400 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-900/20"
                            : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-zinc-600"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition ${
                          selected
                            ? "bg-emerald-500 text-white"
                            : "border border-zinc-300 dark:border-zinc-600"
                        }`}>
                          {selected && <Check size={12} strokeWidth={3} />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate">
                            {node.nodeName}
                          </p>
                          {node.location && (
                            <p className="text-[10px] text-zinc-400 truncate">{node.location}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-zinc-400 mt-1.5">
                  เลือก {addForm.nodeIds.length} / {nodes.length} โรงเรือน
                </p>
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-[0.98] transition-all"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleAdd}
                disabled={addLoading}
                className="flex-1 h-12 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {addLoading ? "กำลังเพิ่ม..." : "เพิ่มผู้ใช้"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative w-full sm:max-w-sm bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-2xl p-6 pb-8 sm:pb-6 z-10 animate-[slideUp_0.3s_ease-out]">
            <div className="sm:hidden w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto mb-4" />

            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-3">
                <svg className="w-7 h-7 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-100">ยืนยันการลบ</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                ต้องการลบผู้ใช้ &ldquo;{users.find((u) => u.id === deleteConfirmId)?.displayName}&rdquo; หรือไม่?
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-[0.98] transition-all"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 h-12 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 active:scale-[0.98] transition-all"
              >
                ลบผู้ใช้
              </button>
            </div>
          </div>
        </div>
      )}

      {/* eslint-disable-next-line react/no-unknown-property */}
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @media (min-width: 640px) {
          @keyframes slideUp {
            from { transform: scale(0.95); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
          }
        }
      `}</style>
    </div>
  );
}
