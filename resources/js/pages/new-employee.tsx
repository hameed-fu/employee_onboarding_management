import { useState } from 'react';
import {
    AlertCircle,
    Camera,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    FileText,
    Loader2,
    Upload,
    UploadCloud,
    User,
    Users,
    Wallet,
} from 'lucide-react';
import WelcomeLayout from '@/layouts/welcome-layout';
import { store as onboardingStore } from '@/routes/onboarding';

type FormData = {
    submission_id: number | null;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    photo: File | null;
    homeAddress: string;
    email: string;
    contactNumber: string;
    emergencyContactName: string;
    emergencyContactNumber: string;
    resume: File | null;
    coverLetter: File | null;
    ugDegree: string;
    ugTranscript: File | null;
    pgDegree: string;
    pgTranscript: File | null;
    licenseType: string;
    driverLicense: File | null;
    ssn: File | null;
    passport: File | null;
    workHistory: File | null;
    offerLetter: File | null;
    directDeposit: File | null;
    w4Form: File | null;
    i9Form: File | null;
    localTaxForm: File | null;
    policyAcknowledgement: boolean;
};

type ValidationErrors = {
    [key: string]: string;
};

const initialFormData: FormData = {
    submission_id: null,
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    photo: null,
    homeAddress: '',
    email: '',
    contactNumber: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    resume: null,
    coverLetter: null,
    ugDegree: '',
    ugTranscript: null,
    pgDegree: '',
    pgTranscript: null,
    licenseType: '',
    driverLicense: null,
    ssn: null,
    passport: null,
    workHistory: null,
    offerLetter: null,
    directDeposit: null,
    w4Form: null,
    i9Form: null,
    localTaxForm: null,
    policyAcknowledgement: false,
};

const degreeOptions = [
    'Bachelor of Arts (BA)',
    'Bachelor of Science (BSc)',
    'Bachelor of Commerce (BCom)',
    'Bachelor of Engineering (BE)',
    'Bachelor of Technology (BTech)',
    'Master of Arts (MA)',
    'Master of Science (MSc)',
    'Master of Business Administration (MBA)',
    'Master of Technology (MTech)',
    'Other',
];

const idOptions = [
    "Driver's License",
    'State ID',
    'Passport',
    'Military ID',
    'Other',
];

const policies = [
    { title: 'Employee Handbook', link: '#', description: 'Our culture, values, and how we work together.' },
    { title: 'Non-Disclosure Agreement', link: '#', description: 'Protecting confidential company information.' },
    { title: 'Payroll & Benefits', link: '#', description: 'Compensation, insurance, and 401K details.' },
    { title: 'IT & Security', link: '#', description: 'Acceptable use, data security, and privacy.' },
    { title: 'Code of Conduct', link: '#', description: 'Professional standards and ethics expectations.' },
    { title: 'Leave Policy', link: '#', description: 'Vacation, sick, personal, and parental leave.' },
];

const steps = [
    { id: 1, title: 'Employee Information', icon: User },
    { id: 2, title: 'Personal Documents', icon: FileText },
    { id: 3, title: 'Tax & Employment Forms', icon: Wallet },
    { id: 4, title: 'Policy Sign-off', icon: Users },
];

const step1Required = ['firstName', 'lastName', 'dateOfBirth', 'homeAddress', 'email', 'contactNumber'];
const step4Required = ['policyAcknowledgement'];

