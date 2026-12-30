import { useSearchParams } from 'react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AccountSettings } from '@/features/account/AccountSettings';
import { AppearanceSettings } from '@/features/theme/AppearanceSettings';
import { WorkshopSettings } from '@/features/workshop/WorkshopSettings';

const TABS = [
  { value: 'workshop', label: 'Workshop', content: <WorkshopSettings /> },
  { value: 'appearance', label: 'Appearance', content: <AppearanceSettings /> },
  { value: 'account', label: 'Account', content: <AccountSettings /> },
];

export function SettingsPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab = TABS.some((item) => item.value === requested) ? requested! : 'workshop';

  return (
    <div className="grid max-w-3xl gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Workshop profile, appearance and your account.</p>
      </header>
      <Tabs value={tab} onValueChange={(value) => setParams({ tab: value }, { replace: true })}>
        <TabsList>
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((item) => (
          <TabsContent key={item.value} value={item.value} className="mt-4">{item.content}</TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
