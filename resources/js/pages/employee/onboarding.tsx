import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    AlertCircle,
    Camera,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clock,
    Eye,
    FileText,
    Loader2,
    Lock,
    RefreshCw,
    ShieldCheck,
    Upload,
    UploadCloud,
    User,
    Users,
    Wallet,
    XCircle,
} from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

/* ─────────────────────────────────────────────────────────────────────────────
   TYPES (shape mirrors OnboardingController::serializeForEmployee)
   ────────────────────────────────────────────────────────────────────────── */
type FieldStatus = 'pending' | 'verification_pending' | 'verified' | 'rejected';

interface PersonalField {
    id: string;
    value: string;
    filePath: string | null;
    status: FieldStatus;
    hrNotes: string | null;
    reuploadEnabled: boolean;
    verifiedAt: string | null;
    canEdit: boolean;
}

interface DocumentItem {
    id: string;
    section: 'onboarding' | 'employment';
    status: FieldStatus;
    fileName: string | null;
    fileUrl: string | null;
    filePath: string | null;
    selectedType: string | null;
    hrNotes: string | null;
    reuploadEnabled: boolean;
    verifiedAt: string | null;
    canEdit: boolean;
}

interface PolicyItem {
    slug: string;
    title: string;
    description: string;
}

interface OnboardingProps {
    onboarding: {
        id: number;
        status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
        current_step: number;
        is_locked: boolean;
        submitted_at: string | null;
        progress: number;
        counts: { pending: number; verification_pending: number; verified: number; rejected: number };
        personal: PersonalField[];
        documents: DocumentItem[];
        policy_acknowledgement: boolean;
        policies: PolicyItem[];
    };
}

type AuthUser = { user?: { name?: string; email?: string } | null };

/* ─────────────────────────────────────────────────────────────────────────────
   SPEC METADATA
   ────────────────────────────────────────────────────────────────────────── */
