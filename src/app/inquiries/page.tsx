'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import {
  Search,
  RefreshCw,
  Mail,
  Building2,
  UserCheck,
  Calendar,
  ArrowLeft,
  Inbox,
  X,
  Reply,
  Send,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

export type InquiryStatus = 'New' | 'Contacted' | 'Closed';

export interface InquiryRecord {
  id: string;
  property_id: string;
  property_title: string;
  broker_name: string;
  sender_name: string;
  sender_email: string;
  message: string;
  status?: InquiryStatus | string;
  reply_message?: string | null;
  replied_by?: string | null;
  replied_at?: string | null;
  created_at: string;
}

const STATUS_OPTIONS: InquiryStatus[] = ['New', 'Contacted', 'Closed'];

const STATUS_SELECT_STYLES: Record<InquiryStatus, string> = {
  New: 'bg-sky-50 text-sky-800 border-sky-300 focus:ring-sky-500/30',
  Contacted:
    'bg-amber-50 text-amber-800 border-amber-300 focus:ring-amber-500/30',
  Closed:
    'bg-orange-50 text-orange-800 border-orange-300 focus:ring-orange-500/30',
};

function normalizeRowStatus(raw: unknown): InquiryStatus {
  if (raw === 'Contacted') return 'Contacted';
  if (raw === 'Closed') return 'Closed';
  return 'New';
}

