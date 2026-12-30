import { ArrowLeft, Printer } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ErrorState, FullScreenLoader } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { useInspectionTemplate, useJobCard } from '@/features/job-cards/api';
import { FUEL_LEVEL_LABELS, INSPECTION_RESULTS, JOB_STATUS, type InspectionResult } from '@/features/job-cards/types';
import { formatOdometer, FUEL_LABELS, vehicleTitle } from '@/features/vehicles/types';
import { useWorkshop } from '@/features/workshop/api';
import { formatDate, formatDateTime } from '@/lib/format';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-4">
      <h2 className="mb-1.5 break-after-avoid border-b border-black/60 pb-0.5 text-[11px] font-bold tracking-widest uppercase">{title}</h2>
      {children}
    </section>
  );
}

function Pairs({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-0.5">
      {items.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2">
          <dt className="text-black/60">{label}</dt>
          <dd className="font-medium break-words">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Printed as a paper document: black on white in either theme, without the app around it. */
export function JobCardPrintPage() {
  const { id = '' } = useParams();
  const query = useJobCard(id);
  const workshop = useWorkshop();
  const template = useInspectionTemplate(query.data?.vehicle.category);
  const job = query.data;

  // The browser proposes the document title as the PDF file name.
  useEffect(() => {
    if (!job) return;
    const previous = document.title;
    document.title = `${job.jobCardNumber} ${job.vehicle.registrationNumber}`;
    return () => void (document.title = previous);
  }, [job]);

  const error = query.error ?? workshop.error ?? template.error;
  if (!job || !workshop.data || !template.data) return error ? <ErrorState error={error} /> : <FullScreenLoader />;

  const shop = workshop.data;
  const { customer, vehicle } = job;
  const results = new Map(job.inspections.map((i) => [`${i.category}|${i.itemName}`, i]));

  return (
    <div className="min-h-svh bg-muted px-3 py-6 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] justify-between gap-2 print:hidden">
        <Button asChild variant="outline"><Link to={`/job-cards/${job.id}`}><ArrowLeft /> Back to job card</Link></Button>
        <Button onClick={() => window.print()}><Printer /> Print</Button>
      </div>

      <article className="mx-auto max-w-[210mm] overflow-x-auto bg-white p-[12mm] text-[11.5px] leading-snug text-black shadow-card print:max-w-none print:overflow-visible print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6 border-b-2 border-black pb-3">
          <div>
            <h1 className="text-xl font-bold">{shop.name}</h1>
            <p>{[shop.address, shop.city, shop.state, shop.pincode].filter(Boolean).join(', ')}</p>
            <p>{[shop.phone, shop.email].filter(Boolean).join(' · ')}</p>
            {shop.gstNumber && <p>GSTIN {shop.gstNumber}</p>}
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold tracking-[0.25em] uppercase">Job card</p>
            <p className="text-2xl font-bold">{job.jobCardNumber}</p>
            <p>{formatDateTime(job.createdAt)}</p>
            <p>Status: {JOB_STATUS[job.status].label}</p>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-6">
          <Block title="Customer">
            <Pairs items={[['Name', customer.name], ['Phone', customer.phone], ['Email', customer.email], ['Address', [customer.address, customer.city, customer.state, customer.pincode].filter(Boolean).join(', ')], ['GSTIN', customer.gstNumber]]} />
          </Block>
          <Block title="Vehicle">
            <Pairs
              items={[
                ['Registration', vehicle.registrationNumber],
                ['Model', [vehicleTitle(vehicle), vehicle.variant].filter(Boolean).join(' ')],
                ['Fuel type', vehicle.fuelType && FUEL_LABELS[vehicle.fuelType]],
                ['Odometer', formatOdometer(job.odometerReading)],
                ['Fuel level', job.fuelLevel && FUEL_LEVEL_LABELS[job.fuelLevel]],
                ['Delivery due', job.expectedDeliveryAt && formatDateTime(job.expectedDeliveryAt)],
              ]}
            />
          </Block>
        </div>

        {job.vehicleCondition && <Block title="Vehicle condition"><p className="whitespace-pre-line">{job.vehicleCondition}</p></Block>}

        <Block title="Customer complaints">
          {job.complaints.length === 0 ? (
            <p>None recorded.</p>
          ) : (
            <ol className="list-decimal pl-5">
              {job.complaints.map((c) => <li key={c.id} className="break-inside-avoid">{c.description}{c.notes && <span className="text-black/60"> ({c.notes})</span>}</li>)}
            </ol>
          )}
        </Block>

        <Block title="Inspection checklist">
          {template.data.map((section) => (
            <table key={section.category} className="mb-2 w-full break-inside-avoid border-collapse [&_td]:border [&_td]:border-black/30 [&_td]:px-1.5 [&_td]:py-0.5 [&_th]:border [&_th]:border-black/30 [&_th]:px-1.5 [&_th]:py-0.5">
              <thead>
                <tr className="bg-black/5 text-left">
                  <th className="w-[30%]">{section.label}</th>
                  {(Object.keys(INSPECTION_RESULTS) as InspectionResult[]).map((r) => <th key={r} className="w-[11%] text-center text-[10px]">{INSPECTION_RESULTS[r].label}</th>)}
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {section.items.map((item) => {
                  const entry = results.get(`${section.category}|${item}`);
                  return (
                    <tr key={item}>
                      <td>{item}</td>
                      {Object.keys(INSPECTION_RESULTS).map((r) => <td key={r} className="text-center font-bold">{entry?.result === r ? '✓' : ''}</td>)}
                      <td>{entry?.remarks}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ))}
          {job.inspectionNotes && <p className="whitespace-pre-line">{job.inspectionNotes}</p>}
        </Block>

        <Block title="Items received with the vehicle">
          <p>{job.accessories.map((a) => (a.notes ? `${a.accessoryName} (${a.notes})` : a.accessoryName)).join(', ') || 'None recorded.'}</p>
        </Block>

        <Block title="Job notes">
          <p className="min-h-12 whitespace-pre-line">{job.customerNotes}</p>
        </Block>

        <section className="mt-6 break-inside-avoid">
          <p>I confirm the details above and authorise the workshop to inspect and service my vehicle.</p>
          <div className="mt-12 grid grid-cols-2 gap-16">
            <p className="border-t border-black pt-1">Customer signature and date</p>
            <p className="border-t border-black pt-1">For {shop.name}{job.advisor && ` (${job.advisor.name})`}</p>
          </div>
          <p className="mt-3 text-[10px] text-black/50">Printed {formatDate(new Date().toISOString())}</p>
        </section>
      </article>
    </div>
  );
}
