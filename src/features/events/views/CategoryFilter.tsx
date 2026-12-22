import { GAME_LABELS, type Game } from '@/features/events/models/event';
import { CATEGORIES, toggleItem, type CategoryId } from '@/features/events/models/filters';
import { Chip } from '@/shared/ui/Chip';
import { FilterSection } from '@/features/events/views/FilterSection';

interface CategoryFilterProps {
  selected: CategoryId[];
  onChange: (categories: CategoryId[]) => void;
}

const GAMES: Game[] = ['tcg', 'vg', 'go'];

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <FilterSection title="Tipo de evento">
      {GAMES.map((game) => (
        <div key={game} className="flex items-start gap-3">
          <span className="w-9 shrink-0 pt-1.5 text-sm font-bold">{GAME_LABELS[game]}</span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.filter((category) => category.game === game).map((category) => (
              <Chip
                key={category.id}
                selected={selected.includes(category.id)}
                onClick={() => onChange(toggleItem(selected, category.id))}
              >
                {category.label}
              </Chip>
            ))}
          </div>
        </div>
      ))}
    </FilterSection>
  );
}
