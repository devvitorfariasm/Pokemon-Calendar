import type { StateOption } from '@/features/events/models/eventQueries';
import { toggleItem } from '@/features/events/models/filters';
import { stateLabel } from '@/features/events/models/states';
import { Chip } from '@/shared/ui/Chip';
import { FilterSection } from '@/features/events/views/FilterSection';

interface StateFilterProps {
  options: StateOption[];
  selected: string[];
  onChange: (states: string[]) => void;
}

export function StateFilter({ options, selected, onChange }: StateFilterProps) {
  if (options.length < 2) return null;

  return (
    <FilterSection title="Estado ou região">
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <Chip
            key={option.name}
            selected={selected.includes(option.name)}
            count={option.count}
            onClick={() => onChange(toggleItem(selected, option.name))}
          >
            {stateLabel(option.name)}
          </Chip>
        ))}
      </div>
    </FilterSection>
  );
}
