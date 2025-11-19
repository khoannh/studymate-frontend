import React, { useEffect, useState, useRef, useCallback } from 'react';
import { getMyRooms } from '../services/rooms';
import '../styles/roomsidebar.css';

const PAGE_SIZE = 9;

const MyRoomSidebar = ({ onSelectRoom }) => {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeRoom, setActiveRoom] = useState(null);
  const [search, setSearch] = useState('');

  const fetchingRef = useRef(false);
  const observer = useRef(null);

  // 🔹 Fetch rooms theo trang
  const fetchRooms = useCallback(
    async (targetPage) => {
      if (fetchingRef.current || !hasMore) return;
      fetchingRef.current = true;
      setLoading(true);
      try {
        const response = await getMyRooms({ page: targetPage, size: PAGE_SIZE });
        const newRooms = response?.result?.content ?? [];

        setRooms((prev) => {
          const existingIds = new Set(prev.map((r) => r.roomID));
          const filtered = newRooms.filter((r) => !existingIds.has(r.roomID));
          return [...prev, ...filtered];
        });

        setHasMore(newRooms.length === PAGE_SIZE);
      } catch (err) {
        console.error('Error fetching rooms:', err);
      } finally {
        fetchingRef.current = false;
        setLoading(false);
      }
    },
    [hasMore]
  );

  useEffect(() => {
    fetchRooms(page);
  }, [page, fetchRooms]);

  // 🔹 Tìm kiếm phòng
  useEffect(() => {
    if (search.trim() === '') {
      setFilteredRooms(rooms);
    } else {
      const lower = search.toLowerCase();
      setFilteredRooms(rooms.filter(r => r.roomName.toLowerCase().includes(lower)));
    }
  }, [rooms, search]);

  // 🔹 Infinite scroll
  const lastItemRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && hasMore && !fetchingRef.current) {
          setPage((p) => p + 1);
        }
      }, {
        root: document.querySelector('.room-list'),
        rootMargin: '0px',
        threshold: 0.6,
      });

      if (node) observer.current.observe(node);
    },
    [hasMore, loading]
  );

  useEffect(() => {
    setRooms([]);
    setPage(0);
    setHasMore(true);
  }, []);

  return (
    <aside className="room-sidebar">
      <div className="sidebar-header">
        <h6 className="fw-bold text-uppercase text-secondary mb-2">Phòng của bạn</h6>
        <input
          type="text"
          placeholder="Tìm phòng..."
          className="room-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="room-list">
        {filteredRooms.length === 0 && !loading ? (
          <div className="text-center text-muted fst-italic mt-4">
            No rooms found.
          </div>
        ) : (
          filteredRooms.map((room, idx) => {
            const isLast = idx === filteredRooms.length - 1;
            return (
              <div
                key={room.roomID}
                ref={isLast ? lastItemRef : null}
                className={`room-item ${activeRoom === room.roomID ? 'active' : ''}`}
                onClick={() => {
                  setActiveRoom(room.roomID);
                  // ✅ Truyền roomID thay vì toàn bộ object
                  onSelectRoom?.(room.roomID);
                }}
                title={room.roomName}
              >
                <span className="room-name text-truncate">{room.roomName}</span>
              </div>
            );
          })
        )}

        {loading && (
          <div className="loading-indicator">
            <div className="spinner-border spinner-border-sm me-2" role="status"></div>
            Loading...
          </div>
        )}
      </div>
    </aside>
  );
};

export default MyRoomSidebar;