export default function InquiriesPage() {
  const { currentUser } = useApp();

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [brokerFilter, setBrokerFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InquiryStatus>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [replyTarget, setReplyTarget] = useState<InquiryRecord | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sendSmtpEmail, setSendSmtpEmail] = useState(true);
  const [openEmailClient, setOpenEmailClient] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const loadInquiries = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await fetch('/api/inquiries', { cache: 'no-store' });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to load inquiries.');
      }

      const rows: InquiryRecord[] = Array.isArray(data.inquiries)
        ? data.inquiries.map((row: InquiryRecord) => ({
            ...row,
            status: normalizeRowStatus(row.status),
          }))
        : [];
      setInquiries(rows);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to fetch inquiries from server.';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadInquiries(false);
  }, []);

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    const previous = inquiries;
    setUpdatingId(id);
    setError(null);
    setNotice(null);

    setInquiries((curr) =>
      curr.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );

    try {
      const res = await fetch('/api/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update status.');
      }

      if (data.inquiry) {
        setInquiries((curr) =>
          curr.map((item) =>
            item.id === id
              ? { ...item, status: normalizeRowStatus(data.inquiry.status) }
              : item
          )
        );
      }

      window.dispatchEvent(new Event('prime-inquiries-updated'));
    } catch (err: unknown) {
      setInquiries(previous);
      const msg =
        err instanceof Error ? err.message : 'Could not update inquiry status.';
      setError(msg);
    } finally {
      setUpdatingId(null);
    }
  };

  const openReplyModal = (inq: InquiryRecord) => {
    setReplyTarget(inq);
    setReplyError(null);
    setNotice(null);
    const brokerLabel =
      currentUser?.name || inq.broker_name || 'Prime Real Estate';
    setReplyText(
      inq.reply_message ||
        `Hello ${inq.sender_name},\n\nThank you for your inquiry regarding "${inq.property_title}" (ID: ${inq.property_id}). Please let me know what time works best for a viewing or call.\n\nBest regards,\n${brokerLabel}`
    );
  };

  const closeReplyModal = () => {
    if (sendingReply) return;
    setReplyTarget(null);
    setReplyText('');
    setReplyError(null);
  };

  const handleReplySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!replyTarget) return;

    const trimmedReply = replyText.trim();
    if (!trimmedReply) {
      setReplyError('Please enter a reply message.');
      return;
    }

    setSendingReply(true);
    setReplyError(null);
    setNotice(null);

    const replierName =
      currentUser?.name || replyTarget.broker_name || 'Assigned Broker';
    const nextStatus: InquiryStatus =
      normalizeRowStatus(replyTarget.status) === 'Closed'
        ? 'Closed'
        : 'Contacted';

    try {
      const res = await fetch('/api/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: replyTarget.id,
          replyMessage: trimmedReply,
          repliedBy: replierName,
          status: nextStatus,
          sendEmail: sendSmtpEmail,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save reply.');
      }

      setInquiries((curr) =>
        curr.map((item) =>
          item.id === replyTarget.id
            ? {
                ...item,
                ...(data.inquiry || {}),
                status: normalizeRowStatus(
                  data.inquiry?.status ?? nextStatus
                ),
                reply_message: trimmedReply,
                replied_by: replierName,
                replied_at:
                  data.inquiry?.replied_at || new Date().toISOString(),
              }
            : item
        )
      );

      window.dispatchEvent(new Event('prime-inquiries-updated'));

      const targetEmail = replyTarget.sender_email;
      const targetName = replyTarget.sender_name;
      const subject = `Re: ${replyTarget.property_title} (ID: ${replyTarget.property_id})`;
      const shouldLaunchMail = openEmailClient;

      if (sendSmtpEmail) {
        if (data.email?.sent) {
          setNotice(`Reply saved and emailed to ${targetName} (${targetEmail}).`);
        } else {
          setNotice(
            `Reply saved in database (${data.email?.reason || 'SMTP not sent'}).`
          );
        }
      } else {
        setNotice(`Reply saved for ${targetName}.`);
      }

      setReplyTarget(null);
      setReplyText('');

      if (shouldLaunchMail && targetEmail) {
        window.location.href = `mailto:${encodeURIComponent(
          targetEmail
        )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
          trimmedReply
        )}`;
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Could not send reply.';
      setReplyError(msg);
    } finally {
      setSendingReply(false);
    }
  };

  const statusCounts = useMemo(() => {
    const counts: Record<InquiryStatus, number> = {
      New: 0,
      Contacted: 0,
      Closed: 0,
    };
    for (const item of inquiries) {
      counts[normalizeRowStatus(item.status)] += 1;
    }
    return counts;
  }, [inquiries]);

  const brokerOptions = useMemo(() => {
    const names = new Set<string>();
    for (const item of inquiries) {
      if (item.broker_name?.trim()) {
        names.add(item.broker_name.trim());
      }
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return inquiries.filter((item) => {
      const currentStatus = normalizeRowStatus(item.status);
      if (statusFilter !== 'ALL' && currentStatus !== statusFilter) {
        return false;
      }

      if (brokerFilter !== 'ALL' && item.broker_name !== brokerFilter) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        item.id,
        item.property_id,
        item.property_title,
        item.broker_name,
        item.sender_name,
        item.sender_email,
        item.message,
        item.reply_message,
        currentStatus,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [inquiries, searchQuery, brokerFilter, statusFilter]);

  const formatDate = (isoOrSqlDate?: string | null) => {
    if (!isoOrSqlDate) return '—';
    const normalized =
      !isoOrSqlDate.includes('T') && isoOrSqlDate.includes(' ')
        ? isoOrSqlDate.replace(' ', 'T') + 'Z'
        : isoOrSqlDate;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return isoOrSqlDate;

    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Header Banner (Bright White & Red-Orange) */}
      <div className="bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200 text-slate-900 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 hover:text-orange-800 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Listings
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-orange-600 text-white shadow-2xs">
              <Inbox className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Property Inquiries
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                {filteredInquiries.length} of {inquiries.length} inquiries ·{' '}
                <span className="text-sky-700 font-bold">
                  New: {statusCounts.New}
                </span>{' '}
                ·{' '}
                <span className="text-amber-700 font-bold">
                  Contacted: {statusCounts.Contacted}
                </span>{' '}
                ·{' '}
                <span className="text-orange-700 font-bold">
                  Closed: {statusCounts.Closed}
                </span>
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadInquiries(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-orange-50 border border-orange-200 disabled:opacity-60 text-xs font-bold text-orange-800 transition self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-orange-600 ${refreshing ? 'animate-spin' : ''}`}
          />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Feedback Banner */}
      {notice && (
        <div className="p-3.5 rounded-xl border border-orange-200 bg-orange-50 text-orange-950 text-xs sm:text-sm flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg text-orange-700 hover:bg-orange-100 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Status Pills */}
      <div className="bg-white p-3.5 rounded-2xl border border-orange-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-orange-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sender, email, property, ID, or message..."
              className="w-full pl-9 pr-8 py-2 text-sm border border-orange-200 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-orange-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {brokerOptions.length > 1 && (
            <select
              aria-label="Filter by broker"
              value={brokerFilter}
              onChange={(e) => setBrokerFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-orange-200 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
            >
              <option value="ALL">All Brokers</option>
              {brokerOptions.map((broker) => (
                <option key={broker} value={broker}>
                  {broker}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', ...STATUS_OPTIONS] as const).map((tab) => {
            const active = statusFilter === tab;
            const count =
              tab === 'ALL' ? inquiries.length : statusCounts[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-orange-600 text-white shadow-2xs'
                    : 'bg-orange-50/70 text-slate-700 hover:bg-orange-100 border border-orange-200/70'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs sm:text-sm flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => loadInquiries(true)}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Compact Inquiry Cards */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="h-28 w-full rounded-2xl bg-orange-50/70 border border-orange-100 animate-pulse"
            />
          ))}
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-orange-200/80 py-14 px-6 text-center space-y-2">
          <p className="text-base font-semibold text-slate-800">
            {inquiries.length === 0
              ? 'No inquiries received yet.'
              : 'No inquiries match your current filters.'}
          </p>
          <p className="text-sm text-slate-500">
            {inquiries.length === 0
              ? 'Submitted property contact forms will appear here automatically.'
              : 'Try clearing the search box or switching the status tab back to All.'}
          </p>
          {(searchQuery || brokerFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setBrokerFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInquiries.map((inq) => {
            const rowStatus = normalizeRowStatus(inq.status);
            const isUpdating = updatingId === inq.id;

            return (
              <div
                key={inq.id}
                className="bg-white rounded-2xl border border-orange-200/80 p-4 sm:p-5 shadow-2xs hover:border-orange-300 transition space-y-3"
              >
                {/* Card Top Bar: Sender + Property + Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-orange-100">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-bold text-slate-900 text-sm sm:text-base">
                        {inq.sender_name}
                      </span>
                      <a
                        href={`mailto:${inq.sender_email}?subject=${encodeURIComponent(
                          `Re: Inquiry for ${inq.property_title} (${inq.property_id})`
                        )}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700 hover:underline break-all"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        {inq.sender_email}
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <Link
                        href={`/properties/${inq.property_id}`}
                        className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-orange-700"
                      >
                        <Building2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        {inq.property_title}
                        <span className="font-mono text-[11px] text-slate-400">
                          ({inq.property_id})
                        </span>
                      </Link>

                      <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                        <UserCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        {inq.broker_name || 'Assigned Broker'}
                      </span>

                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        {formatDate(inq.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Right Actions: Status Select + Reply Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${inq.sender_name}`}
                      value={rowStatus}
                      disabled={isUpdating}
                      onChange={(e) =>
                        handleStatusChange(
                          inq.id,
                          e.target.value as InquiryStatus
                        )
                      }
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-60 focus:outline-none focus:ring-2 ${STATUS_SELECT_STYLES[rowStatus]}`}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => openReplyModal(inq)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold shadow-2xs transition cursor-pointer"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      {inq.reply_message ? 'Edit Reply' : 'Reply'}
                    </button>
                  </div>
                </div>

                {/* Inquiry Message */}
                <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {inq.message}
                </p>

                {/* Broker Reply Box (if replied) */}
                {inq.reply_message && (
                  <div className="p-3 rounded-xl bg-orange-50/80 border border-orange-200 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-orange-800 font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-orange-600" />
                        Replied by {inq.replied_by || 'Broker'}
                      </span>
                      <span className="text-[11px] font-normal text-orange-700">
                        {formatDate(inq.replied_at)}
                      </span>
                    </div>
                    <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                      {inq.reply_message}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reply Modal */}
      {replyTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-2xs p-4"
          onClick={closeReplyModal}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl border border-orange-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-orange-50/70 border-b border-orange-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 truncate">
                  Reply to {replyTarget.sender_name}
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  {replyTarget.sender_email} · {replyTarget.property_title} (ID:{' '}
                  {replyTarget.property_id})
                </p>
              </div>
              <button
                type="button"
                onClick={closeReplyModal}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-orange-700 hover:bg-orange-100 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReplySubmit} className="p-5 space-y-4">
              <div className="p-3 rounded-xl bg-orange-50/50 border border-orange-100 text-xs text-slate-600 space-y-1 max-h-28 overflow-y-auto">
                <p className="font-semibold text-slate-700">Original Inquiry:</p>
                <p className="whitespace-pre-line">{replyTarget.message}</p>
              </div>

              {replyError && (
                <p className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {replyError}
                </p>
              )}

              <div>
                <label
                  htmlFor="broker-reply-textarea"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Your Reply
                </label>
                <textarea
                  id="broker-reply-textarea"
                  required
                  rows={5}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your response to the client..."
                  className="w-full p-3 text-sm border border-orange-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={sendSmtpEmail}
                    onChange={(e) => setSendSmtpEmail(e.target.checked)}
                    className="rounded border-orange-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>
                    Send email automatically via server SMTP to{' '}
                    <strong className="font-semibold">
                      {replyTarget.sender_email}
                    </strong>
                  </span>
                </label>

                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={openEmailClient}
                    onChange={(e) => setOpenEmailClient(e.target.checked)}
                    className="rounded border-orange-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>
                    Also open local email app (
                    <code className="text-[11px]">mailto:</code>)
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeReplyModal}
                  disabled={sendingReply}
                  className="px-4 py-2 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-sm font-semibold shadow-2xs transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {sendingReply ? 'Sending Reply...' : 'Save & Send Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}