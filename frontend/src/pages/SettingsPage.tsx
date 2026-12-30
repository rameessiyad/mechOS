import { Building2, Palette, UserRound } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AccountSettings } from '@/features/account/AccountSettings';
import { AppearanceSettings } from '@/features/theme/AppearanceSettings';
import { WorkshopSettings } from '@/features/workshop/WorkshopSettings';
import { useIsMobile } from '@/hooks/use-mobile';

const SECTIONS = [
  { value: 'workshop', label: 'Workshop Profile', icon: Building2, content: <WorkshopSettings /> },
  { value: 'account', label: 'Account Settings', icon: UserRound, content: <AccountSettings /> },
  { value: 'appearance', label: 'Appearance', icon: Palette, content: <AppearanceSettings /> },
];

export function SettingsPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab = SECTIONS.some((item) => item.value === requested) ? requested! : 'workshop';
  // Side navigation from tablet width up; a scrolling row on phones.
  const isMobile = useIsMobile();

  return (
    <div className="grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Workshop profile, your account and appearance.</p>
      </header>
      <Tabs
        orientation={isMobile ? 'horizontal' : 'vertical'}
        value={tab}
        onValueChange={(value) => setParams({ tab: value }, { replace: true })}
        className="gap-6"
      >
        <TabsList variant="line" className="max-w-full justify-start overflow-x-auto md:w-52 md:items-stretch">
          {SECTIONS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value} className="flex-none gap-2 px-3 md:h-10 data-[state=active]:[&>svg]:text-highlight">
              <Icon />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {SECTIONS.map((item) => (
          <TabsContent key={item.value} value={item.value} className="min-w-0">{item.content}</TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
