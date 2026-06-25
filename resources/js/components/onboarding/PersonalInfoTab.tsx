import { User, Mail, Phone, MapPin, AlertCircle, Building2, Briefcase, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type Reference = {
    name: string;
    title: string;
    company: string;
    email: string;
    phone: string;
};

type PersonalInfo = {
    firstName: string;
    lastName: string;
    dob: string;
    photo: File | null;
    address: string;
    email: string;
    phone: string;
    emergencyName: string;
    emergencyPhone: string;
    ref1: Reference;
    ref2: Reference;
    ref3: Reference;
};

const emptyRef = (): Reference => ({ name: '', title: '', company: '', email: '', phone: '' });

interface PersonalInfoTabProps {
    value: PersonalInfo;
    onChange: (value: PersonalInfo) => void;
}

export default function PersonalInfoTab({ value, onChange }: PersonalInfoTabProps) {
    const handleChange = (field: keyof PersonalInfo, newValue: string) => {
        onChange({ ...value, [field]: newValue });
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        onChange({ ...value, photo: file });
    };

    const handleRefChange = (refKey: 'ref1' | 'ref2' | 'ref3', subField: keyof Reference, val: string) => {
        onChange({ ...value, [refKey]: { ...value[refKey], [subField]: val } });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                    <AvatarImage src={value.photo ? URL.createObjectURL(value.photo) : undefined} />
                    <AvatarFallback className="text-lg">
                        <User className="h-8 w-8 text-muted-foreground" />
                    </AvatarFallback>
                </Avatar>
                <div>
                    <Label htmlFor="photo" className="cursor-pointer text-sm font-medium">
                        Profile Photo
                    </Label>
                    <Input
                        id="photo"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="mt-1 max-w-xs"
                    />
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                        id="firstName"
                        placeholder="John"
                        value={value.firstName}
                        onChange={(e) => handleChange('firstName', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                        id="lastName"
                        placeholder="Doe"
                        value={value.lastName}
                        onChange={(e) => handleChange('lastName', e.target.value)}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth *</Label>
                <Input
                    id="dob"
                    type="date"
                    value={value.dob}
                    onChange={(e) => handleChange('dob', e.target.value)}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        id="email"
                        type="email"
                        placeholder="john.doe@example.com"
                        className="pl-10"
                        value={value.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        id="phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        className="pl-10"
                        value={value.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="address"
                        placeholder="123 Main St, City, State 12345"
                        className="pl-10"
                        value={value.address}
                        onChange={(e) => handleChange('address', e.target.value)}
                    />
                </div>
            </div>

            {/* Emergency Contact */}
            <div className="rounded-lg border bg-muted/50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
                    <AlertCircle className="h-4 w-4" />
                    Emergency Contact
                </div>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="emergencyName">Contact Name *</Label>
                        <Input
                            id="emergencyName"
                            placeholder="Jane Doe"
                            value={value.emergencyName}
                            onChange={(e) => handleChange('emergencyName', e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="emergencyPhone">Contact Phone *</Label>
                        <Input
                            id="emergencyPhone"
                            type="tel"
                            placeholder="+1 (555) 000-0000"
                            value={value.emergencyPhone}
                            onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Reference Contacts */}
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/5">
                <div className="flex items-center gap-2 text-sm font-medium text-indigo-700 dark:text-indigo-400">
                    <Users className="h-4 w-4" />
                    Reference Contacts (3 required)
                </div>
                <p className="mt-1 text-xs text-indigo-500 dark:text-indigo-400">
                    Please provide three professional references.
                </p>

                {[1, 2, 3].map((num) => {
                    const refKey = `ref${num}` as 'ref1' | 'ref2' | 'ref3';
                    const ref = value[refKey];
                    return (
                        <div key={num} className="mt-4 rounded-lg border border-indigo-200 bg-white p-4 dark:border-indigo-500/20 dark:bg-white/5">
                            <p className="mb-3 text-sm font-semibold text-indigo-800 dark:text-indigo-300">Reference #{num}</p>
                            <div className="grid gap-3 md:grid-cols-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Name *</Label>
                                    <div className="relative">
                                        <User className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            className="pl-8 text-sm"
                                            placeholder="Full name"
                                            value={ref.name}
                                            onChange={(e) => handleRefChange(refKey, 'name', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Title</Label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            className="pl-8 text-sm"
                                            placeholder="Manager, Director, etc."
                                            value={ref.title}
                                            onChange={(e) => handleRefChange(refKey, 'title', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Company</Label>
                                    <div className="relative">
                                        <Building2 className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            className="pl-8 text-sm"
                                            placeholder="Company name"
                                            value={ref.company}
                                            onChange={(e) => handleRefChange(refKey, 'company', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Email *</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            className="pl-8 text-sm"
                                            type="email"
                                            placeholder="ref@example.com"
                                            value={ref.email}
                                            onChange={(e) => handleRefChange(refKey, 'email', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <Label className="text-xs">Phone Number</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            className="pl-8 text-sm"
                                            type="tel"
                                            placeholder="+1 (555) 000-0000"
                                            value={ref.phone}
                                            onChange={(e) => handleRefChange(refKey, 'phone', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
