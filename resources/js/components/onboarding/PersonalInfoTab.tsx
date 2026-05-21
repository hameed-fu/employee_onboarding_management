import { User, Mail, Phone, MapPin, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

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
};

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
        </div>
    );
}