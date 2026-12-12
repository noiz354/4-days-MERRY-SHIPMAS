"use client";

import { AvatarList } from "@/components/ui/AvatarList";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { useLang } from "@/lib/i18n";
import type { Member } from "@/lib/types";

/** Live Member roster: joined count and a green `Joined` pill per Member. */
export function JoinedMembersCard({
  members,
}: {
  members: readonly Member[];
}) {
  const { t } = useLang();
  const joined = members.filter((member) => member.joined).length;

  return (
    <Card aria-labelledby="members-title">
      <CardHeader>
        <div>
          <CardTitle id="members-title">{t("membersTitle")}</CardTitle>
          <p className="mt-1 text-[13px] tabular-nums text-ink-muted">
            {t("membersJoinedCount", {
              joined: String(joined),
              total: String(members.length),
            })}
          </p>
        </div>
        <AvatarList
          label={t("membersTitle")}
          items={members.map((member) => ({
            id: member.id,
            name: member.displayName,
            joined: member.joined,
          }))}
        />
      </CardHeader>
      {members.length === 0 ? (
        <p className="text-[13px] text-ink-muted">{t("membersEmpty")}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {members.map((member) => (
            <li
              key={member.id}
              className="flex min-h-11 items-center justify-between gap-3 rounded-[16px] bg-bg-canvas/70 px-3"
            >
              <span className="min-w-0 truncate text-[15px] font-medium">
                {member.displayName}
              </span>
              <StatusPill
                online={Boolean(member.joined)}
                waiting={!member.joined}
                label={member.joined ? t("joined") : t("waiting")}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
