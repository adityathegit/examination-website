import { Section } from "@/types/exam";

type Props = {
  sections: Section[];
  activeSectionId: string;
  onSelectSection: (id: string) => void;
};

export function SectionTabs({
  sections,
  activeSectionId,
  onSelectSection,
}: Props) {
  return (
    <div className="flex overflow-x-auto border-b border-slate-300 bg-slate-100 px-6">
      {sections.map((section) => {
        const isActive = section.id === activeSectionId;
        return (
          <button
            key={section.id}
            onClick={() => onSelectSection(section.id)}
            className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "border-blue-600 bg-white text-blue-700"
                : "border-transparent text-slate-600 hover:bg-slate-200 hover:text-slate-900"
            }`}
          >
            {section.name}{" "}
            <span className="ml-1 text-xs text-slate-500">
              ({section.questionCount})
            </span>
          </button>
        );
      })}
    </div>
  );
}