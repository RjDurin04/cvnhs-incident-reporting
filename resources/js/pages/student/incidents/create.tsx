import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Lock, Send, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { EvidenceUploader } from '@/components/blocks/evidence-uploader';
import {
    SectionCard,
    SectionCardContent,
    SectionCardFooter,
    SectionCardHeader,
} from '@/components/common/section-card';
import { FormField } from '@/components/forms/form-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { dashboard } from '@/routes';
import incidents from '@/routes/incidents';
import type { IncidentCategoryOption } from '@/types';

type Props = {
    categories: IncidentCategoryOption[];
};

function currentLocalDateTime(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function CreateIncident({ categories }: Props) {
    const { auth } = usePage().props;
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { data, setData, post, processing, errors, progress } = useForm<{
        category: string;
        is_anonymous: boolean;
        occurred_at: string;
        location: string;
        description: string;
        evidences: File[];
    }>({
        category: '',
        is_anonymous: false,
        occurred_at: currentLocalDateTime(),
        location: '',
        description: '',
        evidences: [],
    });

    const selectedCategory = categories.find((c) => c.value === data.category);

    const evidenceError =
        errors.evidences ??
        Object.entries(errors).find(([key]) => key.startsWith('evidences.'))?.[1];

    const handlePreSubmit = (e: FormEvent) => {
        e.preventDefault();
        setConfirmOpen(true);
    };

    const handleConfirmedSubmit = () => {
        setConfirmOpen(false);
        post(incidents.store.url(), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="Report an Incident" />
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-7">
                <div className="space-y-1">
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        Report an Incident
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Catubig Valley National High School Care Center — Confidential Student
                        Reporting Form
                    </p>
                </div>

                <form onSubmit={handlePreSubmit}>
                    <SectionCard>
                        <SectionCardHeader
                            title="Incident Details"
                            description="Provide as much accurate detail as you can. You may submit anonymously for your safety."
                        />
                        <SectionCardContent className="space-y-5">
                            <FormField
                                label="Incident Category"
                                htmlFor="category"
                                error={errors.category}
                            >
                                <Select
                                    value={data.category}
                                    onValueChange={(value) => setData('category', value)}
                                >
                                    <SelectTrigger id="category">
                                        <SelectValue placeholder="Select an incident category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat.value} value={cat.value}>
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {selectedCategory && (
                                    <p className="text-muted-foreground mt-1 text-[11px]">
                                        {selectedCategory.description}
                                    </p>
                                )}
                            </FormField>

                            <Alert className="border-primary/20 bg-muted/30">
                                <Lock className="size-4" />
                                <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="space-y-0.5">
                                        <AlertTitle className="text-xs font-semibold">
                                            Submit Anonymously (Protect My Identity)
                                        </AlertTitle>
                                        <AlertDescription className="text-[11px] leading-relaxed">
                                            {data.is_anonymous ? (
                                                'When turned on, your name, LRN, and email address are hidden from Care Center staff, search results, exports, and printed reports.'
                                            ) : (
                                                <>
                                                    Your report will include your name
                                                    {auth.user?.email ? (
                                                        <>
                                                            {' '}
                                                            and email (
                                                            <span className="font-mono">
                                                                {auth.user.email}
                                                            </span>
                                                            )
                                                        </>
                                                    ) : null}{' '}
                                                    so Care Center staff can follow up with you.
                                                </>
                                            )}
                                        </AlertDescription>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <Switch
                                            id="is_anonymous"
                                            checked={data.is_anonymous}
                                            onCheckedChange={(checked) =>
                                                setData('is_anonymous', checked)
                                            }
                                            aria-label="Submit anonymously"
                                        />
                                        <Label htmlFor="is_anonymous" className="text-xs">
                                            {data.is_anonymous ? 'Anonymous ON' : 'Named Report'}
                                        </Label>
                                    </div>
                                </div>
                            </Alert>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField
                                    label="Date & Time of Incident"
                                    htmlFor="occurred_at"
                                    error={errors.occurred_at}
                                >
                                    <Input
                                        id="occurred_at"
                                        type="datetime-local"
                                        max={currentLocalDateTime()}
                                        value={data.occurred_at}
                                        onChange={(e) => setData('occurred_at', e.target.value)}
                                        required
                                    />
                                </FormField>

                                <FormField
                                    label="Location / Platform"
                                    htmlFor="location"
                                    error={errors.location}
                                >
                                    <Input
                                        id="location"
                                        type="text"
                                        maxLength={255}
                                        value={data.location}
                                        onChange={(e) => setData('location', e.target.value)}
                                        placeholder="e.g., Grade 10 Room 204, Canteen, Facebook Messenger"
                                        required
                                    />
                                </FormField>
                            </div>

                            <FormField
                                label="Description of What Happened"
                                htmlFor="description"
                                error={errors.description}
                                action={
                                    <span className="text-muted-foreground text-[11px]">
                                        {data.description.length} / 5000
                                    </span>
                                }
                            >
                                <Textarea
                                    id="description"
                                    rows={6}
                                    maxLength={5000}
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Describe what happened, who was involved (if known), witnesses, and any immediate concerns..."
                                    required
                                />
                            </FormField>

                            <div className="space-y-1.5">
                                <Label>Supporting Evidence (Optional)</Label>
                                <EvidenceUploader
                                    files={data.evidences}
                                    onChange={(files) => setData('evidences', files)}
                                    error={evidenceError}
                                    disabled={processing}
                                />
                            </div>

                            {progress && (
                                <div className="space-y-1">
                                    <div className="text-muted-foreground flex justify-between text-xs">
                                        <span>Uploading report and supporting files...</span>
                                        <span>{progress.percentage}%</span>
                                    </div>
                                    <Progress value={progress.percentage ?? 0} />
                                </div>
                            )}
                        </SectionCardContent>

                        <SectionCardFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full sm:w-auto"
                                onClick={() => router.visit(dashboard())}
                                disabled={processing}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full gap-1.5 sm:w-auto"
                            >
                                {processing ? <Spinner /> : <Send className="size-3.5" />}
                                Submit Report
                            </Button>
                        </SectionCardFooter>
                    </SectionCard>
                </form>
            </div>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-base">
                            <ShieldCheck className="size-4.5" />
                            Confirm Incident Submission
                        </AlertDialogTitle>
                        <AlertDialogDescription className="space-y-2 text-xs leading-relaxed">
                            <p>
                                Please review before submitting to the Catubig Valley National High
                                School Care Center:
                            </p>
                            <ul className="bg-muted/50 space-y-1 rounded-md border p-2.5 text-left">
                                <li>
                                    <strong>Category:</strong>{' '}
                                    {selectedCategory?.label ?? 'Not selected'}
                                </li>
                                <li>
                                    <strong>Identity:</strong>{' '}
                                    {data.is_anonymous
                                        ? 'Anonymous (name & LRN hidden)'
                                        : 'Named (visible to Care Center)'}
                                </li>
                                <li>
                                    <strong>Location:</strong> {data.location || '—'}
                                </li>
                                <li>
                                    <strong>Attachments:</strong> {data.evidences.length} file(s)
                                </li>
                            </ul>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Review Again</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmedSubmit}>
                            Confirm & Submit
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
