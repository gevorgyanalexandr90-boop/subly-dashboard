import { Search, SearchX } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Accordion } from '@/components/ui/Accordion';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { useI18n, type TranslationKey } from '@/i18n';

const TOPICS = ['add', 'averages', 'yearly', 'pause', 'price', 'budget', 'currency', 'storage'] as const;
const SUBJECTS: TranslationKey[] = ['help.subjectQuestion', 'help.subjectProblem', 'help.subjectIdea'];

export function HelpPage() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const topics = TOPICS.map((id) => ({ question: t(`help.${id}`), answer: t(`help.${id}Body`) })).filter(
    ({ question, answer }) => `${question} ${answer}`.toLowerCase().includes(term),
  );

  return (
    <>
      <PageHeader title={t('nav.help')} description={t('help.description')} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr] lg:gap-6">
        <Card>
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('help.search')}
            aria-label={t('help.search')}
            leading={<Search className="size-4" aria-hidden />}
          />
          {topics.length > 0 ? (
            <Accordion key={term} items={topics} className="mt-2" />
          ) : (
            <EmptyState compact icon={SearchX} title={t('help.none')} description={t('help.noneBody')} />
          )}
        </Card>
        <ContactForm />
      </div>
    </>
  );
}

function ContactForm() {
  const { t } = useI18n();
  const toast = useToast();
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const invalid = message.trim().length < 10;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (invalid) return;
    // Connect this to your help desk or email service.
    setMessage('');
    setSubmitted(false);
    toast(t('toast.messageChecked'), { tone: 'info' });
  };

  return (
    <Card>
      <CardHeader title={t('help.contact')} description={t('help.contactBody')} />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label={t('help.subject')}>
          {(control) => (
            <Select {...control} value={subject} onChange={(e) => setSubject(e.target.value)}>
              {SUBJECTS.map((key) => (
                <option key={key} value={key}>
                  {t(key)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label={t('help.message')} error={submitted && invalid ? t('error.message') : undefined}>
          {(control) => (
            <Textarea
              {...control}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('help.messagePlaceholder')}
            />
          )}
        </Field>
        <Button type="submit" className="w-full">
          {t('help.send')}
        </Button>
      </form>
    </Card>
  );
}
