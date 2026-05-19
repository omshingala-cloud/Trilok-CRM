import { useState, memo } from "react";
import { Bell } from "lucide-react";
import { T } from "../../theme.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS } from "../../constants.js";

const FollowButton = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [follows, setFollows] = useState(() => lsGet(LS_KEYS.follows, {}));
  const key = `${entityType}_${entityId}`;
  const followers = follows[key] || [];
  const isFollowing = followers.includes(currentUser.username);
  const toggle = () => {
    const next = isFollowing ? followers.filter(f => f !== currentUser.username) : [...followers, currentUser.username];
    const updated = { ...follows, [key]: next };
    setFollows(updated); lsSet(LS_KEYS.follows, updated);
  };
  return (
    <button onClick={toggle} title={isFollowing ? "Unfollow — stop notifications" : "Follow — get change notifications"} style={{ display: "flex", alignItems: "center", gap: 4, background: isFollowing ? `${T.accent}15` : T.surface, border: `1px solid ${isFollowing ? T.accent + "40" : T.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: isFollowing ? T.accent : T.muted, fontSize: 11, fontWeight: 600, fontFamily: "inherit" }}>
      <Bell size={12} /> {isFollowing ? "Following" : "Follow"} {followers.length > 0 && <span style={{ background: `${T.accent}20`, borderRadius: 8, padding: "0 5px", fontSize: 9 }}>{followers.length}</span>}
    </button>
  );
});

export default FollowButton;
