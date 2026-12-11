import { useState, type ReactNode } from 'react';
import { Activity, Compass, Fuel, Gauge, MapPin } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle, AlertDialog, AlertDialogActions, Accordion, AccordionContent, AccordionItem, AccordionTrigger,
  Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Command, Dialog, DialogDescription,
  DialogHeader, DialogTitle, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Drawer, DrawerContent,
  Input, Label, Popover, PopoverContent, PopoverTrigger, RadioGroup, RadioGroupItem, ScrollArea, Select, Separator, Sheet,
  SheetContent, Skeleton, Slider, Switch, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Tabs, TabsContent,
  TabsList, TabsTrigger, Textarea, Tooltip, ToastProvider, useToast } from '../../components/ui';
import { ChartPanel, EmptyState, ErrorState, InputWithSuffix, LoadingState, MetricCard, ResultCard, StatGrid } from '../../components/application';
import { CalculatorLayout, ContentLayout, DashboardLayout, ExplorerLayout, UtilityLayout, WorkspaceLayout } from '../../layouts/standard-layouts';
import PreferenceControls from './PreferenceControls';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="console-panel playground-section" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>;
}

function ChartExample() {
  return <ChartPanel title="Weekly energy use" description="Example measurements across five days." summary="Energy use rose from 18 units on Monday to 31 units on Friday. The table keeps each value available without relying on the chart alone.">
    <div className="playground-chart-wrap">
    <svg className="playground-chart" viewBox="0 0 640 240" role="img" aria-labelledby="playground-chart-title playground-chart-description">
      <title id="playground-chart-title">Example weekly energy use</title>
      <desc id="playground-chart-description">A line chart rising from 18 to 31 units over five days, with a text table below.</desc>
      {[40, 85, 130, 175, 220].map(y => <line key={y} x1="48" x2="620" y1={y} y2={y} className="playground-chart-grid" />)}
      <polyline points="56,183 194,151 332,160 470,100 608,58" className="playground-chart-line" />
      {[[56, 183], [194, 151], [332, 160], [470, 100], [608, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" className="playground-chart-point" />)}
      <text x="56" y="236">Mon</text><text x="194" y="236">Tue</text><text x="332" y="236">Wed</text><text x="470" y="236">Thu</text><text x="608" y="236">Fri</text>
    </svg>
    <div className="table-scroll"><table><caption className="visually-hidden">Weekly energy values</caption><thead><tr><th scope="col">Day</th><th scope="col">Monday</th><th scope="col">Tuesday</th><th scope="col">Wednesday</th><th scope="col">Thursday</th><th scope="col">Friday</th></tr></thead><tbody><tr><th scope="row">Units</th><td>18</td><td>23</td><td>22</td><td>28</td><td>31</td></tr></tbody></table></div>
    </div>
  </ChartPanel>;
}

function PlaygroundContent() {
  const toast = useToast();
  const [enabled, setEnabled] = useState(true);
  const [level, setLevel] = useState('62');
  const [email, setEmail] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCommand, setSelectedCommand] = useState('No command selected');

  return <div className="playground">
    <PreferenceControls />

    <Section id="colour-heading" title="Semantic colours">
      <div className="colour-grid">{['background', 'card', 'popover', 'border', 'input', 'foreground', 'muted-foreground', 'primary', 'accent', 'secondary', 'success', 'warning', 'destructive', 'information', 'chart-1', 'chart-2'].map(name =>
        <div className="colour-example" key={name}><span className="colour-swatch" style={{ background: `var(--${name})` }} /><code>{name}</code></div>)}</div>
    </Section>

    <Section id="type-heading" title="Typography and spacing">
      <p className="playground-title">Page heading</p><h3>Panel heading</h3><p>Body text and helpful descriptions use the shared sans-serif stack.</p>
      <p className="hint">Secondary information and technical metadata remain readable in both themes.</p><p className="playground-value">£39,520.00</p>
      <figure className="playground-spacing"><figcaption className="visually-hidden">4 pixel spacing scale</figcaption>{[1, 2, 3, 4, 5, 6, 8, 12, 16].map(value => <div key={value}><span style={{ width: `var(--space-${value})` }} /><code>space-{value}</code></div>)}</figure>
    </Section>

    <Section id="icon-heading" title="Lucide icons">
      <div className="playground-icons"><span><Gauge aria-hidden="true" /> Gauge</span><span><Fuel aria-hidden="true" /> Fuel</span><span><Compass aria-hidden="true" /> Compass</span><span><MapPin aria-hidden="true" /> Map pin</span><span><Activity aria-hidden="true" /> Activity</span></div>
    </Section>

    <Section id="buttons-heading" title="Buttons and states">
      <div className="playground-row"><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button><Button variant="destructive">Destructive</Button><Button href="#type-heading" variant="link">Link</Button><Button disabled>Disabled</Button><Button loading>Loading</Button></div>
      <p className="hint">Use Tab to inspect the visible focus state. Use primary for the main action, outline or secondary for supporting actions, and destructive only when an action removes data.</p>
      <details className="playground-code-example"><summary>Button usage</summary><pre><code>{'<Button>Save changes</Button>\n<Button variant="outline">Cancel</Button>\n<Button loading>Saving</Button>\n<Button href="/apps/">Back to apps</Button>'}</code></pre></details>
    </Section>

    <Section id="forms-heading" title="Inputs, validation and selectors">
      <div className="playground-form-grid">
        <div><Label htmlFor="playground-name">Name</Label><Input id="playground-name" placeholder="Enter a value" /></div>
        <div><Label htmlFor="playground-email">Email with validation</Label><Input id="playground-email" type="email" value={email} invalid={email.length > 0 && !email.includes('@')} aria-describedby="playground-email-help" onChange={event => setEmail(event.currentTarget.value)} /><p id="playground-email-help" className={email.length > 0 && !email.includes('@') ? 'field-error' : 'hint'} role={email.length > 0 && !email.includes('@') ? 'alert' : undefined}>{email.length > 0 && !email.includes('@') ? 'Enter a valid email address including @.' : 'Enter an address that includes @.'}</p></div>
        <div><Label htmlFor="playground-select">Select</Label><Select id="playground-select" defaultValue="engineering"><option value="engineering">Engineering</option><option value="finance">Finance</option><option value="transport">Transport</option></Select></div>
        <InputWithSuffix id="playground-units" label="Input with unit" type="number" defaultValue="12" suffix="km/h" />
        <div><Label htmlFor="playground-message">Textarea</Label><Textarea id="playground-message" placeholder="Add a note" /></div>
      </div>
      <div className="playground-control-row"><Label><Checkbox defaultChecked /> Checkbox example</Label>
        <RadioGroup aria-label="Example radio group" name="playground-radio" defaultValue="daily" className="playground-radio-row">
          <Label><RadioGroupItem value="daily" /> Daily</Label><Label><RadioGroupItem value="weekly" /> Weekly</Label>
        </RadioGroup>
        <Label className="playground-switch-label">Live updates <Switch checked={enabled} onCheckedChange={setEnabled} /></Label>
        <div className="playground-range"><Label htmlFor="playground-range">Threshold: {level}%</Label><Slider id="playground-range" min="0" max="100" value={level} onChange={event => setLevel(event.currentTarget.value)} /></div>
      </div>
    </Section>

    <Section id="tabs-heading" title="Tabs and accordion">
      <Tabs defaultValue="overview"><TabsList aria-label="Example views"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="details">Details</TabsTrigger><TabsTrigger value="history">History</TabsTrigger></TabsList>
        <TabsContent value="overview"><p>Tabs switch between related views without losing context.</p></TabsContent>
        <TabsContent value="details"><p>Keep each tab panel labeled and keyboard reachable.</p></TabsContent>
        <TabsContent value="history"><p>Use tabs for peer views, not as a substitute for page navigation.</p></TabsContent>
      </Tabs>
      <Accordion><AccordionItem><AccordionTrigger>When should I use an accordion?</AccordionTrigger><AccordionContent><p>Use it to reveal secondary details while keeping the page scannable.</p></AccordionContent></AccordionItem></Accordion>
    </Section>

    <Section id="surface-heading" title="Cards, badges and separators">
      <div className="playground-row"><Badge>Active</Badge><Badge variant="secondary">Draft</Badge><Badge variant="outline">Local</Badge><Badge variant="success">Ready</Badge><Badge variant="warning">Review</Badge><Badge variant="destructive">Error</Badge><Tooltip text="This is a short explanatory tooltip."><span>Hover or focus for a hint</span></Tooltip></div>
      <Separator />
      <div className="playground-row"><Card className="playground-demo-card"><CardHeader><CardTitle>Panel title</CardTitle><CardDescription>A card with a clear heading hierarchy.</CardDescription></CardHeader><CardContent><p>Card content uses the shared surface and spacing tokens.</p></CardContent><CardFooter><Button variant="outline" size="small">Open</Button></CardFooter></Card>
        <Popover><PopoverTrigger>Popover details</PopoverTrigger><PopoverContent><p>Native disclosure behavior keeps this lightweight and keyboard usable.</p></PopoverContent></Popover>
        <DropdownMenu><DropdownMenuTrigger>Actions ▾</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem onClick={() => toast({ title: 'Action selected', variant: 'success' })}>Example action</DropdownMenuItem><DropdownMenuItem onClick={() => setSelectedCommand('Menu preference')}>Preferences</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
      </div>
    </Section>

    <Section id="dialogs-heading" title="Dialogs and drawers">
      <div className="playground-row"><Button variant="outline" onClick={() => setDialogOpen(true)}>Open dialog</Button><Button variant="outline" onClick={() => setAlertOpen(true)}>Open alert dialog</Button><Button variant="outline" onClick={() => setSheetOpen(true)}>Open sheet</Button><Button variant="outline" onClick={() => setDrawerOpen(true)}>Open drawer</Button></div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen} aria-labelledby="playground-dialog-title"><DialogHeader><DialogTitle id="playground-dialog-title">Example dialog</DialogTitle></DialogHeader><DialogDescription>Native dialog behavior provides modal focus management and Escape handling.</DialogDescription><Button onClick={() => setDialogOpen(false)}>Close</Button></Dialog>
      <AlertDialog open={alertOpen} onOpenChange={setAlertOpen} aria-labelledby="playground-alert-title" aria-describedby="playground-alert-description"><DialogHeader><DialogTitle id="playground-alert-title">Confirm example action</DialogTitle></DialogHeader><DialogDescription id="playground-alert-description">This demonstration does not change or delete any data.</DialogDescription><AlertDialogActions><Button variant="outline" onClick={() => setAlertOpen(false)}>Cancel</Button><Button onClick={() => setAlertOpen(false)}>Continue</Button></AlertDialogActions></AlertDialog>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} aria-label="Example settings sheet"><SheetContent><DialogHeader><DialogTitle>Settings sheet</DialogTitle></DialogHeader><p className="hint">A right-side panel for secondary desktop controls.</p><Button onClick={() => setSheetOpen(false)}>Close</Button></SheetContent></Sheet>
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} aria-label="Example mobile drawer"><DrawerContent><DialogHeader><DialogTitle>Mobile drawer</DialogTitle></DialogHeader><p className="hint">A bottom sheet pattern suited to narrow screens.</p><Button onClick={() => setDrawerOpen(false)}>Close</Button></DrawerContent></Drawer>
    </Section>

    <Section id="command-heading" title="Command search and toasts">
      <Command label="Search playground commands" placeholder="Search examples…" options={[
        { value: 'metric', label: 'Open metrics', description: 'Show key values' },
        { value: 'theme', label: 'Change theme', description: 'Open appearance preferences' },
        { value: 'export', label: 'Export data', description: 'Prepare a local file' }
      ]} onSelect={option => { setSelectedCommand(option.label); toast({ title: `${option.label} selected`, description: option.description, variant: 'success' }); }} />
      <p className="hint" role="status">{selectedCommand}</p>
      <div className="playground-row"><Button variant="outline" onClick={() => toast({ title: 'Saved', description: 'Your local preference is active.', variant: 'success' })}>Show toast</Button><Button variant="outline" onClick={() => toast({ title: 'Check this value', description: 'Review the entered value.', variant: 'warning' })}>Show warning</Button></div>
    </Section>

    <Section id="data-heading" title="Metric cards, charts and tables">
      <StatGrid columns={3}><MetricCard label="Trip distance" value="27.4" unit="mi" tone="information" /><MetricCard label="Efficiency" value="6.2" unit="L/100km" tone="positive" /><MetricCard label="Estimate" value="£42.80" tone="warning" /></StatGrid>
      <ResultCard label="Estimated journey cost" value="£42.80" description="Based on the current trip inputs." />
      <ChartExample />
      <div className="table-scroll"><Table><TableHeader><TableRow><TableHead scope="col">Application</TableHead><TableHead scope="col">Category</TableHead><TableHead scope="col">Status</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Fuel calculator</TableCell><TableCell>Transport</TableCell><TableCell><Badge variant="success">Ready</Badge></TableCell></TableRow><TableRow><TableCell>Salary visualiser</TableCell><TableCell>UK Living</TableCell><TableCell><Badge variant="warning">Review</Badge></TableCell></TableRow></TableBody></Table></div>
    </Section>

    <Section id="states-heading" title="Empty, error and loading states">
      <div className="playground-state-grid"><EmptyState title="No saved comparison" description="Add an item to see a comparison here." />
        <ErrorState title="Unable to load the data" description="Check your connection and try again." action={<Button variant="outline" size="small">Retry</Button>} />
        <div className="console-panel"><LoadingState label="Preparing the chart…" /><Skeleton style={{ height: 90 }} /><Skeleton style={{ height: 14, width: '62%' }} /></div>
      </div>
      <Alert variant="information"><AlertTitle>Information</AlertTitle><AlertDescription>Use an icon or label in addition to semantic color.</AlertDescription></Alert>
      <Alert variant="success"><AlertTitle>Calculation complete</AlertTitle><AlertDescription>Your result is ready to review.</AlertDescription></Alert>
      <Alert variant="warning"><AlertTitle>Assumption</AlertTitle><AlertDescription>Confirm the input assumptions before relying on the estimate.</AlertDescription></Alert>
      <ScrollArea className="playground-scroll-example"><p>Scrollable content example. Use this pattern for long option lists and code examples rather than making the whole page scroll sideways.</p></ScrollArea>
    </Section>

    <Section id="layout-heading" title="Application layout examples">
      <div className="playground-layout-examples">
        <CalculatorLayout inputs={<Card><CardHeader><CardTitle>Inputs</CardTitle></CardHeader></Card>} result={<ResultCard label="Result" value="£42.80" />} />
        <DashboardLayout metrics={<StatGrid columns={2}><MetricCard label="Usage" value="68%" /><MetricCard label="Target" value="80%" tone="positive" /></StatGrid>} charts={<Card><CardContent>Chart panel</CardContent></Card>} />
        <ExplorerLayout filters={<Card><CardContent>Filters</CardContent></Card>} results={<Card><CardContent>Search results</CardContent></Card>} />
        <WorkspaceLayout tools={<Card><CardContent>Tools</CardContent></Card>} canvas={<Card><CardContent>Canvas area</CardContent></Card>} inspector={<Card><CardContent>Inspector</CardContent></Card>} />
        <UtilityLayout controls={<Card><CardContent>Controls</CardContent></Card>} output={<Card><CardContent>Output</CardContent></Card>} />
        <ContentLayout><h2>Informational content</h2><p>Content layouts preserve a readable line length.</p></ContentLayout>
      </div>
      <details className="playground-code-example"><summary>Calculator composition</summary><pre><code>{'<CalculatorLayout\n  inputs={<FuelInputs />}\n  result={<ResultCard label="Trip cost" value={formattedCost} />}\n  breakdown={<BreakdownPanel title="Details" items={rows} />}\n/>'}</code></pre></details>
    </Section>
  </div>;
}

export default function Playground() {
  return <ToastProvider><PlaygroundContent /></ToastProvider>;
}
