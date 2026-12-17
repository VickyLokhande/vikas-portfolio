
'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Send } from 'lucide-react';
import { supabase } from '../lib/supabase';

const field =
  'mt-1 w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-primary';

type Status = 'idle' | 'sending' | 'sent' | 'partial' | 'error';

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [feedback, setFeedback] = useState('');

  // Accept either the Formspree ID or the complete URL.
  const rawFormId = process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim();

  const formId = rawFormId
    ?.replace(/^https?:\/\/formspree\.io\/f\//i, '')
    .replace(/\/+$/, '');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (status === 'sending') return;

    const form = e.currentTarget;

    if (!form.reportValidity()) return;

    const values = new FormData(form);

    // Spam protection
    if (values.get('_gotcha')) return;

    const name = String(values.get('name') || '').trim();
    const email = String(values.get('email') || '').trim();
    const subject = String(values.get('subject') || '').trim();
    const message = String(values.get('message') || '').trim();

    if (
      !name ||
      !subject ||
      !message ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setStatus('error');
      setFeedback(
        'Enter your name, a valid email address, a subject, and a message.'
      );
      return;
    }

    setStatus('sending');
    setFeedback('');

    const emailForm = new FormData();
    emailForm.append('name', name);
    emailForm.append('email', email);
    emailForm.append('subject', subject);
    emailForm.append('message', message);
    emailForm.append('_replyto', email);

    // Save message in Supabase
    const databaseSubmission = async () => {
      if (!supabase) {
        throw new Error('Supabase is not configured.');
      }

      const { error } = await supabase
        .from('messages')
        .insert([{ name, email, subject, message }]);

      if (error) throw error;
    };

    // Send email using Formspree
    const formspreeSubmission = async () => {
      if (!formId || !/^[a-zA-Z0-9]+$/.test(formId)) {
        throw new Error(
          'Invalid Formspree ID. Check your environment variable.'
        );
      }

      const response = await fetch(
        `https://formspree.io/f/${formId}`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
          },
          body: emailForm,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          `Formspree error (${response.status}): ${errorText}`
        );
      }

      return response;
    };

    // Run both submissions independently
    const [databaseResult, emailResult] = await Promise.allSettled([
      databaseSubmission(),
      formspreeSubmission(),
    ]);

    const databaseSaved = databaseResult.status === 'fulfilled';
    const emailSent = emailResult.status === 'fulfilled';

    if (databaseSaved && emailSent) {
      form.reset();
      setStatus('sent');
      setFeedback(
        'Your message was saved and your email notification was submitted successfully. Thank you!'
      );
    } else if (databaseSaved) {
      console.error('Formspree submission failed:', emailResult);

      setStatus('partial');
      setFeedback(
        'Your message was saved, but the email notification could not be sent. Please email me directly if urgent.'
      );
    } else if (emailSent) {
      console.error('Supabase submission failed:', databaseResult);

      setStatus('partial');
      setFeedback(
        'Your email was submitted, but the website inbox could not save your message.'
      );
    } else {
      console.error('Database error:', databaseResult);
      console.error('Email error:', emailResult);

      setStatus('error');
      setFeedback(
        'Your message could not be saved or emailed. Please try again later.'
      );
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6">
      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          Name
          <input
            required
            name="name"
            maxLength={200}
            className={field}
          />
        </label>

        <label className="text-sm">
          Email
          <input
            required
            type="email"
            name="email"
            maxLength={200}
            className={field}
          />
        </label>
      </div>

      <label className="block text-sm">
        Subject
        <input
          required
          name="subject"
          maxLength={300}
          className={field}
        />
      </label>

      <label className="block text-sm">
        Message
        <textarea
          required
          name="message"
          rows={5}
          maxLength={5000}
          className={field}
        />
      </label>

      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        <Send size={16} />
        {status === 'sending' ? 'Sending...' : 'Send Message'}
      </button>

      <p
        role="status"
        aria-live="polite"
        className={`text-sm ${
          status === 'error'
            ? 'text-red-600'
            : status === 'partial'
              ? 'text-amber-700'
              : ''
        }`}
      >
        {status !== 'idle' && feedback}
      </p>
    </form>
  );
}