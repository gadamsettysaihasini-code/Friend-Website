import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Bookmark,
  BookmarkCheck,
  Building2,
  Check,
  CornerDownRight,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Heart,
  Link2,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Send,
  Share2,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  COMMUNITY_POST_CATEGORIES,
  COMMUNITY_STUDENT_PROFILES,
  type CommunityStudentProfile,
} from '../../data/communityHubData';
import type {
  CollaborationRequestRecord,
  CommunityPostCategory,
  DashboardCommunityPost,
  DashboardSkillItem,
  MemberProfile,
} from '../../services/storageService';
import { CollaboratorsDirectory } from './CollaboratorsDirectory';
import { CommunityProfileModal } from './CommunityProfileModal';

export type CommunityHubView = 'feed' | 'collaborators' | 'saved' | 'my-profile';

interface DashboardCommunityTabProps {
  member: MemberProfile;
  skills: DashboardSkillItem[];
  posts: DashboardCommunityPost[];
  savedPostIds: string[];
  collaborationRequests: CollaborationRequestRecord[];
  registeredEventsCount: number;
  joinedInitiativesCount: number;
  onToggleLikePost: (postId: string) => void;
  onToggleSavePost: (postId: string, postTitle: string) => void;
  onAddComment: (postId: string, body: string) => void;
  onAddCommentReply: (postId: string, commentId: string, body: string) => void;
  onCreatePost: (payload: {
    title: string;
    body: string;
    category: CommunityPostCategory;
    resourceLink?: string;
    resourceLabel?: string;
  }) => void;
  onEditPost: (
    postId: string,
    payload: {
      title: string;
      body: string;
      category: CommunityPostCategory;
      resourceLink?: string;
      resourceLabel?: string;
    }
  ) => void;
  onDeletePost: (postId: string, postTitle: string) => void;
  onSendCollaborationRequest: (
    target: CommunityStudentProfile,
    focusArea: string,
    note: string
  ) => void;
  onWithdrawCollaborationRequest: (targetStudentId: string, targetStudentName: string) => void;
  onNotify?: (message: string) => void;
}

const CATEGORY_ACCENT: Record<CommunityPostCategory, string> = {
  'Project Idea': '#C7F36B',
  Question: '#6FA3FF',
  Achievement: '#C7F36B',
  'Event Announcement': '#375CFF',
  'Learning Experience': '#FF8066',
  'General Update': '#F6F4EF',
};

function resolvePostCategory(post: DashboardCommunityPost): CommunityPostCategory {
  if (post.category) return post.category;
  return post.kind === 'Announcement' ? 'Event Announcement' : 'General Update';
}

function normalizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function DashboardCommunityTab({
  member,
  skills,
  posts,
  savedPostIds,
  collaborationRequests,
  registeredEventsCount,
  joinedInitiativesCount,
  onToggleLikePost,
  onToggleSavePost,
  onAddComment,
  onAddCommentReply,
  onCreatePost,
  onEditPost,
  onDeletePost,
  onSendCollaborationRequest,
  onWithdrawCollaborationRequest,
  onNotify,
}: DashboardCommunityTabProps) {
  const [activeView, setActiveView] = useState<CommunityHubView>('feed');
  const [feedSearch, setFeedSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<'All' | CommunityPostCategory>('All');

  // Post Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newCategory, setNewCategory] = useState<CommunityPostCategory>('Project Idea');
  const [newResourceLink, setNewResourceLink] = useState('');
  const [newResourceLabel, setNewResourceLabel] = useState('');
  const [composerError, setComposerError] = useState('');

  // Inline Edit & Delete Own Post state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editCategory, setEditCategory] = useState<CommunityPostCategory>('Project Idea');
  const [editLink, setEditLink] = useState('');
  const [editError, setEditError] = useState('');
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);

  // Comments & Nested Replies state
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(
    posts[0]?.id ?? null
  );
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Profile Modal & Share feedback
  const [selectedProfile, setSelectedProfile] = useState<CommunityStudentProfile | null>(null);
  const [sharedPostId, setSharedPostId] = useState<string | null>(null);

  const profileById = useMemo(() => {
    const map = new Map<string, CommunityStudentProfile>();
    for (const p of COMMUNITY_STUDENT_PROFILES) {
      map.set(p.id, p);
    }
    return map;
  }, []);

  const requestByTargetId = useMemo(() => {
    const map = new Map<string, CollaborationRequestRecord>();
    for (const req of collaborationRequests) {
      map.set(req.targetStudentId, req);
    }
    return map;
  }, [collaborationRequests]);

  const filteredPosts = useMemo(() => {
    const q = feedSearch.trim().toLowerCase();
    return posts.filter((post) => {
      const cat = resolvePostCategory(post);
      if (filterCategory !== 'All' && cat !== filterCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.authorCollege.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [feedSearch, filterCategory, posts]);

  const savedPosts = useMemo(() => {
    const savedSet = new Set(savedPostIds);
    return posts.filter((p) => savedSet.has(p.id));
  }, [posts, savedPostIds]);

  const memberInitials =
    member.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'ST';

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 5) {
      setComposerError('Add a clear headline (at least 5 characters).');
      return;
    }
    if (newBody.trim().length < 12) {
      setComposerError('Write a helpful message (at least 12 characters).');
      return;
    }
    let validatedLink: string | undefined;
    if (newResourceLink.trim()) {
      const parsed = normalizeHttpUrl(newResourceLink);
      if (!parsed) {
        setComposerError('Optional project/resource link must start with https:// or http://');
        return;
      }
      validatedLink = parsed;
    }

    onCreatePost({
      title: newTitle.trim(),
      body: newBody.trim(),
      category: newCategory,
      resourceLink: validatedLink,
      resourceLabel: newResourceLabel.trim() || undefined,
    });
    setNewTitle('');
    setNewBody('');
    setNewResourceLink('');
    setNewResourceLabel('');
    setComposerError('');
    setComposerOpen(false);
    setActiveView('feed');
  };

  const startEditingPost = (post: DashboardCommunityPost) => {
    setEditingPostId(post.id);
    setEditTitle(post.title);
    setEditBody(post.body);
    setEditCategory(resolvePostCategory(post));
    setEditLink(post.resourceLink ?? '');
    setEditError('');
    setConfirmDeletePostId(null);
  };

  const handleSaveEdit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (editTitle.trim().length < 5) {
      setEditError('Headline must be at least 5 characters.');
      return;
    }
    if (editBody.trim().length < 12) {
      setEditError('Post body must be at least 12 characters.');
      return;
    }
    let validatedLink: string | undefined;
    if (editLink.trim()) {
      const parsed = normalizeHttpUrl(editLink);
      if (!parsed) {
        setEditError('Link must start with https:// or http://');
        return;
      }
      validatedLink = parsed;
    }

    onEditPost(postId, {
      title: editTitle.trim(),
      body: editBody.trim(),
      category: editCategory,
      resourceLink: validatedLink,
    });
    setEditingPostId(null);
    setEditError('');
  };

  const handleSubmitComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const draft = (commentDrafts[postId] ?? '').trim();
    if (draft.length < 2) return;
    onAddComment(postId, draft);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleSubmitReply = (e: React.FormEvent, postId: string, commentId: string) => {
    e.preventDefault();
    const draft = (replyDrafts[commentId] ?? '').trim();
    if (draft.length < 2) return;
    onAddCommentReply(postId, commentId, draft);
    setReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
    setReplyingToCommentId(null);
  };

  const handleSharePost = async (post: DashboardCommunityPost) => {
    const shareText = `${post.title} — shared by ${post.authorName} on INTERACTUP Student Community`;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: post.title,
          text: shareText,
          url: window.location.href,
        });
        setSharedPostId(post.id);
        onNotify?.('Post shared via native share.');
      } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText} (${window.location.href})`);
        setSharedPostId(post.id);
        onNotify?.('Post summary copied to clipboard.');
      } else {
        setSharedPostId(post.id);
        onNotify?.('Ready to share post.');
      }
    } catch {
      // User dismissed native share sheet or clipboard unavailable — fallback silently
      try {
        await navigator.clipboard?.writeText(`${shareText} (${window.location.href})`);
        setSharedPostId(post.id);
        onNotify?.('Post summary copied to clipboard.');
      } catch {
        // ignore
      }
    }
    window.setTimeout(() => {
      setSharedPostId((cur) => (cur === post.id ? null : cur));
    }, 2400);
  };

  const renderPostCard = (post: DashboardCommunityPost) => {
    const category = resolvePostCategory(post);
    const accent = CATEGORY_ACCENT[category];
    const commentsOpen = openCommentsPostId === post.id;
    const isSaved = savedPostIds.includes(post.id);
    const isOwn = Boolean(post.isOwnPost || post.authorName === member.fullName);
    const isEditing = editingPostId === post.id;
    const linkedAuthorProfile = post.authorProfileId
      ? profileById.get(post.authorProfileId)
      : undefined;
    const totalRepliesCount = post.comments.reduce(
      (sum, c) => sum + 1 + (c.replies?.length ?? 0),
      0
    );

    return (
      <motion.article
        layout
        key={post.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className="border border-[#F6F4EF]/12 bg-[#111B2E]"
      >
        <div
          className="h-[2px] w-full opacity-80"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />

        <div className="p-5 sm:p-6">
          {/* Post Top Metadata Line */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                {post.isDemoData && !isOwn && (
                  <>
                    <span className="font-mono-tabular font-bold text-[#FF8066]">DEMO DATA</span>
                    <span className="text-[#F6F4EF]/30">·</span>
                  </>
                )}
                <span className="font-semibold" style={{ color: accent }}>
                  {category}
                </span>
                <span className="text-[#F6F4EF]/30">·</span>
                {linkedAuthorProfile ? (
                  <button
                    type="button"
                    onClick={() => setSelectedProfile(linkedAuthorProfile)}
                    className="font-semibold text-[#F6F4EF] underline decoration-[#375CFF] underline-offset-4 hover:text-[#C7F36B] cursor-pointer"
                  >
                    {post.authorName}
                  </button>
                ) : (
                  <span className="font-semibold text-[#F6F4EF]">{post.authorName}</span>
                )}
                <span className="text-[#F6F4EF]/30">·</span>
                <span className="text-[#F6F4EF]/60">{post.authorCollege}</span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/50">
                {post.createdAt}
                {post.editedAt ? ' · Edited' : ''}
              </span>

              {isOwn && !isEditing && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEditingPost(post)}
                    aria-label={`Edit post ${post.title}`}
                    className="inline-flex h-7 items-center gap-1 border border-[#F6F4EF]/16 px-2 text-[11px] font-semibold text-[#F6F4EF]/78 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>

                  {confirmDeletePostId === post.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePost(post.id, post.title);
                          setConfirmDeletePostId(null);
                        }}
                        className="h-7 bg-[#FF8066] px-2 text-[11px] font-bold text-[#0B1220] cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeletePostId(null)}
                        className="h-7 border border-[#F6F4EF]/20 px-2 text-[11px] text-[#F6F4EF]/75 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeletePostId(post.id)}
                      aria-label={`Delete post ${post.title}`}
                      className="inline-flex h-7 items-center gap-1 border border-[#F6F4EF]/16 px-2 text-[11px] font-semibold text-[#F6F4EF]/70 transition-colors hover:border-[#FF8066] hover:text-[#FF8066] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Inline Edit Form OR Post Content */}
          {isEditing ? (
            <form
              onSubmit={(e) => handleSaveEdit(e, post.id)}
              noValidate
              className="mt-4 space-y-3 border border-[#C7F36B]/40 bg-[#0B1220] p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#F6F4EF]/75">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => {
                      setEditTitle(e.target.value);
                      setEditError('');
                    }}
                    className="mt-1 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#F6F4EF]/75">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as CommunityPostCategory)}
                    className="mt-1 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-2.5 text-xs font-semibold text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                  >
                    {COMMUNITY_POST_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#0B1220]">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#F6F4EF]/75">
                  Message
                </label>
                <textarea
                  rows={3}
                  value={editBody}
                  onChange={(e) => {
                    setEditBody(e.target.value);
                    setEditError('');
                  }}
                  className="mt-1 w-full border border-[#F6F4EF]/18 bg-[#111B2E] p-3 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#F6F4EF]/75">
                  Optional Project or Resource Link (https://...)
                </label>
                <input
                  type="url"
                  value={editLink}
                  onChange={(e) => {
                    setEditLink(e.target.value);
                    setEditError('');
                  }}
                  placeholder="https://github.com/your-project"
                  className="mt-1 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/35 focus:border-[#C7F36B] focus:outline-none"
                />
              </div>

              {editError && (
                <p role="alert" className="text-xs font-medium text-[#FF8066]">
                  {editError}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPostId(null)}
                  className="border border-[#F6F4EF]/20 px-3.5 py-1.5 text-xs font-semibold text-[#F6F4EF]/75 hover:text-[#F6F4EF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#C7F36B] px-4 py-1.5 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <>
              <h3 className="font-display mt-3 text-lg font-bold leading-snug text-[#F6F4EF]">
                {post.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#F6F4EF]/80 whitespace-pre-line">
                {post.body}
              </p>

              {post.resourceLink && normalizeHttpUrl(post.resourceLink) && (
                <a
                  href={normalizeHttpUrl(post.resourceLink)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3.5 inline-flex items-center gap-2 border border-[#375CFF]/50 bg-[#0B1220] px-3.5 py-2 text-xs font-semibold text-[#C7F36B] transition-colors hover:border-[#C7F36B]"
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                  <span className="truncate max-w-md">
                    {post.resourceLabel || post.resourceLink}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </>
          )}

          {/* Action Bar: Like, Comment, Save, Share */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/10 pt-4">
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              <button
                type="button"
                onClick={() => onToggleLikePost(post.id)}
                aria-pressed={post.likedByMe}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  post.likedByMe
                    ? 'text-[#C7F36B]'
                    : 'text-[#F6F4EF]/72 hover:text-[#C7F36B]'
                }`}
              >
                <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-[#C7F36B]' : ''}`} />
                <span className="font-mono-tabular">{post.likesCount}</span>
                <span>{post.likedByMe ? 'Liked' : 'Like'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setOpenCommentsPostId((cur) => (cur === post.id ? null : post.id))
                }
                aria-expanded={commentsOpen}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6F4EF]/72 transition-colors hover:text-[#F6F4EF] cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                <span className="font-mono-tabular">{totalRepliesCount}</span>
                <span>Comments</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSavePost(post.id, post.title)}
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isSaved ? 'text-[#C7F36B]' : 'text-[#F6F4EF]/72 hover:text-[#C7F36B]'
                }`}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-4 w-4" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSharePost(post)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6F4EF]/72 transition-colors hover:text-[#C7F36B] cursor-pointer"
              >
                {sharedPostId === post.id ? (
                  <>
                    <Check className="h-4 w-4 text-[#C7F36B]" />
                    <span className="text-[#C7F36B]">Shared</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>

            {linkedAuthorProfile && (
              <button
                type="button"
                onClick={() => setSelectedProfile(linkedAuthorProfile)}
                className="text-xs font-semibold text-[#6FA3FF] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
              >
                View Author Profile
              </button>
            )}
          </div>

          {/* Expandable Comment & Nested Reply Thread */}
          {commentsOpen && (
            <div className="mt-4 space-y-3 border-t border-[#F6F4EF]/10 pt-4">
              {post.comments.length === 0 ? (
                <p className="text-xs text-[#F6F4EF]/50">
                  No comments yet. Start the conversation below.
                </p>
              ) : (
                <ul className="space-y-3">
                  {post.comments.map((cmt) => {
                    const replyOpen = replyingToCommentId === cmt.id;
                    const replies = cmt.replies ?? [];
                    return (
                      <li
                        key={cmt.id}
                        className="border border-[#F6F4EF]/10 bg-[#0B1220]/80 px-4 py-3"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <p className="text-[#F6F4EF]/60">
                            <strong className="text-[#F6F4EF]">{cmt.authorName}</strong> ·{' '}
                            {cmt.authorMeta}
                          </p>
                          <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/45">
                            {cmt.createdAt}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#F6F4EF]/84">
                          {cmt.body}
                        </p>

                        <div className="mt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setReplyingToCommentId((cur) => (cur === cmt.id ? null : cmt.id))
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6FA3FF] hover:text-[#C7F36B] cursor-pointer"
                          >
                            <CornerDownRight className="h-3 w-3" />
                            <span>{replyOpen ? 'Cancel Reply' : 'Reply'}</span>
                          </button>
                          {replies.length > 0 && (
                            <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/48">
                              {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                            </span>
                          )}
                        </div>

                        {/* Nested Replies */}
                        {replies.length > 0 && (
                          <ul className="mt-3 space-y-2 border-t border-[#F6F4EF]/8 pt-2.5 pl-4">
                            {replies.map((rep) => (
                              <li
                                key={rep.id}
                                className="border border-[#F6F4EF]/8 bg-[#111B2E]/70 px-3 py-2"
                              >
                                <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
                                  <p className="text-[#F6F4EF]/60">
                                    <strong className="text-[#C7F36B]">{rep.authorName}</strong>{' '}
                                    · {rep.authorMeta}
                                  </p>
                                  <span className="font-mono-tabular text-[#F6F4EF]/45">
                                    {rep.createdAt}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/82">
                                  {rep.body}
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* Inline Reply Form */}
                        {replyOpen && (
                          <form
                            onSubmit={(e) => handleSubmitReply(e, post.id, cmt.id)}
                            className="mt-3 flex items-center gap-2 pl-4"
                          >
                            <input
                              type="text"
                              value={replyDrafts[cmt.id] ?? ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [cmt.id]: e.target.value,
                                }))
                              }
                              placeholder={`Reply to ${cmt.authorName}...`}
                              aria-label={`Reply to ${cmt.authorName}`}
                              className="h-9 flex-1 border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="h-9 bg-[#C7F36B] px-3.5 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap cursor-pointer"
                            >
                              Send Reply
                            </button>
                          </form>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* New Comment Form */}
              <form
                onSubmit={(e) => handleSubmitComment(e, post.id)}
                className="flex items-center gap-2 pt-1"
              >
                <input
                  type="text"
                  value={commentDrafts[post.id] ?? ''}
                  onChange={(e) =>
                    setCommentDrafts((prev) => ({
                      ...prev,
                      [post.id]: e.target.value,
                    }))
                  }
                  placeholder={`Comment as ${member.fullName}...`}
                  aria-label={`Write a comment on ${post.title}`}
                  className="h-10 flex-1 border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-1.5 bg-[#375CFF] px-4 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] whitespace-nowrap cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Comment</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </motion.article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Community Hub Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveView('feed')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#C7F36B] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Community Feed Posts</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#F6F4EF]">
            {posts.length}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/55">6 discussion tracks</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('collaborators')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#375CFF] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Student Builders</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#C7F36B]">
            {COMMUNITY_STUDENT_PROFILES.length}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-[#FF8066]">
            DEMO DATA · Find Collaborators
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('saved')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#375CFF] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Saved Posts</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#375CFF]">
            {savedPosts.length}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/58">Bookmarked locally</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('collaborators')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#C7F36B] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Collaboration Requests</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#C7F36B]">
            {collaborationRequests.length}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/58">Pending demo invites</p>
        </button>
      </div>

      {/* Hub Header & 4-View Navigation */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#FF8066]">
              DEMO DATA · Peer Feed & Cross-Campus Collaboration
            </p>
            <h2 className="font-display mt-1 text-xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-2xl">
              Student Community & Collaboration Hub
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#F6F4EF]/70">
              Share project ideas, ask questions, celebrate achievements, discover collaborators across Indian colleges, and manage your saved threads.
            </p>
          </div>

          <div
            className="flex shrink-0 flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Community Hub sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'feed'}
              onClick={() => setActiveView('feed')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'feed'
                  ? 'bg-[#C7F36B] text-[#0B1220]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Community Feed</span>
              <span className="font-mono-tabular opacity-80">({posts.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'collaborators'}
              onClick={() => setActiveView('collaborators')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'collaborators'
                  ? 'bg-[#375CFF] text-[#F6F4EF]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#375CFF] hover:text-[#F6F4EF]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Find Collaborators</span>
              <span className="font-mono-tabular opacity-85">
                ({COMMUNITY_STUDENT_PROFILES.length})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'saved'}
              onClick={() => setActiveView('saved')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'saved'
                  ? 'bg-[#C7F36B] text-[#0B1220]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Saved Posts</span>
              <span className="font-mono-tabular opacity-85">({savedPosts.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'my-profile'}
              onClick={() => setActiveView('my-profile')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'my-profile'
                  ? 'bg-[#375CFF] text-[#F6F4EF]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#375CFF] hover:text-[#F6F4EF]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>My Profile Card</span>
            </button>
          </div>
        </div>

        {/* Feed Search, Categories & Create Post Trigger */}
        {activeView === 'feed' && (
          <div className="mt-5 space-y-4 border-t border-[#F6F4EF]/10 pt-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 md:max-w-md">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F6F4EF]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={feedSearch}
                  onChange={(e) => setFeedSearch(e.target.value)}
                  placeholder="Search posts, ideas, questions, or student authors..."
                  aria-label="Search community posts"
                  className="h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] pr-9 pl-10 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/42 focus:border-[#C7F36B] focus:outline-none"
                />
                {feedSearch && (
                  <button
                    type="button"
                    onClick={() => setFeedSearch('')}
                    aria-label="Clear feed search"
                    className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#F6F4EF]/55 hover:text-[#C7F36B] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setComposerOpen((prev) => !prev)}
                className="inline-flex h-11 items-center justify-center gap-2 bg-[#C7F36B] px-5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{composerOpen ? 'Close Composer' : 'Create Post'}</span>
              </button>
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter community posts by category"
            >
              {(['All', ...COMMUNITY_POST_CATEGORIES] as const).map((cat) => {
                const active = filterCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#375CFF] text-[#F6F4EF]'
                        : 'border border-[#F6F4EF]/14 bg-[#0B1220]/80 text-[#F6F4EF]/75 hover:border-[#C7F36B]/60 hover:text-[#F6F4EF]'
                    }`}
                  >
                    {cat === 'All' ? 'All Posts' : cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Active Hub View */}
      <AnimatePresence mode="wait">
        {activeView === 'feed' && (
          <motion.div
            key="comm-feed"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Create Post Composer */}
            <AnimatePresence>
              {composerOpen && (
                <motion.form
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={handlePublishPost}
                  noValidate
                  className="space-y-4 border border-[#C7F36B]/45 bg-[#111B2E] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#F6F4EF]">
                      Create Community Post
                    </h3>
                    <span className="text-xs text-[#F6F4EF]/58">
                      Posting as <strong className="text-[#F6F4EF]">{member.fullName}</strong> ·{' '}
                      {member.college}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="comm-post-title"
                        className="block text-xs font-semibold text-[#F6F4EF]/82"
                      >
                        Headline
                      </label>
                      <input
                        id="comm-post-title"
                        type="text"
                        value={newTitle}
                        onChange={(e) => {
                          setNewTitle(e.target.value);
                          setComposerError('');
                        }}
                        placeholder="e.g., Looking for 2 builders for a campus accessibility web app"
                        className="mt-1.5 h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/38 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="comm-post-category"
                        className="block text-xs font-semibold text-[#F6F4EF]/82"
                      >
                        Post Category
                      </label>
                      <select
                        id="comm-post-category"
                        value={newCategory}
                        onChange={(e) =>
                          setNewCategory(e.target.value as CommunityPostCategory)
                        }
                        className="mt-1.5 h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs font-semibold text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                      >
                        {COMMUNITY_POST_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat} className="bg-[#0B1220]">
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="comm-post-body"
                      className="block text-xs font-semibold text-[#F6F4EF]/82"
                    >
                      Post Content
                    </label>
                    <textarea
                      id="comm-post-body"
                      rows={3}
                      value={newBody}
                      onChange={(e) => {
                        setNewBody(e.target.value);
                        setComposerError('');
                      }}
                      placeholder="Share your project idea, question, achievement, event announcement, or learning takeaway..."
                      className="mt-1.5 w-full border border-[#F6F4EF]/18 bg-[#0B1220] p-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/38 focus:border-[#C7F36B] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="comm-post-link"
                        className="block text-xs font-semibold text-[#F6F4EF]/82"
                      >
                        Project or Resource Link (Optional)
                      </label>
                      <input
                        id="comm-post-link"
                        type="url"
                        value={newResourceLink}
                        onChange={(e) => {
                          setNewResourceLink(e.target.value);
                          setComposerError('');
                        }}
                        placeholder="https://github.com/username/project"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/35 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="comm-post-link-label"
                        className="block text-xs font-semibold text-[#F6F4EF]/82"
                      >
                        Link Label (Optional)
                      </label>
                      <input
                        id="comm-post-link-label"
                        type="text"
                        value={newResourceLabel}
                        onChange={(e) => setNewResourceLabel(e.target.value)}
                        placeholder="e.g., Live Prototype Repo or Case Deck"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/35 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>
                  </div>

                  {composerError && (
                    <p role="alert" className="text-xs font-medium text-[#FF8066]">
                      {composerError}
                    </p>
                  )}

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setComposerOpen(false)}
                      className="border border-[#F6F4EF]/20 px-4 py-2 text-xs font-semibold text-[#F6F4EF]/75 hover:text-[#F6F4EF] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-[#C7F36B] px-5 py-2 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                    >
                      Publish Post
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Posts Stream or Empty State */}
            {filteredPosts.length === 0 ? (
              <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-14 text-center">
                <h3 className="font-display text-lg font-bold text-[#F6F4EF]">
                  No community posts match your filter
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
                  Reset your search or category filter, or be the first student to start a thread in this category.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setFeedSearch('');
                      setFilterCategory('All');
                    }}
                    className="border border-[#F6F4EF]/20 px-4 py-2.5 text-xs font-semibold text-[#F6F4EF] hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                  >
                    Reset Feed Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerOpen(true)}
                    className="bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                  >
                    Create Post
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">{filteredPosts.map(renderPostCard)}</div>
            )}
          </motion.div>
        )}

        {activeView === 'collaborators' && (
          <motion.div
            key="comm-collaborators"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <CollaboratorsDirectory
              profiles={COMMUNITY_STUDENT_PROFILES}
              collaborationRequests={collaborationRequests}
              onOpenProfile={setSelectedProfile}
              onQuickSendRequest={(student) => setSelectedProfile(student)}
              onWithdrawRequest={onWithdrawCollaborationRequest}
            />
          </motion.div>
        )}

        {activeView === 'saved' && (
          <motion.section
            key="comm-saved"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            aria-label="Saved Community Posts"
            className="space-y-4"
          >
            {savedPosts.length === 0 ? (
              <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#375CFF]">
                  <Bookmark className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#F6F4EF]">
                  No saved posts yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
                  Bookmark project ideas, career advice, or Q&A threads from the Community Feed to revisit them anytime.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveView('feed')}
                  className="mt-5 inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                >
                  Explore Community Feed
                </button>
              </div>
            ) : (
              savedPosts.map(renderPostCard)
            )}
          </motion.section>
        )}

        {activeView === 'my-profile' && (
          <motion.section
            key="comm-my-profile"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            aria-label="Your Public Student Profile Card"
            className="border border-[#F6F4EF]/12 bg-[#111B2E]"
          >
            <div className="h-[3px] w-full bg-[#C7F36B]" aria-hidden="true" />
            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col gap-4 border-b border-[#F6F4EF]/10 pb-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="font-display flex h-16 w-16 shrink-0 items-center justify-center bg-[#375CFF] text-xl font-extrabold text-[#F6F4EF]">
                    {memberInitials}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#C7F36B]">
                      Your Live Student Profile · {member.academicYear}
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-extrabold text-[#F6F4EF]">
                      {member.fullName}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#F6F4EF]/72">
                      <Building2 className="h-3.5 w-3.5 text-[#375CFF]" />
                      <span>{member.college}</span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#F6F4EF]/58">
                      <GraduationCap className="h-3.5 w-3.5 text-[#C7F36B]" />
                      <span>{member.department}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveView('collaborators')}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-[#C7F36B] px-4 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Find Collaborators</span>
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[#F6F4EF]/82">
                {member.bio ||
                  'Add a short student bio in the My Profile tab to introduce your goals and collaboration interests to peers.'}
              </p>

              <div className="grid grid-cols-1 gap-5 border-y border-[#F6F4EF]/10 py-5 text-xs sm:grid-cols-2">
                <div>
                  <h4 className="font-bold text-[#C7F36B]">Tracked Skills</h4>
                  <p className="mt-2 leading-relaxed text-[#F6F4EF]/85">
                    {skills.map((s) => s.name).join(' · ')}
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-[#6FA3FF]">Areas of Interest</h4>
                  <p className="mt-2 leading-relaxed text-[#F6F4EF]/85">
                    {member.areasOfInterest.length > 0
                      ? member.areasOfInterest.join(' · ')
                      : 'Select areas of interest in My Profile'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#C7F36B]">
                    <FolderGit2 className="h-3.5 w-3.5" />
                    Your Published Threads & Projects
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-[#F6F4EF]/80">
                    {posts
                      .filter((p) => p.isOwnPost || p.authorName === member.fullName)
                      .slice(0, 3)
                      .map((p) => (
                        <li key={p.id} className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3">
                          <p className="font-semibold text-[#F6F4EF]">{p.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#F6F4EF]/58">
                            {resolvePostCategory(p)} · {p.createdAt}
                          </p>
                        </li>
                      ))}
                    {posts.filter((p) => p.isOwnPost || p.authorName === member.fullName).length ===
                      0 && (
                      <li className="text-[#F6F4EF]/55">
                        Publish a Project Idea or Achievement in the Community Feed to showcase it here.
                      </li>
                    )}
                  </ul>
                </div>

                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#6FA3FF]">
                    <Award className="h-3.5 w-3.5" />
                    Dashboard Activity & Achievements
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-[#F6F4EF]/82">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#C7F36B]" />
                      <span>
                        Registered for{' '}
                        <strong className="font-mono-tabular text-[#F6F4EF]">
                          {registeredEventsCount}
                        </strong>{' '}
                        INTERACTUP demo event{registeredEventsCount === 1 ? '' : 's'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#C7F36B]" />
                      <span>
                        Joined{' '}
                        <strong className="font-mono-tabular text-[#F6F4EF]">
                          {joinedInitiativesCount}
                        </strong>{' '}
                        student initiative{joinedInitiativesCount === 1 ? '' : 's'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#C7F36B]" />
                      <span>
                        Sent{' '}
                        <strong className="font-mono-tabular text-[#F6F4EF]">
                          {collaborationRequests.length}
                        </strong>{' '}
                        peer collaboration request{collaborationRequests.length === 1 ? '' : 's'}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Full Student Profile & Collaboration Request Modal */}
      <CommunityProfileModal
        profile={selectedProfile}
        currentMember={member}
        existingRequest={
          selectedProfile ? requestByTargetId.get(selectedProfile.id) : undefined
        }
        onClose={() => setSelectedProfile(null)}
        onSendRequest={(target, focusArea, note) =>
          onSendCollaborationRequest(target, focusArea, note)
        }
        onWithdrawRequest={onWithdrawCollaborationRequest}
      />
    </div>
  );
}
