"use client";

import { useState, useEffect, useRef } from "react";
import { Heart, MessageCircle, Maximize2, X } from "lucide-react";
import { getUserId } from "@/app/utils/auth";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import useSocket from "@/lib/socket";
import { fetchCurrentUser, CurrentUser } from "@/lib/client-user";
import { comment, Pin } from "@/lib/types";
import { pusherClient } from "@/lib/pusher";

export default function PinGrid({
  userId,
  ownerId,
  boardId,
}: {
  userId: string | undefined;
  ownerId?: string;
  boardId?: string;
}) {
  const router = useRouter();

  const [allPin, setAllPin] = useState<Pin[]>([]);

  const [hasMore, sethasMore] = useState(true);
  const [activePin, setActivePin] = useState<Pin | null>(null);
  const [commentText, setCommentText] = useState("");
  const [page, setPage] = useState(1);
  const loadingRef = useRef(false);
  const myRef = useRef(null);
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set());
  const [followLoading, setFollowLoading] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);

  const MIN_PIN_IMAGE_HEIGHT = 80;
  const MAX_PIN_IMAGE_HEIGHT = 450;

  const searchParamsHook = useSearchParams();
  const query = searchParamsHook.get("query")?.toLocaleLowerCase() || "";
  const tag = searchParamsHook.get("tag")?.toLocaleLowerCase() || "";
  const sort = searchParamsHook.get("sort") || "";
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  useEffect(() => {
    async function getuser() {
      const user = await fetchCurrentUser();
      setCurrentUser(user);
    }
    getuser();
  }, []);

  const socket = useSocket(currentUser?.id || "");

  useEffect(() => {
    const channel = pusherClient.subscribe("pin-interaction");

    channel.bind(
      "pin-like&unlike",
      (data: { pinId: string; newLikeCount: number; userId: string }) => {
        if (data.userId === getUserId()) return;

        setAllPin((curr) =>
          curr.map((p) =>
            p.id === data.pinId
              ? {
                  ...p,
                  _count: { ...p._count, likes: data.newLikeCount },
                }
              : p,
          ),
        );

        setActivePin((prev) => {
          if (!prev) return null;
          if (prev.id !== data.pinId) return prev;
          return {
            ...prev,
            _count: { ...prev._count, likes: data.newLikeCount },
            likes: prev.likes,
          };
        });
      },
    );

    channel.bind(
      "pin-like&unlikeComment",
      (data: {
        pinId: string;
        userId: string;
        commentId: string;
        comment: comment;
        currUser: boolean;
      }) => {
        if (data.userId === getUserId()) return;

        setAllPin((curr) =>
          curr.map((c) => {
            return {
              ...c,
              comments: (c.comments || []).map((prev) => {
                if (prev.id !== data.commentId) return prev;
                return {
                  ...prev,
                  likeComments: data.currUser
                    ? [{ userId: data.userId }]
                    : prev.likeComments,
                  _count: {
                    ...prev._count,
                    likeComments: data.comment._count?.likeComments ?? 0,
                  },
                };
              }),
            };
          }),
        );

        setActivePin((prev) => {
          if (!prev || prev.id !== data.pinId) return prev;
          if (!prev) return null;
          return {
            ...prev,
            comments: (prev.comments || []).map((c) => {
              if (c.id !== data.commentId) return c;
              return {
                ...c,
                likeComments: data.currUser
                  ? [{ userId: data.userId }]
                  : c.likeComments,
                _count: {
                  ...c._count,
                  likeComments: data.comment._count?.likeComments ?? 0,
                },
              };
            }),
          };
        });
      },
    );
    channel.bind(
      "pin-Comment",
      (data: {
        pinId: string;
        newLikeCount: number;
        comment: comment;
        userId: string;
      }) => {
        if (data.userId === getUserId()) return;

        setAllPin((curr) =>
          curr.map((p) =>
            p.id === data.pinId
              ? {
                  ...p,
                  comments: [data.comment, ...(p?.comments || [])],
                  _count: { ...p._count, comments: data.newLikeCount },
                }
              : p,
          ),
        );

        setActivePin((prev) => {
          if (!prev) return null;
          if (prev.id !== data.pinId) return prev;
          return {
            ...prev,
            comments: [data.comment, ...(prev.comments || [])],
            _count: {
              ...prev._count,
              comments: data.newLikeCount,
            },
          };
        });
      },
    );

    return () => {
      channel.unbind_all();
      pusherClient.unsubscribe("pin-interaction");
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setAllPin([]);
      sethasMore(true);
      loadingRef.current = true;

      try {
        const params = new URLSearchParams();
        if (userId) params.set("userId", userId);
        if (ownerId) params.set("ownerId", ownerId);
        if (boardId) params.set("boardId", boardId);
        params.set("page", "1");
        if (query) params.set("query", query);
        if (sort) params.set("sort", sort);
        if (tag) params.set("tag", tag);

        const response = await fetch(`/api/pins?${params.toString()}`);
        const dataPins = await response.json();

        if (cancelled) return;

        if (!Array.isArray(dataPins)) {
          console.error("API returned non-array:", dataPins);
          return;
        }

        if (dataPins.length === 0) {
          sethasMore(false);
        } else {
          setAllPin(dataPins);
          setPage(1);
        }
      } finally {
        if (!cancelled) loadingRef.current = false;
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId, ownerId, query, sort, tag, boardId]);

  useEffect(() => {
    if (page === 1) return;

    let cancelled = false;
    const load = async () => {
      if (loadingRef.current || !hasMore) return;
      loadingRef.current = true;

      try {
        const params = new URLSearchParams();
        if (userId) params.set("userId", userId);
        if (ownerId) params.set("ownerId", ownerId);
        if (boardId) params.set("boardId", boardId);
        params.set("page", String(page));
        if (query) params.set("query", query);
        if (sort) params.set("sort", sort);
        if (tag) params.set("tag", tag);

        const response = await fetch(`/api/pins?${params.toString()}`);
        const dataPins = await response.json();

        if (cancelled) return;

        if (!Array.isArray(dataPins)) {
          console.error("API returned non-array:", dataPins);
          return;
        }

        if (dataPins.length === 0) {
          sethasMore(false);
        } else {
          setAllPin((prev) => [...prev, ...dataPins]);
        }
      } finally {
        if (!cancelled) loadingRef.current = false;
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const handleIntersect = (entries: IntersectionObserverEntry[]) => {
    const entry = entries[0];
    if (entry.isIntersecting && !loadingRef.current && hasMore)
      setPage((prev) => prev + 1);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersect);
    if (myRef.current) observer.observe(myRef.current);
    return () => observer.disconnect();
  }, [handleIntersect]);

  useEffect(() => {
    const checkFollowStatus = async () => {
      if (!activePin?.user?.id || !userId || userId === activePin.user.id)
        return;

      try {
        const res = await fetch(
          `/api/friends/relations?targetId=${activePin.user.id}`,
        );
        if (res.ok) {
          const data = await res.json();
          if (data.isFollowing) {
            setFollowingUsers((prev) => new Set(prev).add(activePin.user!.id));
          }
        }
      } catch (err) {
        console.error("Failed to check follow status", err);
      }
    };

    checkFollowStatus();
  }, [activePin?.user?.id, userId]);

  const filterPins = allPin;

  let username = "";
  let image = "";
  if (typeof window !== "undefined") {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    username = user.username || "";
    image = user.image || "";
  }

  const handleComment = async () => {
    try {
      const response = await fetch("/api/comment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pinId: activePin?.id,
          content: commentText,
        }),
      });

      if (
        response.ok &&
        socket &&
        currentUser &&
        activePin &&
        activePin.user?.id !== currentUser.id
      ) {
        const senderData = {
          odUserId: currentUser.id,
          userName: currentUser.username || currentUser.name,
          userImage: currentUser.image || "",
          userEmail: "",
          userState: true,
        };
        socket.emit(
          "sendComment",
          activePin.user?.id,
          senderData,
          activePin.imageUrl,
          commentText,
        );
      }

      const res = await response.json();
      if (res.status === 200) {
        const newComment: comment = {
          id: res.Comment.id,
          content: commentText,
          createdAt: new Date(),
          user: {
            id: getUserId() || "",
            username: username,
            image: image,
          },
        };
        setActivePin((prev) => {
          if (!prev) return null;
          const updateComment = {
            ...prev,
            comments: [newComment, ...(prev?.comments || [])],
            _count: {
              ...prev._count,
              comments: res.allLike,
            },
          } as Pin;
          setAllPin((curr) =>
            curr.map((p) => (p.id === updateComment.id ? updateComment : p)),
          );
          return updateComment;
        });

        setCommentText("");
      }
    } catch (error) {
      console.error("error in the response '/api/comment' : ", error);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    try {
      const response = await fetch("/api/likeComment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: getUserId(),
          commentId: commentId,
          pinId: activePin?.id,
        }),
      });
      const data = await response.json();
      if (data.action === "like") {
        setActivePin((prev) => {
          if (!prev) return null;
          const updateComment = prev?.comments?.map((comm) => {
            if (comm.id == commentId) {
              return {
                ...comm,
                likeComments: [
                  ...(comm.likeComments || []),
                  { userId: getUserId() },
                ],
                _count: {
                  ...comm._count,
                  likeComments: (comm._count?.likeComments || 0) + 1,
                },
              };
            }
            return comm;
          });
          const updatePin = {
            ...prev,
            comments: updateComment,
          };
          setAllPin((tmp) =>
            tmp.map((currPin) =>
              currPin.id === updatePin.id ? updatePin : currPin,
            ),
          );
          return updatePin;
        });
      } else {
        setActivePin((prev) => {
          if (!prev) return null;
          const updateComment = prev?.comments?.map((comm) => {
            if (comm.id == commentId) {
              return {
                ...comm,
                likeComments: (comm.likeComments || []).filter(
                  (like) => like.userId !== getUserId(),
                ),
                _count: {
                  ...comm._count,
                  likeComments: Math.max(
                    0,
                    (comm._count?.likeComments || 0) - 1,
                  ),
                },
              };
            }
            return comm;
          });
          const updatePin = {
            ...prev,
            comments: updateComment,
          };
          setAllPin((tmp) =>
            tmp.map((currPin) =>
              currPin.id === updatePin.id ? updatePin : currPin,
            ),
          );
          return updatePin;
        });
      }
    } catch (err) {}
  };

  const handleLike = async () => {
    try {
      const response = await fetch("/api/like", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pinId: activePin?.id,
        }),
      });

      if (
        response.ok &&
        socket &&
        currentUser &&
        activePin &&
        activePin.user?.id !== currentUser.id
      ) {
        const senderData = {
          userId: currentUser.id,
          userName: currentUser.username || currentUser.name,
          userImage: currentUser.image || "",
          userEmail: "",
          userState: true,
        };
        socket.emit(
          "sendLike",
          activePin?.user?.id,
          senderData,
          activePin?.imageUrl,
        );
      }

      const data = await response.json();
      if (data.action === "like") {
        setActivePin((prev) => {
          if (!prev) return null;
          const updated = {
            ...prev,
            _count: {
              ...prev._count,
              likes: data.newLikeCount,
            },
            likes: [{ visitorMarked: true }],
          } as Pin;
          setAllPin((curr) =>
            curr.map((p) => (p.id === updated.id ? updated : p)),
          );
          return updated;
        });
      } else {
        setActivePin((prev) => {
          if (!prev) return null;
          const updated = {
            ...prev,
            _count: {
              ...prev._count,
              likes: data.newLikeCount,
            },
            likes: [],
          } as Pin;
          setAllPin((curr) =>
            curr.map((p) => (p.id === updated.id ? updated : p)),
          );
          return updated;
        });
      }
    } catch (error) {
      console.error("Failed to save like to PostgreSQL");
    }
  };

  const handleFollow = async (targetUserId: string) => {
    if (!userId || !targetUserId || userId === targetUserId) return;

    const isCurrentlyFollowing = followingUsers.has(targetUserId);
    const method = isCurrentlyFollowing ? "DELETE" : "POST";

    setFollowLoading(true);
    try {
      const res = await fetch("/api/friends/follow", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: targetUserId }),
      });

      if (res.ok) {
        setFollowingUsers((prev) => {
          const newSet = new Set(prev);
          if (isCurrentlyFollowing) {
            newSet.delete(targetUserId);
          } else {
            newSet.add(targetUserId);
          }
          return newSet;
        });
      }
    } catch (err) {
      console.error("Follow error", err);
    } finally {
      setFollowLoading(false);
    }
  };

  const pathName = usePathname();
  const searchPath = useSearchParams();

  const handleTags = (value: string) => {
    const param = new URLSearchParams(searchPath);
    if (value.trim()) param.set("tag", value);
    else param.delete("tag");
    window.location.href = `${pathName}?${param.toString()}`;
  };

  const handleSaveDownload = async (
    e: React.MouseEvent<HTMLElement>,
    imageUrl: string,
    title?: string | null,
  ) => {
    e.stopPropagation();

    const baseName = (title?.trim() || "pin").replace(/[\\/:*?"<>|]+/g, "_");
    let ext = "jpg";

    try {
      const parsed = new URL(imageUrl, window.location.origin);
      const match = parsed.pathname.match(/\.([a-zA-Z0-9]+)$/);
      if (match?.[1]) ext = match[1].toLowerCase();
    } catch {}

    const fileName = baseName + "." + ext;

    try {
      const res = await fetch(imageUrl);
      if (!res.ok) throw new Error("download failed");

      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const anchor = document.createElement("a");
      anchor.href = imageUrl;
      anchor.download = fileName;
      anchor.target = "_blank";
      anchor.rel = "noreferrer";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    }
  };

  return (
    <div className="relative">
      {}
      <div className="m-auto w-full max-w-[12440px] columns-[200px] gap-4">
        {filterPins.map((value) => {
          return (
            <article
              key={value.id}
              onClick={() => {
                setActivePin(value);
                setShowFullImage(false);
              }}
              className="group relative mb-4 break-inside-avoid rounded-2xl bg-gray-100 p-1 shadow-sm ring-1 ring-black/5 overflow-hidden transition-shadow duration-200 hover:shadow-md"
            >
              <div className="w-full overflow-hidden rounded-xl bg-gray-200">
                <img
                  className="w-full block object-cover"
                  style={{
                    minHeight: MIN_PIN_IMAGE_HEIGHT + "px",
                    maxHeight: MAX_PIN_IMAGE_HEIGHT + "px",
                  }}
                  src={value.imageUrl}
                  loading="lazy"
                  alt={value.title || "PinSpace Pin"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement!.style.display = "none";
                  }}
                />
              </div>

              <div className="absolute bottom-3 left-3 z-10 max-w-[60%] rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-sm">
                {(() => {
                  const pinName = (value.title || "Pin").trim();
                  return pinName.length > 5
                    ? `${pinName.slice(0, 5)}...`
                    : pinName;
                })()}
              </div>

              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-0 transition-opacity duration-300 ease-in-out group-hover:opacity-100">
                <div className="absolute left-3 top-3 pointer-events-auto">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (value.user?.id)
                        router.push(`/feed/profile/${value.user.id}`);
                    }}
                    className="flex items-center gap-2 rounded-full bg-white/90 px-1.5 py-1 text-xs font-semibold text-gray-900 shadow-sm hover:bg-[#ffe5e5]"
                  >
                    <img
                      src={value.user?.image || "/default.png"}
                      alt={value.user?.username || "Profile"}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                    <span>Profile</span>
                  </button>
                </div>

                <div className="absolute right-3 top-3 pointer-events-auto">
                  <button
                    onClick={(e) =>
                      handleSaveDownload(e, value.imageUrl, value.title)
                    }
                    className="rounded-full bg-red-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-red-600"
                  >
                    Save
                  </button>
                </div>

                <div className="absolute bottom-4 right-3 pointer-events-auto">
                  {value.link ? (
                    <a
                      href={value.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-sm hover:bg-[#ffe5e5]"
                    >
                      Visit Site
                    </a>
                  ) : (
                    <span className="pointer-events-none rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-gray-900 opacity-70">
                      Visit Site
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        {query && filterPins.length === 0 && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <p className="text-gray-500 font-medium text-lg whitespace-nowrap">
              No pins found for this search (will be reseted)
            </p>
          </div>
        )}
      </div>

      {}
      {showFullImage && activePin && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setShowFullImage(false)}
        >
          <button
            onClick={() => setShowFullImage(false)}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-[#ffe5e5] rounded-full transition-colors"
          >
            <X size={24} className="text-white" />
          </button>
          <img
            src={activePin.imageUrl}
            alt={activePin.title || "Full size image"}
            className="max-w-[95vw] max-h-[95vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {activePin && !showFullImage && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setActivePin(null);
            setShowFullImage(false);
          }}
        >
          <div
            className="flex flex-row bg-white h-[85vh] w-[65vw] max-w-5xl
                  overflow-hidden rounded-[24px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {}
            <div className="bg-black w-[55%] flex-shrink-0 flex items-center justify-center relative group/image">
              <img
                src={activePin.imageUrl}
                alt={activePin.title || "PinSpace Pin"}
                className="max-w-full max-h-full object-contain p-4 cursor-pointer"
                onClick={() => setShowFullImage(true)}
              />
              {}
              <button
                onClick={() => setShowFullImage(true)}
                className="absolute bottom-4 right-4 p-2 bg-white/90 hover:bg-[#ffe5e5]
                                         rounded-full shadow-lg opacity-0 group-hover/image:opacity-100
                                         transition-opacity duration-200"
                title="View full size"
              >
                <Maximize2 size={20} className="text-gray-700" />
              </button>
            </div>

            <div className="flex flex-col h-full flex-1 min-w-0 border-l border-gray-100 overflow-hidden">
              <div className="flex-1 p-6 flex flex-col overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between mb-5">
                  <div
                    className="flex items-center gap-3 cursor-pointer min-w-0 flex-1 hover:opacity-80 transition-opacity"
                    onClick={() => {
                      if (activePin.user?.id) {
                        window.location.href = `/feed/profile/${activePin.user.id}`;
                      }
                    }}
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-gray-100">
                      <img
                        src={activePin.user?.image || ""}
                        alt="user avatar"
                        className="w-full  object-cover"
                      />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-sm text-gray-900 truncate hover:underline">
                        {activePin.user?.username}
                      </span>
                      <p className="text-xs text-gray-400">View profile</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    {activePin.user && (
                      <button
                        onClick={() => {
                          if (!userId) {
                            alert("Please login to follow");
                            return;
                          }
                          if (!activePin.user?.id) {
                            alert("Please refresh the page");
                            return;
                          }
                          if (userId === activePin.user.id) {
                            return;
                          }
                          handleFollow(activePin.user.id);
                        }}
                        disabled={
                          followLoading || userId === activePin.user?.id
                        }
                        className={`py-2 px-5 rounded-full cursor-pointer transition-colors text-sm font-bold
                                                    ${
                                                      activePin.user?.id &&
                                                      followingUsers.has(
                                                        activePin.user.id,
                                                      )
                                                        ? "bg-green-100 hover:bg-[#ffe5e5] text-green-700"
                                                        : "bg-gray-200 hover:bg-[#ffe5e5] text-black"
                                                    }
                                                    ${userId === activePin.user?.id ? "hidden" : ""}
                                                    disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {followLoading
                          ? "..."
                          : activePin.user?.id &&
                              followingUsers.has(activePin.user.id)
                            ? "Following"
                            : "Follow"}
                      </button>
                    )}
                  </div>
                </div>

                <hr className="border-gray-100 mb-5" />

                <h1 className="text-2xl font-bold text-gray-900 mb-2 break-words leading-tight">
                  {activePin.title}
                </h1>
                <p className="max-h-[125px] text-sm text-gray-600 leading-relaxed mb-5 overflow-y-auto custom-scrollbar">
                  {activePin.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {(activePin.tags || []).map((value) => (
                    <button
                      onClick={() => handleTags(value)}
                      key={value}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-[#ffe5e5]
                                            text-gray-700 text-xs font-semibold rounded-full
                                            cursor-pointer transition-colors"
                    >
                      {value}
                    </button>
                  ))}
                </div>

                <hr className="border-gray-100" />

                <div className="flex gap-3 my-3">
                  <button
                    className="bg-gray-100 gap-1 px-5 py-2.5
                                            rounded-full hover:bg-[#ffe5e5] flex items-center cursor-pointer "
                    onClick={handleLike}
                  >
                    <Heart
                      size={18}
                      className={`transition-colors ${
                        Array.isArray(activePin.likes) &&
                        activePin.likes.length > 0
                          ? `fill-red-500 text-red-500`
                          : `text-gray-600`
                      }`}
                    />
                    <span className="font-bold text-sm text-gray-900">
                      {activePin._count?.likes || 0}
                    </span>
                  </button>
                  <button
                    className="bg-gray-100 gap-1 px-5 py-2.5
                                            rounded-full hover:bg-[#ffe5e5] flex items-center"
                  >
                    <MessageCircle size={18} className="text-gray-600" />
                    <span className="font-bold text-sm text-gray-900">
                      {activePin._count?.comments || 0}
                    </span>
                  </button>
                </div>

                <hr className="border-gray-100 " />

                <div className="flex-1  overflow-y-auto custom-scrollbar mt-3 ">
                  {activePin.comments && activePin.comments.length > 0 ? (
                    activePin.comments.map((value, index) => (
                      <div
                        key={value.id || index}
                        className="relative flex gap-3 mb-1.5 group"
                      >
                        <img
                          className="w-8 h-8 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                          src={value.user.image || "/default.png"}
                          alt="Avatar user"
                          onClick={() =>
                            router.push(`/feed/profile/${value.user.id}`)
                          }
                        />
                        <div className="flex flex-col max-w-[85%] ">
                          <div className="px-4 py-2 rounded-xl  border-gray-100 duration-200 shadow-sm hover:shadow-md transition-shadow">
                            <span
                              className="font-semibold text-sm text-gray-900 cursor-pointer hover:underline"
                              onClick={() =>
                                router.push(`/feed/profile/${value.user.id}`)
                              }
                            >
                              {value.user.username}
                            </span>
                            <p className="whitespace-pre-wrap text-sm text-gray-700 break-words">
                              {value.content}
                            </p>
                          </div>
                          <div className="flex gap-3 mt-2 ml-0.5">
                            <button
                              onClick={() => handleLikeComment(value.id)}
                              className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Heart
                                size={12}
                                className={`text-[10px] font-bold transition-colors ${
                                  value.likeComments?.some(
                                    (curr) => curr.userId === getUserId(),
                                  )
                                    ? `fill-red-500 text-red-500`
                                    : `text-gray-600`
                                }`}
                              />
                              <span className="text-[10px] font-bold text-gray-900">
                                {value._count?.likeComments}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8">
                      <MessageCircle size={32} className="text-gray-300 mb-2" />
                      <h1 className="text-gray-400 text-lg font-semibold">
                        No comments yet
                      </h1>
                      <p className="text-gray-300 text-sm">
                        Be the first to comment!
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-100 p-2 bg-white">
                <div className="relative flex item-center">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && commentText.trim().length > 0)
                        handleComment();
                    }}
                    type="text"
                    placeholder="Add a comment..."
                    className="w-full px-4 py-2.5 rounded-full border border-gray-200
                                        text-sm focus:outline-none focus:border-gray-400 bg-gray-50"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div ref={myRef}></div>
    </div>
  );
}
