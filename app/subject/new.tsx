import { useRouter } from 'expo-router';

import { SubjectWizard } from '@/components/subject/SubjectWizard';
import { soonestWeekday } from '@/lib/agenda';
import { useSubjects } from '@/store/subjects';

export default function NewSubjectScreen() {
  const router = useRouter();
  const { addSubject } = useSubjects();

  return (
    <SubjectWizard
      onSubmit={(draft) => {
        const subject = addSubject(draft);
        // Back to Home, opened on the day the new subject meets — a subject
        // that isn't today would otherwise seem to vanish.
        const weekday = soonestWeekday(subject.meetings, new Date());
        router.replace(
          weekday === null ? '/' : { pathname: '/', params: { day: String(weekday) } },
        );
      }}
    />
  );
}
