import { findOffering, offeringFingerprint, type CatalogSubject } from './catalog';
import { WEEKDAY_SHORT } from './date';
import { defaultAllowedFaults, effectiveFaultMode, formatFaults } from './faults';
import type { Meeting, Subject } from './types';

/** One thing the catalogue now says differently, ready to show. */
export type CatalogChange = {
  label: string;
  from: string;
  to: string;
};

export type CatalogUpdateOffer = {
  offering: CatalogSubject;
  fingerprint: string;
  changes: CatalogChange[];
};

const sortMeetings = (meetings: Meeting[]) =>
  [...meetings].sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));

const describeMeeting = (m: Meeting) =>
  `${WEEKDAY_SHORT[m.weekday]} ${m.start}–${m.end}${m.location ? ` · ${m.location}` : ''}`;

const describeMeetings = (meetings: Meeting[]) =>
  meetings.length === 0 ? '—' : sortMeetings(meetings).map(describeMeeting).join('\n');

/**
 * What the catalogue now says differently about a subject's turma, or null
 * when there is nothing to offer: no link, a past semester, the turma gone,
 * the catalogue unchanged since the student last looked, or the student's
 * copy already matching it.
 */
export function catalogUpdateFor(subject: Subject): CatalogUpdateOffer | null {
  const link = subject.catalog;
  if (!link || subject.archived) return null;

  const offering = findOffering(link.semester, link.code, link.turma);
  if (!offering) return null;

  const fingerprint = offeringFingerprint(offering);
  if (fingerprint === link.seen) return null;

  const changes: CatalogChange[] = [];
  const push = (label: string, from: string, to: string) => {
    if (from !== to) changes.push({ label, from: from || '—', to: to || '—' });
  };

  push('Nome', subject.name, offering.name);
  push('Créditos', String(subject.credits), String(offering.credits));
  push('Professor', subject.professor ?? '', offering.professor ?? '');
  // A turma listed without a schedule must not wipe the one the student has.
  if (offering.meetings.length > 0) {
    push('Horários', describeMeetings(subject.meetings), describeMeetings(offering.meetings));
  }

  return changes.length > 0 ? { offering, fingerprint, changes } : null;
}

/**
 * The patch that brings a subject in line with the catalogue. The fault limit
 * follows the new schedule only if the student never set their own.
 */
export function catalogUpdatePatch(
  subject: Subject,
  offer: CatalogUpdateOffer,
  maxFaultPercent: number,
): Partial<Subject> {
  const { offering, fingerprint } = offer;
  const patch: Partial<Subject> = {
    name: offering.name,
    credits: offering.credits,
    professor: offering.professor,
    catalog: { ...subject.catalog!, seen: fingerprint },
  };

  if (offering.meetings.length > 0) {
    const meetings = offering.meetings.map((meeting) => ({ ...meeting }));
    patch.meetings = meetings;

    // Unset means one fault per day, as it always has for stored subjects.
    const chosen = subject.faultMode ?? 'day';
    const suggested = (list: Meeting[]) =>
      defaultAllowedFaults(list, maxFaultPercent, effectiveFaultMode(list, chosen));
    const wasSuggested =
      formatFaults(subject.allowedFaults) === formatFaults(suggested(subject.meetings));
    if (wasSuggested) patch.allowedFaults = suggested(meetings);
  }

  return patch;
}
