"use client";

import { useState } from "react";
import type { IgProfile } from "@/lib/ig-profile";

export default function ProfileAvatar({ profile, size = "h-16 w-16" }: { profile: IgProfile; size?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`${size} shrink-0 rounded-full bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#a855f7] p-[2px]`}>
      {profile.photo && !failed ? (
        <img
          src={profile.photo}
          alt=""
          onError={() => setFailed(true)}
          className="h-full w-full rounded-full border-2 border-[#120e1c] object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-full border-2 border-[#120e1c] bg-[#2a2236] text-lg font-bold text-white">
          {(profile.fullName || profile.username || "?").charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
