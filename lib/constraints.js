const DAY_MS = 24 * 60 * 60 * 1000;

const CATEGORIES = [
  'Computer Science',
  'Engineering',
  'General',
  'Literature',
  'Reference',
  'Management'
];

const MEMBER_TYPES = ['Student', 'Faculty', 'Staff', 'External'];

const STATUSES = ['Issued', 'Returned', 'Overdue', 'Pending'];

const LIMITS = {
  maxActiveLoansPerMember: 3,
  maxLoanDays: 30,
  maxFineAmount: 200,
  defaultFinePerDay: 5,
  maxFinePerDay: 50
};

const FIELD_RULES = {
  bookTitle: { label: 'Book Title', required: true, minLength: 3, maxLength: 120 },
  accessionNo: {
    label: 'Accession No',
    required: true,
    pattern: '^ACC-\\d{5}$',
    patternMessage: 'Use the shelf tag format ACC-20451'
  },
  author: { label: 'Author', required: true, minLength: 2, maxLength: 80 },
  category: { label: 'Category', required: true, enum: CATEGORIES },
  shelfCode: {
    label: 'Shelf Code',
    required: true,
    pattern: '^[A-Z]{2}-[A-Z]-\\d{1,2}$',
    patternMessage: 'Shelf codes look like CS-A-12'
  },
  memberName: { label: 'Member Name', required: true, minLength: 3, maxLength: 60 },
  memberId: {
    label: 'Member ID',
    required: true,
    pattern: '^MEM-\\d{4}$',
    patternMessage: 'Member IDs look like MEM-3301'
  },
  memberType: { label: 'Member Type', required: true, enum: MEMBER_TYPES },
  issueDate: { label: 'Issue Date', required: true, type: 'date' },
  dueDate: { label: 'Due Date', required: true, type: 'date' },
  returnedDate: { label: 'Returned Date', type: 'date' },
  finePerDay: {
    label: 'Fine Per Day',
    required: true,
    type: 'number',
    min: 0,
    max: LIMITS.maxFinePerDay
  },
  status: { label: 'Status', required: true, enum: STATUSES },
  remarks: { label: 'Remarks', maxLength: 200 }
};

const NUMERIC_FIELDS = ['finePerDay'];
const EDITABLE_FIELDS = Object.keys(FIELD_RULES);

function toDate(value) {
  if (!value) return null;
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function daysBetween(from, to) {
  const a = toDate(from);
  const b = toDate(to);
  if (!a || !b) return 0;
  return Math.round((b - a) / DAY_MS);
}

function isActiveLoan(record) {
  return record.status === 'Issued' || record.status === 'Overdue';
}

function effectiveStatus(record, today) {
  if (record.status === 'Returned' || record.status === 'Pending') return record.status;
  const ref = toDate(today) || new Date();
  const due = toDate(record.dueDate);
  if (due && due < ref) return 'Overdue';
  return 'Issued';
}

function referenceDate(record, today) {
  if (record.status === 'Returned' && record.returnedDate) return record.returnedDate;
  return today;
}

function overdueDays(record, today) {
  const ref = toDate(referenceDate(record, today)) || new Date();
  const due = toDate(record.dueDate);
  if (!due || due >= ref) return 0;
  return Math.round((ref - due) / DAY_MS);
}

function computeFine(record, today) {
  const days = overdueDays(record, today);
  const rate = Number(record.finePerDay) || LIMITS.defaultFinePerDay;
  return Math.min(days * rate, LIMITS.maxFineAmount);
}

function validateRecord(input, records = [], options = {}) {
  const errors = {};
  const value = {};
  const today = options.today || new Date().toISOString().slice(0, 10);
  const skipId = options.skipId || null;

  for (const [field, rule] of Object.entries(FIELD_RULES)) {
    const raw = input[field];
    const text = raw === undefined || raw === null ? '' : String(raw).trim();

    if (rule.required && !text) {
      errors[field] = `${rule.label} is required.`;
      value[field] = '';
      continue;
    }

    if (!text) {
      value[field] = '';
      continue;
    }

    if (rule.type === 'number') {
      const num = Number(text);
      if (Number.isNaN(num)) {
        errors[field] = `${rule.label} must be a number.`;
        value[field] = text;
        continue;
      }
      if (rule.min !== undefined && num < rule.min) {
        errors[field] = `${rule.label} cannot be below ${rule.min}.`;
        value[field] = num;
        continue;
      }
      if (rule.max !== undefined && num > rule.max) {
        errors[field] = `${rule.label} cannot exceed ${rule.max}.`;
        value[field] = num;
        continue;
      }
      value[field] = num;
      continue;
    }

    if (rule.minLength && text.length < rule.minLength) {
      errors[field] = `${rule.label} needs at least ${rule.minLength} characters.`;
      value[field] = text;
      continue;
    }
    if (rule.maxLength && text.length > rule.maxLength) {
      errors[field] = `${rule.label} cannot exceed ${rule.maxLength} characters.`;
      value[field] = text;
      continue;
    }
    if (rule.pattern && !new RegExp(rule.pattern).test(text)) {
      errors[field] = rule.patternMessage || `${rule.label} has an invalid format.`;
      value[field] = text;
      continue;
    }
    if (rule.enum && !rule.enum.includes(text)) {
      errors[field] = `${rule.label} must be one of: ${rule.enum.join(', ')}.`;
      value[field] = text;
      continue;
    }

    value[field] = text;
  }

  const issueDate = toDate(value.issueDate);
  const dueDate = toDate(value.dueDate);

  if (value.issueDate && !issueDate) {
    errors.issueDate = 'Issue Date is not a valid date.';
  }
  if (value.dueDate && !dueDate) {
    errors.dueDate = 'Due Date is not a valid date.';
  }
  if (issueDate && dueDate) {
    const span = daysBetween(value.issueDate, value.dueDate);
    if (span <= 0) {
      errors.dueDate = 'Due Date must be after the Issue Date.';
    } else if (span > LIMITS.maxLoanDays) {
      errors.dueDate = `Loan period cannot exceed ${LIMITS.maxLoanDays} days (this request is ${span}).`;
    }
  }
  if (issueDate && toDate(today) && issueDate > toDate(today)) {
    errors.issueDate = 'Issue Date cannot be in the future.';
  }

  if (value.memberId && !errors.memberId) {
    const active = records.filter(
      r => r.memberId === value.memberId && r.issueId !== skipId && isActiveLoan(r)
    );
    if (active.length >= LIMITS.maxActiveLoansPerMember) {
      errors.memberId = `${value.memberId} already holds ${active.length} active loans (limit ${LIMITS.maxActiveLoansPerMember}).`;
    }
  }

  if (value.accessionNo && !errors.accessionNo) {
    const clash = records.find(r => r.accessionNo === value.accessionNo && r.issueId !== skipId);
    if (clash) {
      errors.accessionNo = `${value.accessionNo} is already on loan to ${clash.memberName}.`;
    }
  }

  const status = effectiveStatus({ ...value, dueDate: value.dueDate }, today);
  value.status = status;
  value.totalFine = computeFine({ ...value, dueDate: value.dueDate }, today);

  return { valid: Object.keys(errors).length === 0, errors, value, totalFine: value.totalFine, status };
}

module.exports = {
  DAY_MS,
  CATEGORIES,
  MEMBER_TYPES,
  STATUSES,
  LIMITS,
  FIELD_RULES,
  EDITABLE_FIELDS,
  NUMERIC_FIELDS,
  daysBetween,
  isActiveLoan,
  effectiveStatus,
  overdueDays,
  computeFine,
  validateRecord
};
