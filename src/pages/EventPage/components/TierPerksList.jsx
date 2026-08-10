import { FiCheck } from 'react-icons/fi';

/** Description + "Includes:" bullet list for a single ticket tier — shared so
 * booking, detail, and submitted-summary pages render tier copy identically. */
const TierPerksList = ({ description, perks }) => {
  const items = Array.isArray(perks) ? perks.filter(Boolean) : [];

  if (!description && items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {description && <p className="text-xs text-slate-600">{description}</p>}
      {items.length > 0 && (
        <ul className="space-y-1">
          {items.map((perk, index) => (
            <li
              key={`${perk}-${index}`}
              className="flex items-start gap-1.5 text-xs text-slate-700"
            >
              <FiCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0d9488]" aria-hidden="true" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TierPerksList;
