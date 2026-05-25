<?php

namespace Database\Seeders;

use App\Models\Policy;
use Illuminate\Database\Seeder;

class PolicySeeder extends Seeder
{
    public function run(): void
    {
        $policies = [
            [
                'slug' => 'employee-handbook',
                'title' => 'Employee Handbook',
                'description' => 'Our culture, values, and how we work together.',
                'content' => '## Employee Handbook

Welcome to the company! This handbook outlines our culture, values, and the way we work together.

### Our Mission
We are committed to delivering exceptional value to our customers through innovation, collaboration, and continuous improvement.

### Core Values
- **Integrity**: We act with honesty and transparency in everything we do.
- **Innovation**: We embrace change and strive for continuous improvement.
- **Collaboration**: We achieve more together than we ever could alone.
- **Excellence**: We hold ourselves to the highest standards.

### Work Environment
We foster an inclusive, respectful, and supportive workplace where every employee can thrive. We believe in open communication, mutual respect, and work-life balance.',
                'sort_order' => 1,
            ],
            [
                'slug' => 'non-disclosure-agreement',
                'title' => 'Non-Disclosure Agreement',
                'description' => 'Protecting confidential company information.',
                'content' => '## Non-Disclosure Agreement

This NDA governs the handling of confidential information shared during your employment.

### Confidential Information
Includes but is not limited to: trade secrets, business strategies, customer data, financial information, software code, and internal processes.

### Obligations
- You must keep all confidential information strictly confidential.
- You may not disclose, copy, or use confidential information outside your work duties.
- This obligation continues after your employment ends.

### Exceptions
Information that is publicly known, independently developed, or required by law to be disclosed is not covered by this agreement.',
                'sort_order' => 2,
            ],
            [
                'slug' => 'payroll-and-benefits',
                'title' => 'Payroll & Benefits',
                'description' => 'Compensation, insurance, and 401K details.',
                'content' => '## Payroll & Benefits

### Compensation
Salaries are paid on a bi-weekly schedule, every other Friday. Direct deposit is required for all employees.

### Health Insurance
We offer comprehensive medical, dental, and vision insurance. Coverage begins on the first day of the month following your start date.

### 401K Plan
Eligible employees can enroll in our 401K plan after 90 days of employment. The company offers a competitive matching contribution.

### Additional Benefits
- Paid parental leave
- Professional development budget
- Remote work stipend
- Employee assistance program',
                'sort_order' => 3,
            ],
            [
                'slug' => 'it-and-security',
                'title' => 'IT & Security',
                'description' => 'Acceptable use, data security, and privacy.',
                'content' => '## IT & Security Policy

### Acceptable Use
Company devices and networks are to be used for business purposes. Limited personal use is permitted as long as it does not interfere with work or violate company policy.

### Data Security
- Use strong, unique passwords for all work accounts.
- Enable two-factor authentication wherever available.
- Report any security incidents immediately to IT.
- Do not share credentials or leave devices unattended.

### Privacy
Company systems may be monitored for security and compliance purposes. You should not expect privacy when using company resources.',
                'sort_order' => 4,
            ],
            [
                'slug' => 'code-of-conduct',
                'title' => 'Code of Conduct',
                'description' => 'Professional standards and ethics expectations.',
                'content' => '## Code of Conduct

### Professional Standards
All employees are expected to maintain the highest standards of professional conduct. This includes treating colleagues, customers, and partners with respect and dignity.

### Ethics
- Avoid conflicts of interest.
- Do not accept gifts or favors that could influence business decisions.
- Comply with all applicable laws and regulations.
- Report any unethical behavior through appropriate channels.

### Anti-Harassment
We maintain a zero-tolerance policy for harassment, discrimination, or retaliation of any kind.',
                'sort_order' => 5,
            ],
            [
                'slug' => 'leave-policy',
                'title' => 'Leave Policy',
                'description' => 'Vacation, sick, personal, and parental leave.',
                'content' => '## Leave Policy

### Vacation
Full-time employees accrue 15 days of paid vacation per year. Unused vacation may carry over up to 5 days to the following year.

### Sick Leave
Employees receive 10 paid sick days per year for personal illness, doctor appointments, or family care.

### Personal Leave
Up to 3 personal days per year for events that do not qualify as vacation or sick leave.

### Parental Leave
Primary caregivers receive 12 weeks of paid parental leave. Secondary caregivers receive 4 weeks.

### Holiday
The company observes 10 paid holidays per year.',
                'sort_order' => 6,
            ],
        ];

        foreach ($policies as $policy) {
            Policy::updateOrCreate(
                ['slug' => $policy['slug']],
                $policy
            );
        }
    }
}