const FIELD_META: Record<string, { label: string; description?: string; accept?: string; typeOptions?: string[] }> = {
    // Personal
    first_name: { label: 'First Name' },
    last_name: { label: 'Last Name' },
    date_of_birth: { label: 'Date of Birth' },
    photo: { label: 'Profile Photo', accept: 'image/*' },
    home_address: { label: 'Home Address' },
    email: { label: 'Email' },
    contact_number: { label: 'Contact Number' },
    emergency_contact: { label: 'Emergency Contact' },
    // Onboarding docs
    resume: { label: 'Resume', description: 'Updated CV or resume', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
    cover_letter: { label: 'Cover Letter', description: 'Cover letter or application note', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
    ug_transcript: {
        label: 'UG Transcript', description: 'Undergraduate certificate & transcript',
        accept: '.pdf,.jpg,.jpeg,.png',
        typeOptions: ['B.Tech', 'B.E.', 'B.Sc', 'B.Com', 'B.A.', 'BBA', 'BCA', 'Other'],
    },
    pg_transcript: {
        label: 'PG Transcript', description: 'Postgraduate certificate (if applicable)',
        accept: '.pdf,.jpg,.jpeg,.png',
        typeOptions: ['M.Tech', 'M.E.', 'M.Sc', 'M.Com', 'M.A.', 'MBA', 'MCA', 'PhD', 'Other'],
    },
    government_id_1: {
        label: 'Government ID 1', description: 'Primary government-issued ID',
        accept: '.pdf,.jpg,.jpeg,.png',
        typeOptions: ["Driver's License", 'State ID', 'Voter ID', 'Aadhaar', 'PAN Card', 'Other'],
    },
    government_id_2: {
        label: 'Government ID 2', description: 'Secondary government-issued ID',
        accept: '.pdf,.jpg,.jpeg,.png',
        typeOptions: ['SSN', 'Tax ID (TIN)', 'Passport', "Driver's License", 'Aadhaar', 'Other'],
    },
    passport: { label: 'Passport', description: 'Valid passport (if available)', accept: '.pdf,.jpg,.jpeg,.png' },
    work_history: { label: 'Work History', description: 'Previous experience certificates', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
    // Employment docs
    offer_letter: { label: 'Offer Letter', description: 'Signed employment offer letter', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
    direct_deposit: { label: 'Direct Deposit Form', description: 'Bank account details', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
    w4_form: { label: 'W-4 Form', description: 'Federal tax withholding', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
    i9_form: { label: 'I-9 Form', description: 'Employment eligibility verification', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
    local_tax_form: { label: 'Local Tax Form', description: 'State or local tax withholding', accept: '.pdf,.doc,.docx,.png,.jpeg,.jpg' },
};

const TYPE_FIELD_MAP: Record<string, string> = {
    ug_transcript: 'ug_degree',
    pg_transcript: 'pg_degree',
    government_id_1: 'government_id_1_type',
    government_id_2: 'government_id_2_type',
};

// All required document fields — used to block submission if any are missing
const ALL_REQUIRED_DOCS = [
    'photo',
    'resume', 'cover_letter', 'ug_transcript', 'pg_transcript',
    'government_id_1', 'government_id_2', 'passport', 'work_history',
    'offer_letter', 'direct_deposit', 'w4_form', 'i9_form', 'local_tax_form',
];

/* ─────────────────────────────────────────────────────────────────────────────
   STEP METADATA — file fields per step (only files can be "in review")
   ────────────────────────────────────────────────────────────────────────── */
const STEP_FILE_FIELDS: Record<number, string[]> = {
    1: ['photo'],
    2: ['resume', 'cover_letter', 'ug_transcript', 'pg_transcript', 'government_id_1', 'government_id_2', 'passport', 'work_history'],
    3: ['offer_letter', 'direct_deposit', 'w4_form', 'i9_form', 'local_tax_form'],
    4: [],
};

function computeStep(documents: DocumentItem[], personal: PersonalField[]): number {
    // Step 1: photo must be uploaded
    const photo = personal.find(f => f.id === 'photo');
    if (!photo?.value) return 1;

    // Step 2: all onboarding doc files must be uploaded
    for (const id of STEP_FILE_FIELDS[2]) {
        const doc = documents.find(d => d.id === id);
        if (!doc?.fileName) return 2;
    }

    // Step 3: all employment doc files must be uploaded
    for (const id of STEP_FILE_FIELDS[3]) {
        const doc = documents.find(d => d.id === id);
        if (!doc?.fileName) return 3;
    }

    return 4;
}

const steps = [
    { id: 1, title: 'Personal Information', icon: User },
    { id: 2, title: 'Onboarding Documents', icon: FileText },
    { id: 3, title: 'Employment Documents', icon: Wallet },
    { id: 4, title: 'Policy Sign-off', icon: Users },
];

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
   ────────────────────────────────────────────────────────────────────────── */
export default function EmployeeOnboarding() {
    const { onboarding, auth } = usePage<OnboardingProps & { auth: AuthUser }>().props;
    const computedStep = computeStep(onboarding.documents, onboarding.personal);
    const [currentStep, setCurrentStep] = useState(() => Math.max(1, Math.min(4, computedStep || onboarding.current_step || 1)));

    const userName = auth?.user?.name?.split(' ')[0] || 'there';
    const isLocked = onboarding.is_locked;

    // Lookup helpers
    const personalById = useMemo(() => Object.fromEntries(onboarding.personal.map(f => [f.id, f])), [onboarding.personal]);
    const docsById = useMemo(() => Object.fromEntries(onboarding.documents.map(d => [d.id, d])), [onboarding.documents]);
    const onboardingDocs = onboarding.documents.filter(d => d.section === 'onboarding');
    const employmentDocs = onboarding.documents.filter(d => d.section === 'employment');

    const counts = onboarding.counts;

    /* ─── STEP 1 FORM ─── */
    const personalForm = useForm<{
        step: number;
        first_name: string; last_name: string; date_of_birth: string;
        home_address: string; email: string; contact_number: string;
        emergency_contact_name: string; emergency_contact_number: string;
        photo: File | null;
    }>({
        step: 1,
        first_name: personalById.first_name?.value || '',
        last_name: personalById.last_name?.value || '',
        date_of_birth: personalById.date_of_birth?.value || '',
        home_address: personalById.home_address?.value || '',
        email: personalById.email?.value || auth?.user?.email || '',
        contact_number: personalById.contact_number?.value || '',
        emergency_contact_name: (personalById.emergency_contact?.value || '').split(' — ')[0] || '',
        emergency_contact_number: (personalById.emergency_contact?.value || '').split(' — ')[1] || '',
        photo: null,
    });

    const savePersonal = (e: React.FormEvent) => {
        e.preventDefault();
        personalForm.post('/onboarding/store', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                personalForm.setData('photo', null);
                toast.success('Personal info saved');
                if (currentStep === 1) setCurrentStep(2);
            },
            onError: () => toast.error('Failed to save personal info'),
        });
    };

    /* ─── STEPS 2 & 3 — DOC UPLOADS via independent per-doc forms ─── */
    const uploadDoc = (docId: string, file: File | null, type?: string | null) => {
        const data: Record<string, any> = { step: docsById[docId].section === 'onboarding' ? 2 : 3 };
        if (file) data[docId] = file;
        if (type !== undefined && TYPE_FIELD_MAP[docId]) {
            data[TYPE_FIELD_MAP[docId]] = type ?? '';
        }
        router.post('/onboarding/store', data, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => toast.success('Document uploaded'),
            onError: () => toast.error('Failed to upload document'),
        });
    };

    const reuploadField = (field: string, file: File | null, type?: string | null) => {
        const data: Record<string, any> = { field };
        if (file) data.file = file;
        if (type !== undefined) data.type = type ?? '';
        router.post('/onboarding/reupload', data, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => toast.success('Re-upload submitted'),
            onError: () => toast.error('Failed to re-upload'),
        });
    };

    /* ─── STEP 4 — SUBMIT ─── */
    const submitForm = useForm<{ policy_acknowledgement: boolean }>({
        policy_acknowledgement: onboarding.policy_acknowledgement,
    });

    const allDocsUploaded = ALL_REQUIRED_DOCS.every(docId => {
        if (docId === 'photo') {
            return !!personalById.photo?.value;
        }
        return !!docsById[docId]?.fileName;
    });

    const submitOnboarding = (e: React.FormEvent) => {
        e.preventDefault();
        if (!allDocsUploaded) {
            setCurrentStep(2);
            return;
        }
        submitForm.post('/onboarding/submit', {
            preserveScroll: true,
            onSuccess: () => toast.success('Onboarding submitted for review'),
            onError: () => toast.error('Submission failed'),
        });
    };

    /* ─── STEP VALIDATION ─── */
    const [stepError, setStepError] = useState('');

    const isStepComplete = (step: number): boolean => {
        switch (step) {
            case 1: {
                const required = ['first_name', 'last_name', 'date_of_birth', 'home_address', 'email', 'contact_number'];
                const allFilled = required.every(f => !!personalById[f]?.value);
                const hasPhoto = !!personalById.photo?.value;
                return allFilled && hasPhoto;
            }
            case 2: {
                return STEP_FILE_FIELDS[2].every(id => !!docsById[id]?.fileName);
            }
            case 3: {
                return STEP_FILE_FIELDS[3].every(id => !!docsById[id]?.fileName);
            }
            default:
                return true;
        }
    };

    const stepLabels: Record<number, string> = {
        1: 'Please fill in all personal information fields and upload a profile photo before proceeding.',
        2: 'Please upload all onboarding documents before proceeding.',
        3: 'Please upload all employment documents before proceeding.',
    };

    /* ─── NAV ─── */
    const goPrev = () => { setStepError(''); setCurrentStep(s => Math.max(1, s - 1)); };
    const goNext = () => {
        if (!isStepComplete(currentStep)) {
            setStepError(stepLabels[currentStep] || 'Please complete all required fields before proceeding.');
            return;
        }
        setStepError('');
        setCurrentStep(s => Math.min(4, s + 1));
    };

    const handleJump = (target: number) => {
        for (let s = currentStep; s < target; s++) {
            if (!isStepComplete(s)) {
                setStepError(stepLabels[s] || 'Please complete this section before proceeding.');
                return;
            }
        }
        setStepError('');
        setCurrentStep(target);
    };

    const renderErr = (form: typeof personalForm | typeof submitForm, key: string) => {
        const msg = (form.errors as Record<string, string>)[key];
        if (!msg) return null;
        return (
            <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                <AlertCircle className="h-3 w-3" /> {msg}
            </p>
        );
    };

    return (
        <>
            <Head title="My Onboarding" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {/* Welcome */}
                <header>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Welcome, {userName}!
                    </h1>
                    <p className="mt-2 text-slate-600 dark:text-slate-400">
                        {onboarding.status === 'approved'
                            ? 'Your onboarding has been verified and approved.'
                            : isLocked
                                ? 'Your submission is locked. HR may unlock individual items if changes are needed.'
                                : onboarding.status === 'submitted'
                                    ? 'Your submission is under review. You can still update items HR has flagged.'
                                    : 'Complete every section to finish your onboarding.'}
                    </p>
                </header>

                {/* Status banner if locked or submitted */}
                {(isLocked || onboarding.status !== 'draft') && (
                    <StatusBanner status={onboarding.status} locked={isLocked} personal={onboarding.personal} documents={onboarding.documents} />
                )}

                {/* Stats */}
                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard icon={Clock} tone="slate" label="Awaiting" value={counts.pending} />
                    <StatCard icon={UploadCloud} tone="amber" label="In Review" value={counts.verification_pending} />
                    <StatCard icon={CheckCircle2} tone="emerald" label="Verified" value={counts.verified} />
                    <StatCard icon={XCircle} tone="rose" label="Needs Update" value={counts.rejected} />
                </section>

                {/* Step error banner */}
                {stepError && (
                    <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-300">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                        <p>{stepError}</p>
                    </div>
                )}

                {/* Stepper */}
                <Stepper currentStep={currentStep} onJump={handleJump} />

                {/* STEP CONTENT */}
                {currentStep === 1 && (
                    <StepShell icon={User} title="1. Personal Information">
                        <form onSubmit={savePersonal} className="space-y-6 p-6">
                            {/* Photo */}
                            <PhotoUploader
                                field={personalById.photo}
                                currentPhotoUrl={personalById.photo?.value || ''}
                                file={personalForm.data.photo}
                                disabled={!personalById.photo?.canEdit}
                                onChange={(file) => personalForm.setData('photo', file)}
                            />

                            <div className="grid gap-6 md:grid-cols-2">
                                <TextField
                                    label="First Name" required field={personalById.first_name}
                                    value={personalForm.data.first_name}
                                    onChange={(v) => personalForm.setData('first_name', v)}
                                    error={(personalForm.errors as any).first_name}
                                />
                                <TextField
                                    label="Last Name" required field={personalById.last_name}
                                    value={personalForm.data.last_name}
                                    onChange={(v) => personalForm.setData('last_name', v)}
                                    error={(personalForm.errors as any).last_name}
                                />
                                <TextField
                                    label="Date of Birth" type="date" required field={personalById.date_of_birth}
                                    value={personalForm.data.date_of_birth}
                                    onChange={(v) => personalForm.setData('date_of_birth', v)}
                                    error={(personalForm.errors as any).date_of_birth}
                                />
                                <TextField
                                    label="Email" type="email" required field={personalById.email}
                                    value={personalForm.data.email}
                                    onChange={(v) => personalForm.setData('email', v)}
                                    error={(personalForm.errors as any).email}
                                />
                                <TextField
                                    label="Contact Number" type="tel" required field={personalById.contact_number}
                                    value={personalForm.data.contact_number}
                                    onChange={(v) => personalForm.setData('contact_number', v)}
                                    error={(personalForm.errors as any).contact_number}
                                />
                                <div className="md:col-span-2">
                                    <TextField
                                        label="Home Address" required multiline field={personalById.home_address}
                                        value={personalForm.data.home_address}
                                        onChange={(v) => personalForm.setData('home_address', v)}
                                        error={(personalForm.errors as any).home_address}
                                    />
                                </div>
                            </div>

                            {/* Emergency contact */}
                            <fieldset className="rounded-xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/20 dark:bg-amber-500/10">
                                <legend className="px-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
                                    Emergency Contact
                                </legend>
                                <FieldStatusRibbon field={personalById.emergency_contact} />
                                <div className="mt-3 grid gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-medium text-amber-800 dark:text-amber-300">Name</label>
                                        <input
                                            type="text" value={personalForm.data.emergency_contact_name}
                                            onChange={(e) => personalForm.setData('emergency_contact_name', e.target.value)}
                                            disabled={!personalById.emergency_contact?.canEdit}
                                            className="mt-2 block w-full rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-amber-500/30 dark:bg-white/5 dark:text-white"
                                            placeholder="Full name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-amber-800 dark:text-amber-300">Number</label>
                                        <input
                                            type="tel" value={personalForm.data.emergency_contact_number}
                                            onChange={(e) => personalForm.setData('emergency_contact_number', e.target.value)}
                                            disabled={!personalById.emergency_contact?.canEdit}
                                            className="mt-2 block w-full rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-amber-500/30 dark:bg-white/5 dark:text-white"
                                            placeholder="+1 (555) 000-0000"
                                        />
                                    </div>
                                </div>
                            </fieldset>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={personalForm.processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-60"
                                >
                                    {personalForm.processing && <Loader2 className="h-4 w-4 animate-spin" />}
                                    Save & continue
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </form>
                    </StepShell>
                )}

                {currentStep === 2 && (
                    <StepShell icon={FileText} title="2. Onboarding Documents">
                        <div className="grid gap-4 p-6 md:grid-cols-2">
                            {onboardingDocs.map(doc => (
                                <DocumentCard
                                    key={doc.id}
                                    doc={doc}
                                    onUpload={(file, type) => uploadDoc(doc.id, file, type)}
                                    onReupload={(file, type) => reuploadField(doc.id, file, type)}
                                />
                            ))}
                        </div>
                    </StepShell>
                )}

                {currentStep === 3 && (
                    <StepShell icon={Wallet} title="3. Employment Documents">
                        <div className="grid gap-4 p-6 md:grid-cols-2">
                            {employmentDocs.map(doc => (
                                <DocumentCard
                                    key={doc.id}
                                    doc={doc}
                                    onUpload={(file) => uploadDoc(doc.id, file)}
                                    onReupload={(file) => reuploadField(doc.id, file)}
                                />
                            ))}
                        </div>
                    </StepShell>
                )}

                {currentStep === 4 && (
                    <StepShell icon={Users} title="4. Policy Sign-off">
                        <form onSubmit={submitOnboarding} className="space-y-6 p-6">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {onboarding.policies.map((policy, i) => (
                                    <div key={policy.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-indigo-300 dark:border-white/10 dark:bg-white/5">
                                        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-500 text-white">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">{i + 1}. {policy.title}</h3>
                                        <p className="mt-1 grow text-xs text-slate-500 dark:text-slate-400">{policy.description}</p>
                                        <a href={`/policies/${policy.slug}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                                            View Document →
                                        </a>
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6 dark:border-indigo-500/20 dark:bg-indigo-500/10">
                                <div className="flex items-start gap-4">
                                    <input
                                        type="checkbox"
                                        id="policyAcknowledgement"
                                        checked={submitForm.data.policy_acknowledgement}
                                        onChange={(e) => submitForm.setData('policy_acknowledgement', e.target.checked)}
                                        disabled={isLocked || onboarding.status === 'approved'}
                                        className="mt-1 h-5 w-5 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div>
                                        <label htmlFor="policyAcknowledgement" className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
                                            I acknowledge that I have read, understood, and agree to comply with all company policies listed above.
                                        </label>
                                        {renderErr(submitForm, 'policy_acknowledgement')}
                                        <p className="mt-2 text-xs text-indigo-700 dark:text-indigo-300">
                                            By checking this box, you confirm that all information provided is accurate and complete.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {!allDocsUploaded && (
                                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-300">
                                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                                    <p>
                                        <strong>Documents not complete.</strong> Please upload all required documents in steps 1-3 before submitting.
                                    </p>
                                </div>
                            )}

                            <div className="flex items-center justify-end">
                                <button
                                    type="submit"
                                    disabled={submitForm.processing || isLocked || !submitForm.data.policy_acknowledgement}
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {submitForm.processing && <Loader2 className="h-5 w-5 animate-spin" />}
                                    {onboarding.status === 'submitted' ? 'Re-submit for review' : 'Submit Onboarding'}
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </form>
                    </StepShell>
                )}

                {/* Footer nav */}
                <div className="mt-2 flex items-center justify-between">
                    {currentStep > 1 ? (
                        <button
                            type="button"
                            onClick={goPrev}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                        >
                            <ChevronLeft className="h-4 w-4" /> Previous
                        </button>
                    ) : <div />}

                    {currentStep < 4 ? (
                        <button
                            type="button"
                            onClick={goNext}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                        >
                            Next step
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    ) : null}
                </div>
            </div>
        </>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   STATUS BANNER
   ────────────────────────────────────────────────────────────────────────── */
function StatusBanner({ status, locked, personal, documents }: { status: string; locked: boolean; personal: PersonalField[]; documents: DocumentItem[] }) {
    const rejectedNotes = [
        ...personal.filter(f => f.status === 'rejected' && f.hrNotes).map(f => ({ label: FIELD_META[f.id]?.label || f.id, note: f.hrNotes! })),
        ...documents.filter(d => d.status === 'rejected' && d.hrNotes).map(d => ({ label: FIELD_META[d.id]?.label || d.id, note: d.hrNotes! })),
    ];

    if (status === 'approved' || locked) {
        return (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/5 dark:text-emerald-300">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
                <p>
                    <strong>{status === 'approved' ? 'Approved & locked. ' : 'Submission locked by HR. '}</strong>
                    You cannot edit fields unless HR enables re-upload for a specific item.
                </p>
            </div>
        );
    }
    if (status === 'submitted' || status === 'under_review') {
        return (
            <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-300">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0" />
                    <p><strong>Under review.</strong> You will be notified if HR needs anything updated.</p>
                </div>
                {rejectedNotes.length > 0 && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/20 dark:bg-rose-500/5">
                        <p className="mb-2 text-sm font-semibold text-rose-800 dark:text-rose-300">HR requires updates:</p>
                        <ul className="space-y-2">
                            {rejectedNotes.map((item, i) => (
                                <li key={i} className="flex gap-2 text-xs text-rose-700 dark:text-rose-300">
                                    <span className="shrink-0 font-semibold">{item.label}:</span>
                                    <span>{item.note}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        );
    }
    return null;
}

/* ─────────────────────────────────────────────────────────────────────────────
   STAT CARD
   ────────────────────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, tone, label, value }: { icon: typeof Clock; tone: 'slate' | 'amber' | 'emerald' | 'rose'; label: string; value: number }) {
    const t = {
        slate: { bg: 'bg-slate-100 dark:bg-white/10', fg: 'text-slate-500' },
        amber: { bg: 'bg-amber-100 dark:bg-amber-500/20', fg: 'text-amber-600 dark:text-amber-400' },
        emerald: { bg: 'bg-emerald-100 dark:bg-emerald-500/20', fg: 'text-emerald-600 dark:text-emerald-400' },
        rose: { bg: 'bg-rose-100 dark:bg-rose-500/20', fg: 'text-rose-600 dark:text-rose-400' },
    }[tone];
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${t.bg}`}>
                    <Icon className={`h-5 w-5 ${t.fg}`} />
                </div>
                <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
                    <p className="text-sm text-slate-500">{label}</p>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   STEPPER
   ────────────────────────────────────────────────────────────────────────── */
function Stepper({ currentStep, onJump }: { currentStep: number; onJump: (s: number) => void }) {
    return (
        <div>
            <div className="flex items-center justify-between">
                {steps.map((step, index) => {
                    const StepIcon = step.icon;
                    const isActive = currentStep === step.id;
                    const isCompleted = currentStep > step.id;
                    return (
                        <div key={step.id} className="flex items-center">
                            <button type="button" onClick={() => onJump(step.id)} className="flex flex-col items-center focus:outline-none">
                                <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                                    isCompleted ? 'border-emerald-500 bg-emerald-100 text-emerald-600 dark:border-emerald-400 dark:bg-emerald-900/30 dark:text-emerald-400'
                                    : isActive ? 'border-indigo-500 bg-indigo-100 text-indigo-600 dark:border-indigo-400 dark:bg-indigo-900/30 dark:text-indigo-400'
                                    : 'border-slate-300 bg-slate-100 text-slate-400 dark:border-white/20 dark:bg-white/5 dark:text-slate-500'
                                }`}>
                                    {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <StepIcon className="h-5 w-5" />}
                                </div>
                                <span className={`mt-2 text-xs font-medium ${
                                    isCompleted || isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                                }`}>
                                    {step.title}
                                </span>
                            </button>
                            {index < steps.length - 1 && (
                                <div className={`-mt-5 mx-1 h-0.5 w-12 rounded-full transition-all ${
                                    isCompleted ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-slate-200 dark:bg-white/20'
                                }`} />
                            )}
                        </div>
                    );
                })}
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                    className="h-full rounded-full bg-linear-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                    style={{ width: `${(currentStep / steps.length) * 100}%` }}
                />
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   STEP SHELL
   ────────────────────────────────────────────────────────────────────────── */
function StepShell({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
            <div className="border-b border-slate-200 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                        <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                </div>
            </div>
            {children}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   STATUS PILL + RIBBON
   ────────────────────────────────────────────────────────────────────────── */
function StatusPill({ status }: { status: FieldStatus }) {
    const cfg = {
        pending: { Icon: Clock, label: 'Awaiting', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-400' },
        verification_pending: { Icon: Eye, label: 'In Review', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
        verified: { Icon: ShieldCheck, label: 'Verified', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
        rejected: { Icon: XCircle, label: 'Needs Update', cls: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' },
    }[status] ?? { Icon: Clock, label: 'Unknown', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-400' };
    const Icon = cfg.Icon;
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${cfg.cls}`}>
            <Icon className="h-3 w-3" /> {cfg.label}
        </span>
    );
}

function FieldStatusRibbon({ field }: { field?: PersonalField | DocumentItem }) {
    if (!field) return null;
    return (
        <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusPill status={field.status} />
            {field.status === 'verified' && !field.canEdit && (
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                    <Lock className="h-3 w-3" /> Locked by HR
                </span>
            )}
            {field.reuploadEnabled && field.status !== 'verified' && (
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400">
                    <RefreshCw className="h-3 w-3" /> Re-upload requested
                </span>
            )}
            {field.status === 'rejected' && field.hrNotes && (
                <p className="w-full rounded-lg border border-rose-200/60 bg-rose-50/60 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-300">
                    <strong>HR note: </strong>{field.hrNotes}
                </p>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TEXT / DATE / EMAIL INPUT
   ────────────────────────────────────────────────────────────────────────── */
function TextField({
    label, required = false, type = 'text', multiline = false,
    value, onChange, field, error,
}: {
    label: string; required?: boolean; type?: string; multiline?: boolean;
    value: string; onChange: (v: string) => void;
    field?: PersonalField; error?: string;
}) {
    const disabled = field ? !field.canEdit : false;
    const cls = `mt-2 block w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-white ${error ? 'border-rose-500' : 'border-slate-200'}`;

    return (
        <div>
            <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {label} {required && <span className="text-rose-500">*</span>}
                </label>
                {field && <StatusPill status={field.status} />}
            </div>
            {multiline ? (
                <textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className={cls} />
            ) : (
                <input type={type} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className={cls} />
            )}
            {field?.status === 'rejected' && field.hrNotes && (
                <p className="mt-1 rounded-lg border border-rose-200/60 bg-rose-50/60 px-2 py-1 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-300">
                    <strong>HR: </strong>{field.hrNotes}
                </p>
            )}
            {error && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                    <AlertCircle className="h-3 w-3" /> {error}
                </p>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PHOTO UPLOADER
   ────────────────────────────────────────────────────────────────────────── */
 function PhotoUploader({
     field, currentPhotoUrl, file, disabled, onChange,
 }: {
     field?: PersonalField; currentPhotoUrl: string; file: File | null; disabled: boolean;
     onChange: (file: File | null) => void;
 }) {
     const previewUrl = file ? URL.createObjectURL(file) : currentPhotoUrl;
     const [reviewOpen, setReviewOpen] = useState(false);

     return (
         <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5">
             <div className="flex flex-wrap items-center justify-between gap-3">
                 <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Profile Photo</h3>
                 {field && <StatusPill status={field.status} />}
             </div>
             <div className="mt-4 flex items-center gap-6">
                 <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-slate-300 bg-white dark:border-slate-600 dark:bg-white/10">
                     {previewUrl ? (
                         <img src={previewUrl} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
                     ) : (
                         <Camera className="h-6 w-6 text-slate-400" />
                     )}
                 </div>
                     <p className="text-xs text-slate-500">JPG, PNG up to 2MB</p>
             </div>
             {field?.value && (
                 <div className="mt-4 flex items-center gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
                     <button
                         type="button"
                         onClick={() => setReviewOpen(o => !o)}
                         className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-white/5"
                     >
                         {reviewOpen ? 'Close review' : 'Review'}
                         <ChevronDown className={`h-3 w-3 transition ${reviewOpen ? 'rotate-180' : ''}`} />
                     </button>
                     {field?.status === 'rejected' && !reviewOpen && (
                         <span className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400">
                             <AlertCircle className="h-3 w-3" /> HR feedback available
                         </span>
                     )}
                 </div>
             )}
             {reviewOpen && (
                 <div className="mt-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                     <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">Note for employee (optional)</p>
                     {field?.hrNotes ? (
                         <p className="rounded-lg border border-rose-200/60 bg-rose-50/60 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-300">
                             {field.hrNotes}
                         </p>
                     ) : (
                         <p className="text-xs text-slate-400">No feedback from HR yet.</p>
                     )}
                 </div>
             )}
             {!reviewOpen && field?.status === 'rejected' && field.hrNotes && (
                 <p className="mt-3 rounded-lg border border-rose-200/60 bg-rose-50/60 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-300">
                     <strong>HR: </strong>{field.hrNotes}
                 </p>
             )}
         </div>
     );
 }

/* ─────────────────────────────────────────────────────────────────────────────
   DOCUMENT CARD (handles file + optional dropdown + status)
   ────────────────────────────────────────────────────────────────────────── */
function DocumentCard({
    doc, onUpload, onReupload,
}: {
    doc: DocumentItem;
    onUpload: (file: File | null, type?: string | null) => void;
    onReupload: (file: File | null, type?: string | null) => void;
}) {
    const meta = FIELD_META[doc.id];
    const [type, setType] = useState<string>(doc.selectedType || '');
    const [isUploading, setIsUploading] = useState(false);

    const isReuploading = doc.status === 'rejected';

    const handleFile = (file: File) => {
        setIsUploading(true);
        const payload = meta.typeOptions ? type || doc.selectedType || '' : null;
        if (isReuploading) {
            onReupload(file, payload);
        } else {
            onUpload(file, payload);
        }
        setTimeout(() => setIsUploading(false), 600);
    };

    const handleTypeChange = (v: string) => {
        setType(v);
        if (doc.canEdit && doc.fileName) {
            // persist type alongside existing file
            if (isReuploading) onReupload(null, v);
            else onUpload(null, v);
        }
    };

    return (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-lg dark:border-white/10 dark:bg-white/5">
            <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        {doc.section === 'onboarding' ? 'Onboarding' : 'Employment'}
                    </p>
                    <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-white">
                        {meta.label}
                    </h3>
                </div>
                <StatusPill status={doc.status} />
            </div>

            {meta.description && (
                <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">{meta.description}</p>
            )}

            {/* Dropdown if applicable */}
            {meta.typeOptions && (
                <div className="mb-3">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Select type</label>
                    <div className="mt-1">
                        <Select
                            value={type}
                            onValueChange={handleTypeChange}
                            disabled={!doc.canEdit}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="— Select —" />
                            </SelectTrigger>
                            <SelectContent>
                                {meta.typeOptions.map(o => (
                                    <SelectItem key={o} value={o}>{o}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            )}

            {/* File area */}
            {doc.fileName ? (
                <div className="mb-3 space-y-2">
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="truncate">{doc.fileName}</span>
                        {doc.fileUrl && (
                            <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="ml-auto text-emerald-700 hover:text-emerald-900 dark:text-emerald-300" title="Open file">
                                <Eye className="h-4 w-4" />
                            </a>
                        )}
                    </div>
                     
                </div>
            ) : (
                <div className="mb-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/40 px-3 py-3 text-center text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.02]">
                    No file uploaded
                </div>
            )}

            {/* Rejection note */}
            {doc.status === 'rejected' && doc.hrNotes && (
                <div className="mb-3 rounded-lg border border-rose-200/60 bg-rose-50/60 p-2 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-300">
                    <strong>HR Note:</strong> {doc.hrNotes}
                </div>
            )}

            {/* Upload button */}
            {doc.canEdit ? (
                <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-indigo-500 hover:bg-indigo-50 dark:border-slate-600 dark:text-slate-400 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/10">
                    {isUploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <>
                            <Upload className="h-4 w-4" />
                            {doc.fileName ? (isReuploading ? 'Re-upload' : 'Replace file') : 'Upload file'}
                        </>
                    )}
                    <input
                        type="file"
                        accept={meta.accept}
                        className="hidden"
                        onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
                    />
                </label>
            ) : (
                <div className="flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-500 dark:bg-white/5">
                    <Lock className="h-3.5 w-3.5" />
                    {doc.status === 'verified' ? 'Verified — locked' : 'Locked by HR'}
                </div>
            )}
        </div>
    );
}
