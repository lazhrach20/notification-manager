import { EvaluateTab } from "@/components/evaluate-tab";
import { PreferencesTab } from "@/components/preferences-tab";
import { ReferenceTab } from "@/components/reference-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Notification Preferences
        </h1>
        <p className="text-muted-foreground text-sm">
          Demo UI · API{" "}
          {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api"}
        </p>
      </header>

      <Tabs defaultValue="preferences" className="w-full">
        <TabsList>
          <TabsTrigger value="preferences">Настройки</TabsTrigger>
          <TabsTrigger value="evaluate">Evaluate</TabsTrigger>
          <TabsTrigger value="reference">Справка</TabsTrigger>
        </TabsList>
        <TabsContent value="preferences" forceMount className="data-[state=inactive]:hidden">
          <PreferencesTab />
        </TabsContent>
        <TabsContent value="evaluate" forceMount className="data-[state=inactive]:hidden">
          <EvaluateTab />
        </TabsContent>
        <TabsContent value="reference" forceMount className="data-[state=inactive]:hidden">
          <ReferenceTab />
        </TabsContent>
      </Tabs>
    </main>
  );
}
