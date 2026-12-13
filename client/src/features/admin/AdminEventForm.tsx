import { CheckCircle2, PlusCircle, Save, X } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { isoToLocalDateTime, localDateTimeToIso } from '../../lib/dateTime';
import { getErrorMessage } from '../../lib/errors';
import { CATEGORIES } from '../events/categories';
import { createEvent, updateEvent, type Event } from '../events/events.api';

const inputClasses =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';
const labelClasses = 'text-xs font-semibold text-slate-600';

interface FormValues {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: string;
  seats: string;
}

const EMPTY_VALUES: FormValues = { eventCode: '', name: '', venue: '', category: '', dateTime: '', price: '', seats: '' };

function valuesFromEvent(event: Event): FormValues {
  return {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: isoToLocalDateTime(event.dateTime),
    price: (event.priceCents / 100).toFixed(2),
    seats: '',
  };
}

/** Catches the common mistakes before a round trip; the API still validates everything. */
function validate(values: FormValues, isCreating: boolean, originalDateTime?: string): string | null {
  const required: (keyof FormValues)[] = ['eventCode', 'name', 'venue', 'category', 'dateTime', 'price'];
  if (isCreating) required.push('seats');
  if (required.some((key) => values[key].trim() === '')) {
    return 'Please fill in every field.';
  }
  // Only insist on a future date for new events or a changed date, so an admin can still fix a typo elsewhere.
  const dateChanged = isCreating || values.dateTime !== originalDateTime;
  if (dateChanged && new Date(values.dateTime) <= new Date()) {
    return 'The event date must be in the future.';
  }
  if (!(Number(values.price) >= 0)) {
    return "Price can't be negative.";
  }
  if (isCreating && !(Number.isInteger(Number(values.seats)) && Number(values.seats) >= 1)) {
    return 'Seats must be a whole number of at least 1.';
  }
  return null;
}

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={labelClasses}>
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function AdminEventForm({
  event,
  onSaved,
  onCancel,
}: { event?: Event; onSaved?: (event: Event) => void; onCancel?: () => void } = {}) {
  const isCreating = !event;
  const [values, setValues] = useState<FormValues>(event ? valuesFromEvent(event) : EMPTY_VALUES);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keep a legacy/off-list category selectable when editing so saving doesn't silently change it.
  const categoryOptions =
    values.category && !(CATEGORIES as readonly string[]).includes(values.category)
      ? [...CATEGORIES, values.category]
      : [...CATEGORIES];

  function update(key: keyof FormValues, value: string) {
    setSuccess(false);
    setError(null);
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setSuccess(false);
    const problem = validate(values, isCreating, event && isoToLocalDateTime(event.dateTime));
    if (problem) {
      setError(problem);
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const fields = {
        eventCode: values.eventCode.trim(),
        name: values.name.trim(),
        venue: values.venue.trim(),
        category: values.category,
        dateTime: localDateTimeToIso(values.dateTime),
        priceCents: Math.round(Number(values.price) * 100),
      };
      const saved = event
        ? await updateEvent(event.id, fields)
        : await createEvent({ ...fields, seats: Number(values.seats) });
      setSuccess(true);
      if (isCreating) {
        setValues(EMPTY_VALUES);
      }
      onSaved?.(saved);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  const idPrefix = event ? `admin-edit-${event.id}` : 'admin-event';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={isCreating ? 'rounded-xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6' : 'flex flex-col'}
    >
      {isCreating && (
        <div className="mb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink-900">
            <PlusCircle className="h-5 w-5 text-brand-500" aria-hidden="true" />
            Create event
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">Published events appear on the site straight away.</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Field id={`${idPrefix}-name`} label="Name">
            <input
              id={`${idPrefix}-name`}
              value={values.name}
              placeholder="e.g. Midnight Jazz Sessions"
              onChange={(e) => update('name', e.target.value)}
              className={inputClasses}
            />
          </Field>
        </div>
        <Field id={`${idPrefix}-code`} label="Event code" hint="Unique, e.g. JAZZ-0612">
          <input
            id={`${idPrefix}-code`}
            value={values.eventCode}
            autoCapitalize="characters"
            onChange={(e) => update('eventCode', e.target.value)}
            className={inputClasses}
          />
        </Field>
        <Field id={`${idPrefix}-category`} label="Category">
          <select
            id={`${idPrefix}-category`}
            value={values.category}
            onChange={(e) => update('category', e.target.value)}
            className={inputClasses}
          >
            <option value="" disabled>
              Choose…
            </option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field id={`${idPrefix}-venue`} label="Venue">
            <input
              id={`${idPrefix}-venue`}
              value={values.venue}
              placeholder="e.g. Blue Note Lounge, Mumbai"
              onChange={(e) => update('venue', e.target.value)}
              className={inputClasses}
            />
          </Field>
        </div>
        <Field id={`${idPrefix}-date-time`} label="Date and time">
          <input
            id={`${idPrefix}-date-time`}
            type="datetime-local"
            value={values.dateTime}
            onChange={(e) => update('dateTime', e.target.value)}
            className={inputClasses}
          />
        </Field>
        <Field id={`${idPrefix}-price`} label="Price per ticket ($)">
          <input
            id={`${idPrefix}-price`}
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            placeholder="25.00"
            value={values.price}
            onChange={(e) => update('price', e.target.value)}
            className={inputClasses}
          />
        </Field>
        {isCreating && (
          <Field id={`${idPrefix}-seats`} label="Seats">
            <input
              id={`${idPrefix}-seats`}
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="100"
              value={values.seats}
              onChange={(e) => update('seats', e.target.value)}
              className={inputClasses}
            />
          </Field>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-60"
        >
          {isCreating ? <PlusCircle className="h-4 w-4" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          {isSubmitting ? 'Saving...' : isCreating ? 'Create event' : 'Save changes'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </button>
        )}
        {success && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            {isCreating ? 'Event created.' : 'Event updated.'}
          </p>
        )}
      </div>

      {error && (
        <div className="mt-3">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}
    </form>
  );
}

export default AdminEventForm;
