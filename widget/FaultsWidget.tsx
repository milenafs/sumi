import { FlexWidget, ListWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

import { themeOf } from '@/constants/theme';
import { faultCount, formatFaults, statusFor, type FaultStatus } from '@/lib/faults';
import type { AppData } from '@/lib/types';

/** The name the widget is declared under in app.json. */
export const FAULTS_WIDGET = 'Faults';

/**
 * Widgets take hex colours only, so the app's palette is restated here.
 * Same values as constants/theme.
 */
const Colors = {
  surface: '#ffffff',
  text: '#1e1e1e',
  textMuted: '#8a8a8a',
} as const;

const STATUS: Record<FaultStatus, `#${string}`> = {
  green: '#569b5e',
  yellow: '#ebcc4e',
  red: '#cd4545',
  black: '#1e1e1e',
};

/** assets/icons/ghost.svg, painted in the brand colour for a white widget. */
const ghost = (color: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><path d="M170 440 A330 330 0 0 1 830 440 L830 760 A110 110 0 0 1 610 760 A110 110 0 0 1 390 760 A110 110 0 0 1 170 760 Z M332 376 A46 46 0 0 1 424 376 L424 424 A46 46 0 0 1 332 424 Z M576 376 A46 46 0 0 1 668 376 L668 424 A46 46 0 0 1 576 424 Z M451 580 A49 49 0 1 1 549 580 A49 49 0 1 1 451 580 Z" fill="${color}" fill-rule="evenodd"/></svg>`;

/**
 * The home-screen widget: every active subject with its faults against the
 * limit and a dot in its status colour. Tapping a row opens that subject.
 */
export function FaultsWidget({ data }: { data: AppData }) {
  const active = data.subjects.filter((subject) => !subject.archived);
  const { brandDeep } = themeOf(data.settings.theme);

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        padding: 14,
        borderRadius: 16,
        backgroundColor: Colors.surface,
      }}>
      <FlexWidget
        clickAction="OPEN_APP"
        style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <SvgWidget svg={ghost(brandDeep)} style={{ width: 20, height: 20, marginRight: 6 }} />
        <TextWidget
          text="Faltas"
          style={{ fontSize: 14, fontWeight: '600', color: brandDeep }}
        />
      </FlexWidget>

      {active.length === 0 ? (
        <TextWidget
          text="Nenhuma matéria ainda."
          clickAction="OPEN_APP"
          style={{ fontSize: 12, color: Colors.textMuted }}
        />
      ) : (
        <ListWidget style={{ height: 'match_parent', width: 'match_parent' }}>
          {active.map((subject) => {
            const faults = faultCount(data.absences, subject.id);
            const status = statusFor(faults, subject.allowedFaults);
            return (
              <FlexWidget
                key={subject.id}
                clickAction="OPEN_URI"
                clickActionData={{ uri: `sumi://subject/${subject.id}` }}
                style={{
                  width: 'match_parent',
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 5,
                }}>
                <FlexWidget
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    marginRight: 10,
                    backgroundColor: STATUS[status],
                  }}
                />
                <FlexWidget style={{ flex: 1 }}>
                  <TextWidget
                    text={subject.code}
                    maxLines={1}
                    truncate="END"
                    style={{ fontSize: 13, fontWeight: '500', color: Colors.text }}
                  />
                </FlexWidget>
                <TextWidget
                  text={`${formatFaults(faults)} / ${formatFaults(subject.allowedFaults)}`}
                  style={{ fontSize: 13, color: Colors.text }}
                />
              </FlexWidget>
            );
          })}
        </ListWidget>
      )}
    </FlexWidget>
  );
}
