import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ReferenceTab() {
  return (
    <div className="space-y-4 text-sm">
      <Card>
        <CardHeader>
          <CardTitle>Seed defaults</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-inside list-disc space-y-1 text-muted-foreground">
            <li>
              <code className="text-foreground">transactional_email</code> / email —{" "}
              <strong>on</strong>
            </li>
            <li>
              <code className="text-foreground">marketing_email</code> / email —{" "}
              <strong>off</strong>
            </li>
            <li>
              <code className="text-foreground">marketing_sms</code> / sms —{" "}
              <strong>on</strong>
            </li>
            <li>
              <code className="text-foreground">marketing_push</code> / push —{" "}
              <strong>on</strong>
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Global policy (seed)</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">
          <p>
            <code className="text-foreground">marketing_sms</code> + channel{" "}
            <code className="text-foreground">sms</code> + region{" "}
            <code className="text-foreground">EU</code> →{" "}
            <strong className="text-foreground">DENY</strong> (
            <code>blocked_by_global_policy</code>)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Evaluate precedence</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-inside list-decimal space-y-2 text-muted-foreground">
            <li>
              Global policy <strong>DENY</strong> for (notificationType, channel,
              region) → <code>blocked_by_global_policy</code>
            </li>
            <li>
              User override <strong>off</strong> →{" "}
              <code>blocked_by_user_preference</code>
            </li>
            <li>
              Default <strong>off</strong> (no user override) →{" "}
              <code>blocked_by_default</code>
            </li>
            <li>
              Quiet hours for non-<code>transactional_*</code> →{" "}
              <code>blocked_by_quiet_hours</code>
            </li>
            <li>
              Otherwise → <code>allow</code> / <code>allowed</code>
            </li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Особые правила</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-muted-foreground">
          <p>
            <strong className="text-foreground">Transactional:</strong> типы с
            префиксом <code>transactional_</code> не блокируются quiet hours.
          </p>
          <p>
            <strong className="text-foreground">Overnight quiet hours:</strong> если{" "}
            <code>start &gt; end</code> (например 22:00–08:00), окно переходит через
            полночь.
          </p>
          <p>
            <strong className="text-foreground">Evaluate:</strong> пользователь должен
            существовать (создаётся через GET/POST preferences); иначе HTTP 404.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sample users (seed)</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">
          <ul className="list-inside list-disc">
            <li>
              <code className="text-foreground">user-seed-1</code>
            </li>
            <li>
              <code className="text-foreground">user-seed-2</code>
            </li>
          </ul>
          <p className="mt-2">
            Без overrides и quiet hours — только дефолты из seed.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
