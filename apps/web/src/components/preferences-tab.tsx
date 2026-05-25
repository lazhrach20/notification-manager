"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ApiError } from "@/lib/api";
import { usePreferences, useUpdatePreferences } from "@/lib/queries";
import type { EffectiveChannelPreference } from "@/lib/types";
import {
  quietHoursFromResponse,
  quietHoursToPostCommand,
} from "@/lib/types";

const PRESET_USERS = ["user-seed-1", "user-seed-2"] as const;

type QuietHoursForm = {
  start: string;
  end: string;
  timezone: string;
};

function prefKey(p: { notificationType: string; channel: string }) {
  return `${p.notificationType}:${p.channel}`;
}

function showApiError(error: unknown) {
  if (error instanceof ApiError) {
    toast.error(error.message);
  } else if (error instanceof Error) {
    toast.error(error.message);
  } else {
    toast.error("Request failed");
  }
}

export function PreferencesTab() {
  const [userIdInput, setUserIdInput] = useState("user-seed-1");
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [channelEdits, setChannelEdits] = useState<Record<string, boolean>>(
    {},
  );

  const {
    data,
    isLoading,
    isFetching,
    refetch,
    error: loadError,
  } = usePreferences(activeUserId ?? "", activeUserId !== null);

  const updateMutation = useUpdatePreferences(activeUserId ?? "");

  const quietForm = useForm<QuietHoursForm>({
    defaultValues: { start: "22:00", end: "08:00", timezone: "Europe/Berlin" },
  });

  useEffect(() => {
    if (loadError) {
      showApiError(loadError);
    }
  }, [loadError]);

  useEffect(() => {
    if (!data) return;
    const edits: Record<string, boolean> = {};
    for (const p of data.preferences) {
      edits[prefKey(p)] = p.enabled;
    }
    setChannelEdits(edits);

    const qh = quietHoursFromResponse(data.quietHours);
    if (qh) {
      quietForm.reset(qh);
    } else {
      quietForm.reset({
        start: "22:00",
        end: "08:00",
        timezone: "Europe/Berlin",
      });
    }
  }, [data, quietForm]);

  const loading = isLoading || isFetching || updateMutation.isPending;

  const channelDirty = useMemo(() => {
    if (!data) return false;
    return data.preferences.some(
      (p) => channelEdits[prefKey(p)] !== p.enabled,
    );
  }, [data, channelEdits]);

  const handleLoad = () => {
    const id = userIdInput.trim();
    if (!id) {
      toast.error("Введите userId");
      return;
    }
    setActiveUserId(id);
  };

  const handleApplyChannels = async () => {
    if (!data || !activeUserId) return;
    const commands = data.preferences
      .filter((p) => channelEdits[prefKey(p)] !== p.enabled)
      .map((p) => ({
        op: "set_channel" as const,
        notificationType: p.notificationType,
        channel: p.channel,
        enabled: channelEdits[prefKey(p)],
      }));

    if (commands.length === 0) {
      toast.info("Нет изменений каналов");
      return;
    }

    try {
      await updateMutation.mutateAsync({ commands });
      toast.success("Каналы обновлены");
    } catch (e) {
      showApiError(e);
    }
  };

  const handleSaveQuietHours = quietForm.handleSubmit(async (values) => {
    if (!activeUserId) return;
    try {
      await updateMutation.mutateAsync({
        commands: [quietHoursToPostCommand(values.start, values.end, values.timezone)],
      });
      toast.success("Quiet hours сохранены");
    } catch (e) {
      showApiError(e);
    }
  });

  const handleIdempotency = async () => {
    if (!activeUserId) {
      toast.error("Сначала загрузите пользователя");
      return;
    }
    const payload = {
      commands: [
        {
          op: "set_channel" as const,
          notificationType: "marketing_email",
          channel: "email",
          enabled: false,
        },
      ],
    };
    try {
      await updateMutation.mutateAsync(payload);
      await updateMutation.mutateAsync(payload);
      await refetch();
      toast.success("Двойной POST выполнен — проверьте стабильность GET");
    } catch (e) {
      showApiError(e);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Настройки пользователя</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[200px] flex-1 space-y-1">
              <Label htmlFor="userId">userId</Label>
              <Input
                id="userId"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                placeholder="user-seed-1"
              />
            </div>
            <Button type="button" onClick={handleLoad} disabled={loading}>
              Загрузить
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_USERS.map((id) => (
              <Button
                key={id}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setUserIdInput(id)}
              >
                {id}
              </Button>
            ))}
          </div>

          {!activeUserId && (
            <p className="text-muted-foreground text-sm">
              Введите userId и нажмите «Загрузить».
            </p>
          )}

          {activeUserId && isLoading && (
            <p className="text-muted-foreground text-sm">Загрузка…</p>
          )}

          {data && (
            <>
              <PreferencesTable
                preferences={data.preferences}
                channelEdits={channelEdits}
                onToggle={(p, enabled) =>
                  setChannelEdits((prev) => ({
                    ...prev,
                    [prefKey(p)]: enabled,
                  }))
                }
              />

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleApplyChannels}
                  disabled={loading || !channelDirty}
                >
                  Применить каналы
                </Button>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Quiet hours</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.quietHours ? (
                    <p className="text-muted-foreground text-sm">
                      Текущие: {data.quietHours.startTime}–
                      {data.quietHours.endTime} ({data.quietHours.timezone})
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      Не задано
                    </p>
                  )}
                  <form
                    onSubmit={handleSaveQuietHours}
                    className="grid gap-3 sm:grid-cols-3"
                  >
                    <div className="space-y-1">
                      <Label htmlFor="qh-start">start</Label>
                      <Input
                        id="qh-start"
                        {...quietForm.register("start", { required: true })}
                        placeholder="22:00"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="qh-end">end</Label>
                      <Input
                        id="qh-end"
                        {...quietForm.register("end", { required: true })}
                        placeholder="08:00"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="qh-tz">timezone</Label>
                      <Input
                        id="qh-tz"
                        {...quietForm.register("timezone", { required: true })}
                        placeholder="Europe/Berlin"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Button type="submit" disabled={loading}>
                        Сохранить quiet hours
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <div className="border-t pt-4">
                <p className="mb-2 text-sm font-medium">Идемпотентность (T5)</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleIdempotency}
                  disabled={loading}
                >
                  Отключить marketing_email дважды
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PreferencesTable({
  preferences,
  channelEdits,
  onToggle,
}: {
  preferences: EffectiveChannelPreference[];
  channelEdits: Record<string, boolean>;
  onToggle: (p: EffectiveChannelPreference, enabled: boolean) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left">
            <th className="p-2 font-medium">notificationType</th>
            <th className="p-2 font-medium">channel</th>
            <th className="p-2 font-medium">enabled</th>
            <th className="p-2 font-medium">usesDefault</th>
          </tr>
        </thead>
        <tbody>
          {preferences.map((p) => {
            const key = prefKey(p);
            const enabled = channelEdits[key] ?? p.enabled;
            return (
              <tr key={key} className="border-b last:border-0">
                <td className="p-2 font-mono text-xs">{p.notificationType}</td>
                <td className="p-2">{p.channel}</td>
                <td className="p-2">
                  <Switch
                    checked={enabled}
                    onCheckedChange={(checked) => onToggle(p, checked)}
                    aria-label={`${p.notificationType} ${p.channel}`}
                  />
                </td>
                <td className="p-2">
                  {p.usesDefault ? (
                    <Badge variant="secondary">default</Badge>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
