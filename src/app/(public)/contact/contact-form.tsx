"use client";

import { useState, type FormEvent } from "react";

interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type ContactField = keyof ContactFormValues;
type ContactFieldErrors = Partial<Record<ContactField, string>>;

const emptyForm: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MIN = 2;
const NAME_MAX = 80;
const EMAIL_MAX = 254;
const SUBJECT_MAX = 120;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 1000;

const FIELD_ORDER: ContactField[] = ["name", "email", "subject", "message"];

function validateField(field: ContactField, raw: string): string | undefined {
  const value = raw.trim();

  if (field === "name") {
    if (!value) return "Name is required";
    if (value.length < NAME_MIN) {
      return `Name must be at least ${NAME_MIN} characters`;
    }
    if (value.length > NAME_MAX) {
      return `Name must be at most ${NAME_MAX} characters`;
    }
    return undefined;
  }

  if (field === "email") {
    if (!value) return "Email is required";
    if (value.length > EMAIL_MAX) {
      return `Email must be at most ${EMAIL_MAX} characters`;
    }
    if (!EMAIL_RE.test(value)) return "Enter a valid email address";
    return undefined;
  }

  if (field === "subject") {
    if (!value) return "Subject is required";
    if (value.length > SUBJECT_MAX) {
      return `Subject must be at most ${SUBJECT_MAX} characters`;
    }
    return undefined;
  }

  if (!value) return "Message is required";
  if (value.length < MESSAGE_MIN) {
    return `Message must be at least ${MESSAGE_MIN} characters`;
  }
  if (value.length > MESSAGE_MAX) {
    return `Message must be at most ${MESSAGE_MAX} characters`;
  }
  return undefined;
}

function validateForm(values: ContactFormValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

function hasErrors(errors: ContactFieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}

const inputBaseClass =
  "mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:ring-2 disabled:opacity-60";

function inputClass(invalid: boolean): string {
  return `${inputBaseClass} ${
    invalid
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-zinc-300 focus:border-primary focus:ring-primary/15"
  }`;
}

/**
 * Contact form UI. Validation and confirmation are handled client-side until a
 * contact delivery endpoint is connected on the backend.
 */
export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(emptyForm);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function clearStatus() {
    if (status) setStatus(null);
  }

  function updateField(field: ContactField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({
        ...current,
        [field]: validateField(field, value),
      }));
    }
    clearStatus();
  }

  function validateOnBlur(field: ContactField) {
    setErrors((current) => ({
      ...current,
      [field]: validateField(field, values[field]),
    }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const nextErrors = validateForm(values);
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      setStatus({
        type: "error",
        message: "Please fix the highlighted fields and try again.",
      });
      const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
      if (firstInvalid) {
        document.getElementById(`contact-${firstInvalid}`)?.focus();
      }
      return;
    }

    // Frontend-only confirmation until a contact API endpoint is available.
    const trimmedName = values.name.trim();
    const firstName = trimmedName.split(/\s+/)[0] ?? trimmedName;
    setValues(emptyForm);
    setErrors({});
    setStatus({
      type: "success",
      message: `Thanks, ${firstName}! Your message has been received. Our team will get back to you within one business day.`,
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-primary/10 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-xl font-bold text-primary">Send us a message</h2>
      <p className="mt-1 text-sm leading-relaxed text-primary/70">
        Tell us a little about your event or question and our team will get
        back to you.
      </p>

      {status && (
        <p
          role={status.type === "error" ? "alert" : "status"}
          className={`mt-5 rounded-lg border px-4 py-3 text-sm font-medium ${
            status.type === "error"
              ? "border-red-300 bg-red-50 text-red-800"
              : "border-green-200 bg-green-50 text-green-800"
          }`}
        >
          {status.message}
        </p>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-semibold text-zinc-800"
          >
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={NAME_MAX}
            autoComplete="name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            onBlur={() => validateOnBlur("name")}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={inputClass(Boolean(errors.name))}
            placeholder="Your full name"
          />
          {errors.name && (
            <p
              id="contact-name-error"
              className="mt-1.5 text-sm text-red-700"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-semibold text-zinc-800"
          >
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={EMAIL_MAX}
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            onBlur={() => validateOnBlur("email")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={inputClass(Boolean(errors.email))}
            placeholder="you@example.com"
          />
          {errors.email && (
            <p
              id="contact-email-error"
              className="mt-1.5 text-sm text-red-700"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="contact-subject"
            className="block text-sm font-semibold text-zinc-800"
          >
            Subject <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            maxLength={SUBJECT_MAX}
            value={values.subject}
            onChange={(event) => updateField("subject", event.target.value)}
            onBlur={() => validateOnBlur("subject")}
            aria-invalid={errors.subject ? true : undefined}
            aria-describedby={
              errors.subject ? "contact-subject-error" : undefined
            }
            className={inputClass(Boolean(errors.subject))}
            placeholder="How can we help?"
          />
          {errors.subject && (
            <p
              id="contact-subject-error"
              className="mt-1.5 text-sm text-red-700"
            >
              {errors.subject}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="contact-message"
            className="block text-sm font-semibold text-zinc-800"
          >
            Message <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={6}
            maxLength={MESSAGE_MAX}
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            onBlur={() => validateOnBlur("message")}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={
              errors.message ? "contact-message-error" : "contact-message-hint"
            }
            className={inputClass(Boolean(errors.message))}
            placeholder="Tell us about your event date, guest count, or any questions you have."
          />
          <div className="mt-1.5 flex items-start justify-between gap-4">
            <div>
              {errors.message ? (
                <p
                  id="contact-message-error"
                  className="text-sm text-red-700"
                >
                  {errors.message}
                </p>
              ) : (
                <p
                  id="contact-message-hint"
                  className="text-xs text-zinc-500"
                >
                  Please include at least {MESSAGE_MIN} characters.
                </p>
              )}
            </div>
            <p className="shrink-0 text-xs text-zinc-500" aria-hidden="true">
              {values.message.length}/{MESSAGE_MAX}
            </p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="mt-6 w-full rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26] sm:w-auto"
      >
        Send message
      </button>
    </form>
  );
}