export default function NewEmployee() {
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateFile = (file: File, allowedTypes: string[], maxSizeMB: number): string | null => {
        const extension = file.name.split('.').pop()?.toLowerCase();
        const allowedExtensions = allowedTypes.map(t => t.replace('.', '').replace('*', ''));
        
        if (extension && !allowedExtensions.includes(extension)) {
            return `Invalid file type. Allowed: ${allowedTypes.join(', ')}`;
        }
        
        if (file.size > maxSizeMB * 1024 * 1024) {
            return `File size must be less than ${maxSizeMB}MB`;
        }
        
        return null;
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: string, allowedTypes?: string[], maxSizeMB: number = 10) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            
            if (allowedTypes) {
                const error = validateFile(file, allowedTypes, maxSizeMB);
                if (error) {
                    setErrors(prev => ({ ...prev, [field]: error }));
                    return;
                }
            }
            
            setFormData(prev => ({ ...prev, [field]: file }));
            if (errors[field]) {
                setErrors(prev => ({ ...prev, [field]: '' }));
            }
        }
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: checked }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateStep = (step: number): boolean => {
        const newErrors: ValidationErrors = {};
        
        if (step === 1) {
            step1Required.forEach(field => {
                const value = formData[field as keyof FormData];
                if (field === 'email' && value) {
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value as string)) {
                        newErrors[field] = 'Please enter a valid email address';
                    }
                }
                if (!value || (typeof value === 'string' && !value.trim())) {
                    const fieldLabels: Record<string, string> = {
                        firstName: 'First name',
                        lastName: 'Last name',
                        dateOfBirth: 'Date of birth',
                        homeAddress: 'Home address',
                        email: 'Email',
                        contactNumber: 'Contact number',
                    };
                    newErrors[field] = `${fieldLabels[field] || field} is required`;
                }
            });
        }
        
        if (step === 4) {
            step4Required.forEach(field => {
                const value = formData[field as keyof FormData];
                if (!value) {
                    newErrors[field] = 'You must acknowledge the policies to proceed';
                }
            });
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const nextStep = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => Math.min(prev + 1, 4));
        }
    };

    const prevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
        setErrors({});
    };

    const submitOnboarding = async () => {
        const validationErrors: ValidationErrors = {};
        
        if (!formData.firstName.trim()) validationErrors.firstName = 'First name is required';
        if (!formData.lastName.trim()) validationErrors.lastName = 'Last name is required';
        if (!formData.dateOfBirth) validationErrors.dateOfBirth = 'Date of birth is required';
        if (!formData.homeAddress.trim()) validationErrors.homeAddress = 'Home address is required';
        if (!formData.email.trim()) validationErrors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) validationErrors.email = 'Please enter a valid email address';
        if (!formData.contactNumber.trim()) validationErrors.contactNumber = 'Contact number is required';
        if (!formData.policyAcknowledgement) validationErrors.policyAcknowledgement = 'You must acknowledge the policies to proceed';

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        setSubmitError('');

        const formDataToSend = new FormData();
        formDataToSend.append('step', 'final');
        formDataToSend.append('submission_id', formData.submission_id?.toString() || '');
        formDataToSend.append('first_name', formData.firstName);
        formDataToSend.append('last_name', formData.lastName);
        formDataToSend.append('date_of_birth', formData.dateOfBirth);
        formDataToSend.append('home_address', formData.homeAddress);
        formDataToSend.append('email', formData.email);
        formDataToSend.append('contact_number', formData.contactNumber);
        formDataToSend.append('emergency_contact_name', formData.emergencyContactName);
        formDataToSend.append('emergency_contact_number', formData.emergencyContactNumber);
        if (formData.photo) formDataToSend.append('photo', formData.photo);
        
        if (formData.resume) formDataToSend.append('resume', formData.resume);
        if (formData.coverLetter) formDataToSend.append('cover_letter', formData.coverLetter);
        formDataToSend.append('ug_degree', formData.ugDegree);
        if (formData.ugTranscript) formDataToSend.append('ug_transcript', formData.ugTranscript);
        formDataToSend.append('pg_degree', formData.pgDegree);
        if (formData.pgTranscript) formDataToSend.append('pg_transcript', formData.pgTranscript);
        formDataToSend.append('id_type', formData.licenseType);
        if (formData.driverLicense) formDataToSend.append('driver_license', formData.driverLicense);
        if (formData.ssn) formDataToSend.append('ssn', formData.ssn);
        if (formData.passport) formDataToSend.append('passport', formData.passport);
        if (formData.workHistory) formDataToSend.append('work_history', formData.workHistory);
        
        if (formData.offerLetter) formDataToSend.append('offer_letter', formData.offerLetter);
        if (formData.directDeposit) formDataToSend.append('direct_deposit', formData.directDeposit);
        if (formData.w4Form) formDataToSend.append('w4_form', formData.w4Form);
        if (formData.i9Form) formDataToSend.append('i9_form', formData.i9Form);
        if (formData.localTaxForm) formDataToSend.append('local_tax_form', formData.localTaxForm);
        
        formDataToSend.append('policy_acknowledgement', '1');

        try {
            const response = await fetch(onboardingStore().url, {
                method: 'POST',
                body: formDataToSend,
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            const data = await response.json();

            if (!data.success) {
                if (data.errors) {
                    const flatErrors: ValidationErrors = {};
                    Object.entries(data.errors).forEach(([key, value]) => {
                        flatErrors[key] = Array.isArray(value) ? value[0] : value;
                    });
                    setErrors(flatErrors);
                }
                setIsSubmitting(false);
                return;
            }

            setSubmitSuccess(true);
        } catch (error) {
            setSubmitError('An error occurred. Please try again.');
        }

        setIsSubmitting(false);
    };

    const renderError = (field: string) => {
        if (errors[field]) {
            return (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors[field]}
                </p>
            );
        }
        return null;
    };

    if (submitSuccess) {
        return (
            <WelcomeLayout title="Onboarding Complete | Solve">
                <main className="relative z-10 mx-auto max-w-5xl px-6 py-20 lg:px-10">
                    <div className="text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                            <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <h1 className="mt-6 text-3xl font-bold text-slate-900 dark:text-white">
                            Onboarding Completed!
                        </h1>
                        <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
                            Thank you for completing your onboarding. Your information has been submitted successfully. 
                            Our HR team will review your documents and get back to you shortly.
                        </p>
                        <a
                            href="/"
                            className="mt-8 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50 hover:brightness-110"
                        >
                            Return to Home
                        </a>
                    </div>
                </main>
            </WelcomeLayout>
        );
    }

    return (
        <WelcomeLayout title="New Employee Onboarding | Solve">
            <main className="relative z-10 mx-auto max-w-5xl px-6 pb-20 lg:px-10">
                <div className="mb-8">
                    <a
                        href="/"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                        ← Back
                    </a>
                </div>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        New Employee Onboarding
                    </h1>
                    <p className="mt-2 text-slate-600 dark:text-slate-400">
                        Complete all sections to finish your onboarding process
                    </p>
                </div>

                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        {steps.map((step, index) => {
                            const StepIcon = step.icon;
                            const isActive = currentStep === step.id;
                            const isCompleted = currentStep > step.id;
                            
                            return (
                                <div key={step.id} className="flex items-center">
                                    <div className="flex flex-col items-center">
                                        <div className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all ${
                                            isCompleted
                                                ? 'bg-emerald-100 border-emerald-500 text-emerald-600 dark:bg-emerald-900/30 dark:border-emerald-400 dark:text-emerald-400'
                                                : isActive
                                                    ? 'bg-indigo-100 border-indigo-500 text-indigo-600 dark:bg-indigo-900/30 dark:border-indigo-400 dark:text-indigo-400'
                                                    : 'bg-slate-100 border-slate-300 text-slate-400 dark:bg-white/5 dark:border-white/20 dark:text-slate-500'
                                        }`}>
                                            {isCompleted ? <CheckCircle2 className="h-6 w-6" /> : <StepIcon className="h-6 w-6" />}
                                        </div>
                                        <span className={`mt-2 text-sm font-medium ${
                                            isCompleted || isActive
                                                ? 'text-slate-900 dark:text-white'
                                                : 'text-slate-400 dark:text-slate-500'
                                        }`}>
                                            {step.title}
                                        </span>
                                    </div>
                                    {index < steps.length - 1 && (
                                        <div className={`h-1 w-16 mx-2 mt-[-24px] rounded-full transition-all ${
                                            isCompleted
                                                ? 'bg-emerald-500 dark:bg-emerald-400'
                                                : 'bg-slate-200 dark:bg-white/20'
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

                {currentStep === 1 && (
                    <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
                        <div className="border-b border-slate-200 px-6 py-4 dark:border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                                    <User className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                    1. Employee Information
                                </h3>
                            </div>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        First Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        className={`mt-2 block w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white ${
                                            errors.firstName ? 'border-red-500' : ''
                                        }`}
                                        placeholder="Enter first name"
                                    />
                                    {renderError('firstName')}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Last Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleInputChange}
                                        className={`mt-2 block w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white ${
                                            errors.lastName ? 'border-red-500' : ''
                                        }`}
                                        placeholder="Enter last name"
                                    />
                                    {renderError('lastName')}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Date of Birth <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        value={formData.dateOfBirth}
                                        onChange={handleInputChange}
                                        className={`mt-2 block w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white ${
                                            errors.dateOfBirth ? 'border-red-500' : ''
                                        }`}
                                    />
                                    {renderError('dateOfBirth')}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className={`mt-2 block w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white ${
                                            errors.email ? 'border-red-500' : ''
                                        }`}
                                        placeholder="your.email@example.com"
                                    />
                                    {renderError('email')}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Contact Number <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        name="contactNumber"
                                        value={formData.contactNumber}
                                        onChange={handleInputChange}
                                        className={`mt-2 block w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white ${
                                            errors.contactNumber ? 'border-red-500' : ''
                                        }`}
                                        placeholder="+1 (555) 000-0000"
                                    />
                                    {renderError('contactNumber')}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Home Address <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        name="homeAddress"
                                        value={formData.homeAddress}
                                        onChange={handleInputChange}
                                        rows={2}
                                        className={`mt-2 block w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white ${
                                            errors.homeAddress ? 'border-red-500' : ''
                                        }`}
                                        placeholder="Enter your full address"
                                    />
                                    {renderError('homeAddress')}
                                </div>
                            </div>

                            <div className={`rounded-xl border p-6 dark:border-white/10 ${errors.photo ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-slate-200 bg-slate-50 dark:bg-white/5'}`}>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Photo Upload</h3>
                                <div className="flex items-center gap-6">
                                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-dashed border-slate-300 bg-white dark:border-slate-600 dark:bg-white/10">
                                        {formData.photo ? (
                                            <img src={URL.createObjectURL(formData.photo)} alt="Profile" className="h-24 w-24 rounded-full object-cover" />
                                        ) : (
                                            <Camera className="h-8 w-8 text-slate-400" />
                                        )}
                                    </div>
                                    <div>
                                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">
                                            <Upload className="h-4 w-4" />
                                            Upload Photo
                                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'photo', ['.jpg', '.jpeg', '.png'], 5)} />
                                        </label>
                                        <p className="mt-1 text-xs text-slate-500">JPG, PNG up to 5MB</p>
                                        {errors.photo && (
                                            <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                                                <AlertCircle className="h-3 w-3" />
                                                {errors.photo}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/20 dark:bg-amber-500/10">
                                <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-200 mb-4">Emergency Contact</h3>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-medium text-amber-800 dark:text-amber-300">Contact Name</label>
                                        <input
                                            type="text"
                                            name="emergencyContactName"
                                            value={formData.emergencyContactName}
                                            onChange={handleInputChange}
                                            className="mt-2 block w-full rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-amber-500/30 dark:bg-white/5"
                                            placeholder="Full name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-amber-800 dark:text-amber-300">Contact Number</label>
                                        <input
                                            type="tel"
                                            name="emergencyContactNumber"
                                            value={formData.emergencyContactNumber}
                                            onChange={handleInputChange}
                                            className="mt-2 block w-full rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-amber-500/30 dark:bg-white/5"
                                            placeholder="+1 (555) 000-0000"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
                        <div className="border-b border-slate-200 px-6 py-4 dark:border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                                    <FileText className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                    2. Personal Documents
                                </h3>
                            </div>
                        </div>
                        <div className="p-6 space-y-6">
                            <FileUpload label="1. Resume" accept=".pdf,.doc,.docx" file={formData.resume} error={errors.resume} onChange={(e) => handleFileChange(e, 'resume', ['.pdf', '.doc', '.docx'], 10)} />
                            <FileUpload label="2. Cover Letter" accept=".pdf,.doc,.docx" file={formData.coverLetter} error={errors.coverLetter} onChange={(e) => handleFileChange(e, 'coverLetter', ['.pdf', '.doc', '.docx'], 10)} />
                            
                            <div className="rounded-xl border border-slate-200 p-6 dark:border-white/10">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">3. Education Proof / Transcript 1 (UG)</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Degree / Qualification</label>
                                        <div className="relative mt-2">
                                            <select name="ugDegree" value={formData.ugDegree} onChange={handleInputChange} className="block w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white">
                                                <option value="">Select degree</option>
                                                {degreeOptions.map((degree) => <option key={degree} value={degree}>{degree}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    <FileUpload label="Upload Transcript" accept=".pdf,.jpg,.jpeg,.png" file={formData.ugTranscript} error={errors.ugTranscript} onChange={(e) => handleFileChange(e, 'ugTranscript', ['.pdf', '.jpg', '.jpeg', '.png'], 10)} />
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-6 dark:border-white/10">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">4. Education Proof / Transcript 2 (PG)</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Degree / Qualification</label>
                                        <div className="relative mt-2">
                                            <select name="pgDegree" value={formData.pgDegree} onChange={handleInputChange} className="block w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white">
                                                <option value="">Select degree</option>
                                                {degreeOptions.map((degree) => <option key={degree} value={degree}>{degree}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    <FileUpload label="Upload Transcript" accept=".pdf,.jpg,.jpeg,.png" file={formData.pgTranscript} error={errors.pgTranscript} onChange={(e) => handleFileChange(e, 'pgTranscript', ['.pdf', '.jpg', '.jpeg', '.png'], 10)} />
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-6 dark:border-white/10">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">5. Government ID 1 (Driver's License)</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">ID Type</label>
                                        <div className="relative mt-2">
                                            <select name="licenseType" value={formData.licenseType} onChange={handleInputChange} className="block w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white">
                                                <option value="">Select ID type</option>
                                                {idOptions.map((id) => <option key={id} value={id}>{id}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    <FileUpload label="Upload ID" accept=".pdf,.jpg,.jpeg,.png" file={formData.driverLicense} error={errors.driverLicense} onChange={(e) => handleFileChange(e, 'driverLicense', ['.pdf', '.jpg', '.jpeg', '.png'], 10)} />
                                </div>
                            </div>

                            <FileUpload label="6. Government ID 2 (SSN)" accept=".pdf,.jpg,.jpeg,.png" file={formData.ssn} error={errors.ssn} onChange={(e) => handleFileChange(e, 'ssn', ['.pdf', '.jpg', '.jpeg', '.png'], 10)} />
                            <FileUpload label="7. Passport" accept=".pdf,.jpg,.jpeg,.png" file={formData.passport} error={errors.passport} onChange={(e) => handleFileChange(e, 'passport', ['.pdf', '.jpg', '.jpeg', '.png'], 10)} />
                            <FileUpload label="8. Work History / Previous Experience" accept=".pdf,.doc,.docx" file={formData.workHistory} error={errors.workHistory} onChange={(e) => handleFileChange(e, 'workHistory', ['.pdf', '.doc', '.docx'], 10)} />
                        </div>
                    </div>
                )}

                {currentStep === 3 && (
                    <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
                        <div className="border-b border-slate-200 px-6 py-4 dark:border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                                    <Wallet className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                    3. Tax & Employment Forms
                                </h3>
                            </div>
                        </div>
                        <div className="p-6 space-y-6">
                            <FileUpload label="1. Employment Contract / Offer Letter" accept=".pdf,.doc,.docx" file={formData.offerLetter} error={errors.offerLetter} onChange={(e) => handleFileChange(e, 'offerLetter', ['.pdf', '.doc', '.docx'], 10)} />
                            <FileUpload label="2. Direct Deposit Form" accept=".pdf,.doc,.docx" file={formData.directDeposit} error={errors.directDeposit} onChange={(e) => handleFileChange(e, 'directDeposit', ['.pdf', '.doc', '.docx'], 10)} />
                            <FileUpload label="3. W-4 Form" accept=".pdf,.doc,.docx" file={formData.w4Form} error={errors.w4Form} onChange={(e) => handleFileChange(e, 'w4Form', ['.pdf', '.doc', '.docx'], 10)} />
                            <FileUpload label="4. I-9 Form" accept=".pdf,.doc,.docx" file={formData.i9Form} error={errors.i9Form} onChange={(e) => handleFileChange(e, 'i9Form', ['.pdf', '.doc', '.docx'], 10)} />
                            <FileUpload label="5. Local Tax Form" accept=".pdf,.doc,.docx" file={formData.localTaxForm} error={errors.localTaxForm} onChange={(e) => handleFileChange(e, 'localTaxForm', ['.pdf', '.doc', '.docx'], 10)} />
                        </div>
                    </div>
                )}

                {currentStep === 4 && (
                    <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
                        <div className="border-b border-slate-200 px-6 py-4 dark:border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                                    <Users className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                    4. Policy Sign-off
                                </h3>
                            </div>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {policies.map((policy, index) => (
                                    <div key={policy.title} className="group flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-indigo-300 dark:border-white/10 dark:bg-white/5">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-500 text-white mb-4">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">{index + 1}. {policy.title}</h3>
                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex-grow">{policy.description}</p>
                                        <a href={policy.link} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                                            View Document →
                                        </a>
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6 dark:border-indigo-500/20 dark:bg-indigo-500/10">
                                <div className="flex items-start gap-4">
                                    <input
                                        type="checkbox"
                                        name="policyAcknowledgement"
                                        id="policyAcknowledgement"
                                        checked={formData.policyAcknowledgement}
                                        onChange={handleCheckboxChange}
                                        className="mt-1 h-5 w-5 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div>
                                        <label htmlFor="policyAcknowledgement" className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
                                            I acknowledge that I have read, understood, and agree to comply with all company policies listed above.
                                        </label>
                                        {renderError('policyAcknowledgement')}
                                        <p className="mt-2 text-xs text-indigo-700 dark:text-indigo-300">
                                            By checking this box, you confirm that all information provided is accurate and complete.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {submitError && (
                                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                                    {submitError}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="mt-6 flex items-center justify-between">
                    {currentStep > 1 ? (
                        <button
                            type="button"
                            onClick={prevStep}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </button>
                    ) : (
                        <div />
                    )}

                    {currentStep < 4 ? (
                        <button
                            type="button"
                            onClick={nextStep}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 hover:shadow-indigo-500/50"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={submitOnboarding}
                            disabled={isSubmitting}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-700 hover:shadow-emerald-500/50 disabled:opacity-50"
                        >
                            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Submit Onboarding'}
                            {!isSubmitting && <ChevronRight className="h-4 w-4" />}
                        </button>
                    )}
                </div>
            </main>
        </WelcomeLayout>
    );
}

function FileUpload({ label, accept, file, onChange, error }: { label: string; accept: string; file: File | null; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; error?: string }) {
    return (
        <div className={`rounded-xl border p-6 dark:border-white/10 ${error ? 'border-red-500' : 'border-slate-200'}`}>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">{label}</h3>
            <div className="flex items-center gap-4">
                <label className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-slate-50 px-4 py-4 text-sm font-medium transition dark:bg-white/5 ${error ? 'border-red-300 text-red-600 dark:border-red-800 dark:text-red-400' : 'border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-400 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/10'}`}>
                    <UploadCloud className="h-5 w-5" />
                    <span>{file ? file.name : 'Click to upload file'}</span>
                    <input type="file" accept={accept} className="hidden" onChange={onChange} />
                </label>
                {file && (
                    <button type="button" onClick={() => onChange({ target: { files: null } } as any)} className="text-sm text-red-500 hover:text-red-600">
                        Remove
                    </button>
                )}
            </div>
            {error && (
                <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {error}
                </p>
            )}
            {!error && <p className="mt-2 text-xs text-slate-500">PDF, DOC, DOCX, JPG, PNG up to 10MB</p>}
        </div>
    );
}