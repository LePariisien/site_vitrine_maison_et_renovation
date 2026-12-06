'use client';

import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import type { ContactContent } from '@/content/contact';

type ContactSectionProps = {
  title: string;
  id?: string;
  contact: ContactContent;
};

const inputClasses =
  'rounded-md border border-sand-dark bg-white px-3 py-2 text-ink focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand';

const labelClasses = 'text-sm font-medium text-ink';

const contactLinkClasses =
  'flex items-center gap-3 text-ink-muted transition-colors duration-200 hover:text-brand';

export function ContactSection({
  title,
  id,
  contact: contactContent,
}: ContactSectionProps) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>(
    'idle',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setStatus('submitting');
    setErrorMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      });

      if (!response.ok) {
        const data: { error?: string } = await response
          .json()
          .catch(() => ({}));
        setErrorMessage(
          data.error ?? "Le message n'a pas pu être envoyé. Réessayez.",
        );
        setStatus('idle');
        return;
      }

      form.reset();
      setStatus('success');
    } catch {
      setErrorMessage('Impossible de contacter le serveur. Réessayez.');
      setStatus('idle');
    }
  }

  return (
    <Section id={id}>
      <div className="flex flex-col gap-6">
        <h2 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
          {title}
        </h2>

        <div className="grid items-start gap-10 md:grid-cols-2 md:gap-12">
          <div className="flex flex-col gap-4">
            <a
              href={`mailto:${contactContent.email}`}
              className={contactLinkClasses}
            >
              <Mail
                className="h-5 w-5 shrink-0 text-brand"
                aria-hidden="true"
              />
              <span>{contactContent.email}</span>
            </a>
            {contactContent.phone && (
              <a
                href={`tel:${contactContent.phone}`}
                className={contactLinkClasses}
              >
                <Phone
                  className="h-5 w-5 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>{contactContent.phone}</span>
              </a>
            )}
            {contactContent.address && (
              <div className="flex items-center gap-3 text-ink-muted">
                <MapPin
                  className="h-5 w-5 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>{contactContent.address}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex w-full flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="contact-name" className={labelClasses}>
                Nom
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                className={inputClasses}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-email" className={labelClasses}>
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                className={inputClasses}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-message" className={labelClasses}>
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                className={inputClasses}
              />
            </div>

            <div>
              <Button
                type="submit"
                variant="primary"
                disabled={status === 'submitting'}
              >
                {status === 'submitting' ? 'Envoi…' : 'Envoyer'}
              </Button>
            </div>

            {status === 'success' && (
              <p role="status" className="text-sm font-medium text-green-700">
                Message envoyé ! Nous vous répondrons rapidement.
              </p>
            )}
            {errorMessage && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {errorMessage}
              </p>
            )}
          </form>
        </div>
      </div>
    </Section>
  );
}
