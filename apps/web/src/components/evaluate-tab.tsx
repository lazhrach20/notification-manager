"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api";
import { datetimeLocalToIso, isoToDatetimeLocal } from "@/lib/datetime";
import {
  EVALUATE_PRESETS,
  newDemoUserId,
  type EvaluatePreset,
} from "@/lib/presets";
import { useEvaluate } from "@/lib/queries";
import {
  CHANNELS,
  NOTIFICATION_TYPE_CHANNEL,
  NOTIFICATION_TYPES,
  type EvaluateResponse,
  type NotificationType,
  type Region,
} from "@/lib/types";

const fieldSelectClass =
  "border-input bg-background flex h-8 w-full rounded-lg border px-2.5 text-sm";

type EvaluateForm = {
  userId: string;
  notificationType: string;
  channel: string;
  region: Region;
  datetimeLocal: string;
};

const DEFAULT_FORM: EvaluateForm = {
  userId: "user-seed-1",
  notificationType: "marketing_sms",
  channel: "sms",
  region: "EU",
  datetimeLocal: isoToDatetimeLocal("2026-05-21T12:00:00Z"),
};

function showApiError(error: unknown) {
  if (error instanceof ApiError) {
    toast.error(error.message);
  } else if (error instanceof Error) {
    toast.error(error.message);
  } else {
    toast.error("Request failed");
  }
}

export function EvaluateTab() {
  const [result, setResult] = useState<EvaluateResponse | null>(null);
  const [activePreset, setActivePreset] = useState<EvaluatePreset | null>(null);
  const [rawOpen, setRawOpen] = useState(false);

  const evaluateMutation = useEvaluate();
  const form = useForm<EvaluateForm>({ defaultValues: DEFAULT_FORM });

  const applyPreset = (preset: EvaluatePreset) => {
    setActivePreset(preset);
    const userId = preset.freshUserId
      ? newDemoUserId("demo-t1")
      : (preset.values.userId ?? "user-seed-1");

    const next: EvaluateForm = {
      userId,
      notificationType: preset.values.notificationType,
      channel: preset.values.channel,
      region: preset.values.region as Region,
      datetimeLocal: isoToDatetimeLocal(preset.values.datetime),
    };
    form.reset(next);
    setResult(null);
    toast.info(preset.setupHint, { duration: 5000 });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setResult(null);
    try {
      const datetime = datetimeLocalToIso(values.datetimeLocal);
      const res = await evaluateMutation.mutateAsync({
        userId: values.userId.trim(),
        notificationType: values.notificationType.trim(),
        channel: values.channel.trim(),
        region: values.region,
        datetime,
      });
      setResult(res);
    } catch (e) {
      showApiError(e);
    }
  });

  return (
    <div className="space-y-4">
      <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">
        <CardContent className="pt-4 text-sm">
          Пользователь должен существовать (создаётся через вкладку «Настройки» →
          «Загрузить»). Иначе evaluate вернёт 404.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Пресеты сценариев</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {EVALUATE_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                variant={activePreset?.id === preset.id ? "default" : "outline"}
                size="sm"
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
          {activePreset && (
            <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-300">
              <span className="font-semibold text-green-700 dark:text-green-400">
                Ожидание:
              </span>{" "}
              {activePreset.expectedHint}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Evaluate</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="ev-userId">userId</Label>
              <Input id="ev-userId" {...form.register("userId", { required: true })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ev-nt">notificationType</Label>
              <select
                id="ev-nt"
                className={fieldSelectClass}
                {...form.register("notificationType", {
                  required: true,
                  onChange: (e) => {
                    const nt = e.target.value as NotificationType;
                    if (nt in NOTIFICATION_TYPE_CHANNEL) {
                      form.setValue(
                        "channel",
                        NOTIFICATION_TYPE_CHANNEL[nt],
                      );
                    }
                  },
                })}
              >
                {NOTIFICATION_TYPES.map((nt) => (
                  <option key={nt} value={nt}>
                    {nt}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ev-ch">channel</Label>
              <select
                id="ev-ch"
                className={fieldSelectClass}
                {...form.register("channel", { required: true })}
              >
                {CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ev-region">region</Label>
              <select
                id="ev-region"
                className={fieldSelectClass}
                {...form.register("region")}
              >
                <option value="EU">EU</option>
                <option value="US">US</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ev-dt">datetime (local → UTC ISO)</Label>
              <Input
                id="ev-dt"
                type="datetime-local"
                {...form.register("datetimeLocal", { required: true })}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={evaluateMutation.isPending}>
                Проверить
              </Button>
            </div>
          </form>

          {result && (
            <div className="space-y-3 border-t pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">Результат:</span>
                <DecisionBadge decision={result.decision} />
                <span className="text-muted-foreground font-mono text-sm">
                  {result.reason}
                </span>
              </div>

              <div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setRawOpen((open) => !open)}
                >
                  {rawOpen ? "Скрыть" : "Показать"} raw JSON
                </Button>
                {rawOpen && (
                  <pre className="bg-muted mt-2 overflow-x-auto rounded-lg p-3 text-xs">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DecisionBadge({ decision }: { decision: string }) {
  if (decision === "allow") {
    return (
      <Badge className="border-green-600 bg-green-600 text-white hover:bg-green-600">
        allow
      </Badge>
    );
  }
  return <Badge variant="destructive">deny</Badge>;
}
